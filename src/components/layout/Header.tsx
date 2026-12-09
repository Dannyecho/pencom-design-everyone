"use client";

import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "@/lib/router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, ChevronDown, Shield, Search,
  Building2, ClipboardList, Users, BookOpen, Scale, Mail,
  Home, ArrowRightLeft, UserCircle, TrendingUp, FileCheck,
  UserPlus, Heart, Download, Calculator, Landmark,
  Phone, HelpCircle, Accessibility
} from "lucide-react";
import { navItems } from "@/lib/data";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ReportGovBadge from "@/components/ReportGovBadge";
import UpdatesTicker from "@/components/UpdatesTicker";
import A11yMenu, { A11yOptions } from "@/components/A11yControls";
import MegaPanel from "./MegaPanel";
import SiteSearch from "@/views/home/SiteSearch";
import { useReducedMotion } from "@/lib/motion";

const iconMap: Record<string, React.ReactNode> = {
  Home: <Home className="w-4 h-4" />,
  Building2: <Building2 className="w-4 h-4" />,
  ClipboardList: <ClipboardList className="w-4 h-4" />,
  Users: <Users className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  Scale: <Scale className="w-4 h-4" />,
  Mail: <Mail className="w-4 h-4" />,
  ArrowRightLeft: <ArrowRightLeft className="w-4 h-4" />,
  UserCircle: <UserCircle className="w-4 h-4" />,
  TrendingUp: <TrendingUp className="w-4 h-4" />,
  FileCheck: <FileCheck className="w-4 h-4" />,
  UserPlus: <UserPlus className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Download: <Download className="w-4 h-4" />,
  Calculator: <Calculator className="w-4 h-4" />,
  Landmark: <Landmark className="w-4 h-4" />,
  Phone: <Phone className="w-4 h-4" />,
  HelpCircle: <HelpCircle className="w-4 h-4" />,
  Search: <Search className="w-4 h-4" />,
};

/** Menu link: router link inside this app, plain link for pages outside it (the v2 site at ./v2/). */
function NavLink({ to, plain, ...rest }: { to: string; plain?: boolean } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return plain ? <a href={to} {...rest} /> : <Link to={to} {...rest} />;
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const searchBox = useRef<HTMLDivElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveMega(null);
    setSearchOpen(false);
  }, [location.pathname]);

  // Search panel: focus the field when it opens; Escape closes it and returns focus to the button.
  useEffect(() => {
    if (!searchOpen) return;
    setMobileOpen(false);
    const t = window.setTimeout(() => searchBox.current?.querySelector<HTMLInputElement>("input")?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      setSearchOpen(false);
      searchBtn.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [searchOpen]);

  // Escape closes an open mega menu.
  useEffect(() => {
    if (!activeMega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveMega(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeMega]);

  const hasMega = (label: string) => {
    const item = navItems.find((n) => n.label === label);
    return item?.megaMenu?.columns && item.megaMenu.columns.length > 0;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Top bar */}
      <div className="bg-[#3D403D] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex justify-between items-center">
          <div className="flex gap-4 whitespace-nowrap">
            <span className="opacity-80">Federal Republic of Nigeria</span>
            <span className="hidden opacity-50 sm:inline">|</span>
            <Link to="/connect#zonal-offices" className="hidden opacity-80 hover:opacity-100 transition-opacity sm:inline">
              Zonal Offices
            </Link>
          </div>
          <div className="flex gap-4 items-center">
            <span className="hidden md:inline-flex"><ReportGovBadge compact /></span>
            <Link to="/connect#contact" className="opacity-80 hover:opacity-100 transition-opacity flex items-center gap-1 whitespace-nowrap">
              <Phone className="w-3 h-3" aria-hidden="true" /> <span className="hidden sm:inline">09-4611300</span><span className="sr-only sm:hidden">09-4611300</span>
            </Link>
            <span className="hidden sm:block"><A11yMenu /></span>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Main nav */}
      <nav
        className={`transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-md"
            : "bg-white"
        }`}
      >
        <div className="relative max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="PenCom Home">
              <img
                src="/pencom-logo.png"
                alt="PenCom Logo"
                className="h-[3.75rem] w-auto object-contain"
                onError={(e) => {
                  // Fallback to icon if image fails
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const fallback = target.nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = 'flex';
                }}
              />
              <div
                className="hidden w-10 h-10 rounded-lg bg-gradient-to-br from-[#14892A] to-[#105D1D] items-center justify-center"
                style={{ display: 'none' }}
              >
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-bold text-gray-900 leading-tight">PenCom</div>
                <div className="max-w-[13rem] text-[14px] text-gray-900 leading-tight">National Pension Commission</div>
              </div>
            </Link>

            {/* Desktop nav */}
            <div className="hidden self-stretch lg:flex items-stretch xl:gap-1">
              {navItems.map((item) => {
                const mega = hasMega(item.label);
                const openNow = activeMega === item.label;
                const on = location.pathname === item.href || (item.href !== "/" && location.pathname.startsWith(`${item.href}/`)) || (item as { match?: string[] }).match?.includes(location.pathname);
                return (
                  <div
                    key={item.label}
                    className="flex items-center"
                    onMouseEnter={() => mega && setActiveMega(item.label)}
                    onMouseLeave={() => setActiveMega(null)}
                    onFocus={() => mega && setActiveMega(item.label)}
                    onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setActiveMega(null)}
                  >
                    <Link
                      to={item.href}
                      aria-current={location.pathname === item.href ? "page" : undefined}
                      aria-expanded={mega ? openNow : undefined}
                      className={`flex items-center gap-1 whitespace-nowrap px-1.5 xl:px-3 py-2 rounded-lg text-sm lg:text-[13px] xl:text-sm font-medium transition-all ${
                        on || openNow
                          ? "text-[#117F21] bg-[#E8F5E9]"
                          : "text-gray-700 hover:text-[#117F21] hover:bg-[#F5F5F5]"
                      }`}
                    >
                      {item.label}
                      {mega && (
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openNow ? "rotate-180" : ""}`} aria-hidden="true" />
                      )}
                    </Link>

                    <AnimatePresence>
                      {openNow && item.megaMenu && <MegaPanel item={item} pathname={location.pathname} />}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                ref={searchBtn}
                type="button"
                onClick={() => setSearchOpen((o) => !o)}
                aria-expanded={searchOpen}
                aria-controls="header-search"
                aria-label={searchOpen ? "Close search" : undefined}
                className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-sm font-semibold transition-colors sm:px-3.5 lg:px-2.5 xl:px-3.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#FFD84D] ${
                  searchOpen ? "bg-[#3D403D] text-white" : "border border-[#14892A]/25 text-[#117F21] hover:border-[#14892A] hover:bg-[#E8F5E9]"
                }`}
              >
                {searchOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Search className="h-4 w-4" aria-hidden="true" />}
                {/* Icon only from lg to xl, where the full menu leaves no room for the word (the e-Services button was cut off at 1024 px). */}
                <span className="sr-only sm:not-sr-only lg:sr-only xl:not-sr-only">{searchOpen ? "Close" : "Search"}</span>
              </button>
              <Link
                to="/services"
                className="hidden md:inline-flex items-center gap-2 whitespace-nowrap px-4 lg:px-2.5 xl:px-4 py-2 bg-[#14892A] text-white text-sm font-semibold rounded-lg hover:bg-[#3D403D] transition-colors"
              >
                <Shield className="w-4 h-4 lg:hidden xl:block" aria-hidden="true" />
                e-Services
              </Link>
              <button
                onClick={() => { setMobileOpen(!mobileOpen); setSearchOpen(false); }}
                className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Latest updates strip (replaces the notices bell); its height is --strip-h in globals.css */}
      <UpdatesTicker />

      {/* Site search: the same typeahead as the homepage (tasks, services, regulations, FAQs) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            id="header-search"
            role="region"
            aria-label="Search"
            initial={{ opacity: 0, y: reduce ? 0 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-gray-200 bg-gradient-to-b from-white to-[#F6F8F3] shadow-[0_24px_40px_-30px_rgba(16,93,29,0.6)]"
          >
            <div ref={searchBox} className="mx-auto max-w-3xl px-4 py-5">
              <p className="mb-3 text-lg font-bold text-[#1C4226]">What are you looking for?</p>
              <SiteSearch />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t shadow-xl max-h-[80vh] overflow-y-auto"
          >
            <div className="px-4 py-4 space-y-1">
              {navItems.map((item) => (
                <div key={item.label}>
                  <Link
                    to={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === item.href || (item.href !== "/" && location.pathname.startsWith(`${item.href}/`)) || (item as { match?: string[] }).match?.includes(location.pathname)
                        ? "text-[#117F21] bg-[#E8F5E9]"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {iconMap[item.icon] || <Shield className="w-4 h-4" />}
                    {item.label}
                  </Link>
                  {item.megaMenu && (
                    <div className="ml-8 mt-1 space-y-1">
                      {item.megaMenu.columns.map((col) =>
                        col.links.slice(0, item.megaMenu!.columns.length === 1 ? undefined : 3).map((link) => (
                          <NavLink
                            key={link.label}
                            to={link.href}
                            plain={(link as { plain?: boolean }).plain}
                            aria-current={location.pathname === link.href ? "page" : undefined}
                            className={`block px-3 py-2 text-sm rounded-md ${location.pathname === link.href ? "font-semibold text-[#117F21]" : "text-gray-500 hover:text-[#117F21]"}`}
                          >
                            {link.label}
                          </NavLink>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
              <div className="pt-4 border-t mt-4">
                <button
                  type="button"
                  aria-expanded={a11yOpen}
                  aria-controls="a11y-mobile"
                  onClick={() => setA11yOpen((o) => !o)}
                  className="flex min-h-12 w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                >
                  <Accessibility className="w-4 h-4 text-[#117F21]" aria-hidden="true" />
                  <span className="flex-1 text-left">Accessibility</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${a11yOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <div id="a11y-mobile" hidden={!a11yOpen}>
                  {a11yOpen && <A11yOptions className="px-1 pb-4" />}
                </div>
              </div>
              <div className="pt-4 border-t mt-4">
                <Link
                  to="/services"
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-[#14892A] text-white font-semibold rounded-lg"
                >
                  <Shield className="w-5 h-5" />
                  Access e-Services
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
