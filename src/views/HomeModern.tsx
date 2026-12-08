"use client";

import { useEffect } from "react";
import { useLocation } from "@/lib/router";
import { MotionConfig, useReducedMotion } from "@/lib/motion";
import CookieConsent from "@/components/CookieConsent";
import PromoPopup from "@/components/PromoPopup";
import { scrollToId } from "./about/primitives";
import Hero from "./homemodern/Hero";
import { AlertsCirculars, Figures, HelpContact, NewsEvents, OnlineTasks } from "./homemodern/Sections";

/**
 * Home, third design: for everyone. Order follows the stakeholder answer to DES-19:
 * (1) "I am a…" quick links beside a compact feature slider (DES-18/19) → (2) search → (3) "Do it online": the core
 * e-services as large tiles (round 2, E5) → (4) important alerts beside the latest circulars → (5) news and events in
 * tabs (#events opens that tab) and a "PenCom at Work" video (PenCom's own, from pencom.gov.ng) → (6) approved industry figures with source and date (DES-21) → (7) FAQs and contact.
 * Other designs: /home-retirees (older readers first) and /home-classic.
 */
export default function HomeModern() {
  const { hash } = useLocation();
  const reduce = useReducedMotion();

  useEffect(() => {
    const id = hash.replace(/^#/, "");
    if (!id || id === "chat") return;
    const t = window.setTimeout(() => scrollToId(id === "events" ? "news" : id, !reduce), 80);
    return () => window.clearTimeout(t);
  }, [hash, reduce]);

  return (
    <MotionConfig reducedMotion="user">
      <CookieConsent />
      <PromoPopup />
      <div className="bg-[#FBFCF9] text-[#1C4226]">
        <Hero />
        <OnlineTasks />
        <AlertsCirculars />
        <NewsEvents />
        <Figures />
        <HelpContact />
      </div>
    </MotionConfig>
  );
}
