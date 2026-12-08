/**
 * Site notices: one list read by the updates strip under the menu (every page), the "All updates" drawer and the
 * homepage alerts card. In the live site these come from the CMS ("Announcement" with start and end dates).
 * Order: alerts and deadlines first, then news (questionnaire DES-30).
 * Content owner: Corporate Communications.
 */
export type NoticeLevel = "urgent" | "important" | "notice";

export interface SiteNotice {
  id: string;
  level: NoticeLevel;
  /** Short chip text, e.g. "Fraud alert". */
  label: string;
  /** One sentence, shown in the strip and the drawer. */
  text: string;
  /** Optional longer explanation for cards that have room for it. */
  detail?: string;
  /** Publication date (ISO). Left out until PenCom supplies it: no invented dates. */
  date?: string;
  href: string;
  /** Link text where a card shows a separate link. */
  linkLabel: string;
}

export const siteNotices: SiteNotice[] = [
  {
    id: "fraud-rsa-pin",
    level: "urgent",
    label: "Fraud alert",
    text: "PenCom never asks for your RSA PIN or bank details by phone, SMS or social media",
    detail: "If someone contacts you asking for these, do not reply. Report it to PenCom.",
    href: "/connect#complaint",
    linkLabel: "Report a scam",
  },
  {
    id: "remit-7-working-days",
    level: "important",
    label: "Deadline",
    text: "Employers must remit pension contributions within 7 working days of paying salaries (Pension Reform Act 2014)",
    detail: "Late remittance attracts penalties under the Pension Reform Act 2014.",
    href: "/regulations/pension-reform-act",
    linkLabel: "Read the Act",
  },
  {
    id: "kyc-update-dec-2026",
    level: "important",
    label: "Reminder",
    text: "RSA holders: update your KYC details with your PFA before 31 December 2026",
    href: "/resources/forms-and-checklists",
    linkLabel: "See what you need",
  },
  {
    id: "circular-pencare-consent",
    level: "notice",
    label: "New circular",
    text: "Circular on retirees' consent for Pencare enrolment during programmed withdrawal",
    href: "/regulations/doc/circular-on-obtaining-retirees-consent-for-enrolment-into-the-pencare-initiative",
    linkLabel: "Read the circular",
  },
  {
    id: "retiree-verification-portal",
    level: "notice",
    label: "New portal",
    text: "New online verification portal for retirees is now available",
    href: "/services#portals",
    linkLabel: "Go to online services",
  },
];

/** Alerts and deadlines are red with a pulsing dot; everything else is green. Level is also written as text. */
export const isAlertLevel = (l: NoticeLevel) => l !== "notice";
export const levelName: Record<NoticeLevel, string> = { urgent: "Urgent", important: "Important", notice: "Notice" };

/** Event the strip (and any other "All updates" button) sends to open the drawer. */
export const OPEN_UPDATES = "pencom:open-updates";
export const openUpdates = () => window.dispatchEvent(new Event(OPEN_UPDATES));
