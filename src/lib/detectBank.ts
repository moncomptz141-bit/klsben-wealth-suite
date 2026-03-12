export type BankSlug = "revolut" | "bnp" | "lcl" | "societe-generale" | "credit-agricole" | "other";

export interface BankInfo {
  name: string;
  slug: BankSlug;
  senderEmail: string;
  color: string;
  logo?: string;
}

/**
 * French RIB bank codes (5-digit prefix after country+check in an IBAN).
 * In a French IBAN: FR76 [BBBBB] GGGGG AAAAAAAAAAA KK
 *   positions [4..8] in the cleaned string = bank code
 */
const FR_BANK_CODES: Record<string, BankInfo> = {
  "30004": { name: "BNP Paribas",       slug: "bnp",              senderEmail: "bnp@banknotify.com",             color: "#009A44" },
  "30027": { name: "LCL",               slug: "lcl",              senderEmail: "lcl@banknotify.com",             color: "#002E7D" },
  "30006": { name: "Société Générale",  slug: "societe-generale", senderEmail: "notification@banknotify.com",    color: "#E2001A" },
  "30002": { name: "Crédit Agricole",   slug: "credit-agricole",  senderEmail: "notification@banknotify.com",    color: "#009B3A" },
  "30003": { name: "La Banque Postale", slug: "other",            senderEmail: "notification@banknotify.com",    color: "#EE7F00" },
  "10278": { name: "BNP Paribas",       slug: "bnp",              senderEmail: "bnp@banknotify.com",             color: "#009A44" },
  "30056": { name: "Caisse d'Épargne",  slug: "other",            senderEmail: "notification@banknotify.com",    color: "#0070C0" },
  "13335": { name: "Revolut",           slug: "revolut",          senderEmail: "revolut@banknotify.com",         color: "#0666EB" },
};

/**
 * IBAN country codes mapped to specific banks (Revolut LT, etc.)
 */
const COUNTRY_BANK_MAP: Record<string, BankInfo> = {
  LT: { name: "Revolut",       slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
  BE: { name: "Revolut (BE)",  slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
  RO: { name: "Revolut (RO)",  slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
};

const FALLBACK: BankInfo = {
  name: "Autre banque",
  slug: "other",
  senderEmail: "notification@banknotify.com",
  color: "#6B7280",
};

/**
 * detectBank — analyse un IBAN ou code banque RIB et retourne les infos de la banque.
 *
 * Règles :
 *  - IBAN commençant par LT / BE / RO → Revolut
 *  - IBAN FR  → lecture du code banque (positions 4-8) → table FR_BANK_CODES
 *  - RIB pur (5 chiffres) → table FR_BANK_CODES
 *  - Sinon → autre banque
 */
export function detectBank(input: string): BankInfo {
  const v = input.replace(/\s/g, "").toUpperCase();
  if (!v) return FALLBACK;

  const country = v.slice(0, 2);

  // ── IBAN (commence par 2 lettres) ────────────────────────────────────────
  if (/^[A-Z]{2}/.test(country)) {
    // Country-specific bank (Revolut Lithuania, etc.)
    if (COUNTRY_BANK_MAP[country]) return COUNTRY_BANK_MAP[country];

    // French IBAN: extract bank code at positions 4-8
    if (country === "FR" && v.length >= 9) {
      const bankCode = v.slice(4, 9);
      if (FR_BANK_CODES[bankCode]) return FR_BANK_CODES[bankCode];
    }

    return FALLBACK;
  }

  // ── RIB pur (commence par des chiffres) ──────────────────────────────────
  if (/^\d/.test(v) && v.length >= 5) {
    const bankCode = v.slice(0, 5);
    if (FR_BANK_CODES[bankCode]) return FR_BANK_CODES[bankCode];
  }

  return FALLBACK;
}

/** Retourne l'email expéditeur à utiliser selon l'IBAN */
export function getSenderEmail(iban: string): string {
  return detectBank(iban).senderEmail;
}
