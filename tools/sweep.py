"""Site-wide sweep: every route at 1400 and 390 px, with an axe-core WCAG 2.2 AA count.

Usage: python3 tools/sweep.py [/route ...] > sweep.out
Fast path (recommended): sweep a production build, not the dev server (dev compiles each route on first visit):
       npm run build && npx next start -p 3020 &   then   BASE=http://localhost:3020 python3 tools/sweep.py
Env:   BASE=http://localhost:3010   CHROME=/usr/bin/google-chrome   WIDTHS=1400,390   WORKERS=4 (tabs in parallel)
       AXE=<path or URL of axe.min.js> (default: jsDelivr axe-core 4.10, fetched once per run)
       HC=1   run with the Accessibility panel's high contrast on (localStorage pencom:a11y); HC=both runs each
              route twice, normal and high contrast (lines marked "hc")
       V=1    print each axe violation (rule, impact, first targets) under its line; V=30 prints up to 30 targets
Prints per page and width: HTTP status, number of h1s, sideways overflow after scrolling to the bottom, elements
wider than the screen, visible text under 12 px, axe violations (rules / nodes), and console errors.
Lines that fail (h1 != 1, overflow, axe violations, errors) end with "<<<". Output is in route order.
Needs: pip install playwright (Chrome is used from CHROME, so no browser download is needed).
"""
import asyncio, os, sys, urllib.request
from playwright.async_api import async_playwright

BASE = os.environ.get("BASE", "http://localhost:3010")
AXE = os.environ.get("AXE", "https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js")
WIDTHS = [int(w) for w in os.environ.get("WIDTHS", "1400,390").split(",")]
WORKERS = int(os.environ.get("WORKERS", "4"))
VMAX = int(os.environ.get("V") or 0)
HC = os.environ.get("HC", "")
MODES = [False, True] if HC == "both" else [bool(HC)]
ROUTES = ["/", "/about", "/about/service-charter", "/services", "/operators", "/resources", "/resources/faq",
          "/resources/forms-and-checklists", "/resources/reports/q1-2026", "/regulations", "/regulations/pension-reform-act",
          "/regulations/doc/code-of-corporate-governance-for-licensed-pension-operators", "/connect", "/news",
          "/news/q1-2026-industry-report", "/performance", "/media", "/chronicles", "/resources/chronicles", "/mobile",
          "/no-such-page"]
TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]
JS = r"""() => {
 const vw = document.documentElement.clientWidth, main = document.querySelector('main') || document.body;
 const wide = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > vw + 1 &&
   !e.closest('[aria-hidden=true],.overflow-hidden,.overflow-x-auto,.sr-only')).slice(0, 3)
   .map(e => e.tagName + '.' + String(e.className.baseVal ?? e.className).slice(0, 60));
 const small = [...main.querySelectorAll('*')].filter(e => !e.closest('[aria-hidden=true],.sr-only') &&
   [...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim()) && e.getBoundingClientRect().width > 0 &&
   parseFloat(getComputedStyle(e).fontSize) < 12).slice(0, 3).map(e => e.textContent.trim().slice(0, 30));
 return { h1: document.querySelectorAll('h1').length, sw: document.documentElement.scrollWidth, cw: vw, wide, small };
}"""
# Scroll down a screen at a time so reveal-on-scroll content renders (it can cause overflow), then back to the top.
SCROLL = """async () => { const step = innerHeight * 0.8;
 for (let y = 0; y < document.body.scrollHeight + innerHeight; y += step) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
 await new Promise(r => setTimeout(r, 500)); }"""
AXE_RUN = """async ([tags, max]) => {
 const r = await axe.run(document, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations'] });
 return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length,
   nodes: v.nodes.slice(0, max).map(n => n.target.join(' ') + (n.any[0]?.message ? '  :: ' + n.any[0].message.slice(0, 140) : '')) }));
}"""


def init_script(hc):
    s = "try{localStorage.setItem('pencom:lang','en');localStorage.setItem('pencom:lang-offer-dismissed','1');"
    if hc:
        s += "localStorage.setItem('pencom:a11y',JSON.stringify({contrast:true}));"
    return s + "}catch(e){}"


def load_axe():
    if os.path.exists(AXE):
        return open(AXE).read()
    with urllib.request.urlopen(AXE, timeout=60) as r:
        return r.read().decode()


async def check(ctx, axe_src, u):
    pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    pg.on("console", lambda m: errs.append(m.text[:160]) if m.type == "error" and "404" not in m.text else None)
    try:
        for attempt in (1, 2):
            errs.clear()
            try:
                resp = await pg.goto(BASE + u, wait_until="load", timeout=90000)
                try: await pg.wait_for_load_state("networkidle", timeout=8000)
                except Exception: pass
                await pg.evaluate(SCROLL)
                r = await pg.evaluate(JS)
                await pg.evaluate("window.scrollTo(0,0)"); await pg.wait_for_timeout(300)
                await pg.add_script_tag(content=axe_src)
                v = await pg.evaluate(AXE_RUN, [TAGS, max(4, VMAX)])
                return resp.status if resp else "-", r, v, list(errs)
            except Exception:  # a late client redirect or server reload: try once more
                if attempt == 2: raise
                await pg.wait_for_timeout(3000)
    finally:
        await pg.close()


async def main():
    axe_src = load_axe()
    routes = sys.argv[1:] or ROUTES
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox"], executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"))
        ctxs = {}
        for w in WIDTHS:
            for hc in MODES:
                ctxs[w, hc] = await b.new_context(viewport={"width": w, "height": 900 if w > 800 else 844})
                await ctxs[w, hc].add_init_script(init_script(hc))
        jobs = [(w, hc, u) for w in WIDTHS for hc in MODES for u in routes]
        sem = asyncio.Semaphore(WORKERS)

        async def run(job):
            async with sem:
                w, hc, u = job
                try: return job, await check(ctxs[w, hc], axe_src, u)
                except Exception as e: return job, e

        results = await asyncio.gather(*(run(j) for j in jobs))
        total = 0
        for (w, hc, u), res in results:
            tag = f"{w}{' hc' if hc else ''}"
            if isinstance(res, Exception):
                print(tag, u, "FAILED", str(res)[:200], "<<<"); continue
            status, r, v, errs = res
            nodes = sum(x["n"] for x in v); total += nodes
            bad = r["h1"] != 1 or r["sw"] != r["cw"] or errs or v
            print(tag, u, status, "h1", r["h1"], "overflow", r["sw"] - r["cw"], "wide", r["wide"], "small", r["small"],
                  "axe", f"{len(v)}/{nodes}", [x["id"] for x in v], "errs", errs[:2], "<<<" if bad else "")
            if VMAX:
                for x in v:
                    print("   ", x["id"], x["impact"], x["n"])
                    for t in x["nodes"]: print("      ", t)
        for c in ctxs.values(): await c.close()
        await b.close()
        print("axe nodes in total:", total)

asyncio.run(main())
