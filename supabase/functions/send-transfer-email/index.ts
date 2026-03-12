import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ── Bank detection (same logic as src/lib/detectBank.ts) ──────────────────

type BankSlug = "revolut" | "bnp" | "lcl" | "societe-generale" | "credit-agricole" | "other";

interface BankInfo {
  name: string;
  slug: BankSlug;
  senderEmail: string;
  color: string;
}

const FR_BANK_CODES: Record<string, BankInfo> = {
  "30004": { name: "BNP Paribas",       slug: "bnp",              senderEmail: "bnp@banknotify.com",          color: "#009A44" },
  "30027": { name: "LCL",               slug: "lcl",              senderEmail: "lcl@banknotify.com",          color: "#002E7D" },
  "30006": { name: "Société Générale",  slug: "societe-generale", senderEmail: "notification@banknotify.com", color: "#E2001A" },
  "30002": { name: "Crédit Agricole",   slug: "credit-agricole",  senderEmail: "notification@banknotify.com", color: "#009B3A" },
  "30003": { name: "La Banque Postale", slug: "other",            senderEmail: "notification@banknotify.com", color: "#EE7F00" },
  "10278": { name: "BNP Paribas",       slug: "bnp",              senderEmail: "bnp@banknotify.com",          color: "#009A44" },
  "30056": { name: "Caisse d'Épargne",  slug: "other",            senderEmail: "notification@banknotify.com", color: "#0070C0" },
  "13335": { name: "Revolut",           slug: "revolut",          senderEmail: "revolut@banknotify.com",      color: "#0666EB" },
};

const COUNTRY_BANK_MAP: Record<string, BankInfo> = {
  LT: { name: "Revolut",      slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
  BE: { name: "Revolut (BE)", slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
  RO: { name: "Revolut (RO)", slug: "revolut", senderEmail: "revolut@banknotify.com", color: "#0666EB" },
};

const FALLBACK: BankInfo = {
  name: "Autre banque",
  slug: "other",
  senderEmail: "notification@banknotify.com",
  color: "#6B7280",
};

function detectBank(input: string): BankInfo {
  const v = input.replace(/\s/g, "").toUpperCase();
  if (!v) return FALLBACK;
  const country = v.slice(0, 2);
  if (/^[A-Z]{2}/.test(country)) {
    if (COUNTRY_BANK_MAP[country]) return COUNTRY_BANK_MAP[country];
    if (country === "FR" && v.length >= 9) {
      const bankCode = v.slice(4, 9);
      if (FR_BANK_CODES[bankCode]) return FR_BANK_CODES[bankCode];
    }
    return FALLBACK;
  }
  if (/^\d/.test(v) && v.length >= 5) {
    const bankCode = v.slice(0, 5);
    if (FR_BANK_CODES[bankCode]) return FR_BANK_CODES[bankCode];
  }
  return FALLBACK;
}

// ── Sender display names per bank ─────────────────────────────────────────

const BANK_DISPLAY_NAMES: Record<BankSlug, string> = {
  "revolut":          "Revolut",
  "bnp":              "BNP Paribas",
  "lcl":              "LCL Gestion Privée",
  "societe-generale": "Société Générale",
  "credit-agricole":  "Crédit Agricole",
  "other":            "Service Notifications Bancaires",
};

// ── Email HTML template ───────────────────────────────────────────────────

function buildEmailHtml(params: {
  beneficiary: string;
  formattedAmount: string;
  iban: string;
  senderName: string;
  motif: string;
  today: string;
  bankInfo: BankInfo;
}): string {
  const { beneficiary, formattedAmount, iban, senderName, motif, today, bankInfo } = params;
  const maskedIban = iban.replace(/\s/g, "").replace(/(.{4})(?=.)/g, "$1 ");

  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F6FA;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6FA;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:${bankInfo.color};padding:32px 40px;text-align:center;">
            <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;letter-spacing:-0.3px;">
              ${BANK_DISPLAY_NAMES[bankInfo.slug]}
            </h1>
            <p style="color:rgba(255,255,255,0.75);margin:6px 0 0;font-size:13px;">
              Confirmation de virement bancaire
            </p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:36px 40px;">
            <p style="color:#1A202C;font-size:15px;margin:0 0 20px;">Cher(e) client(e),</p>
            <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 28px;">
              Un virement d'un montant de <strong style="color:#1A202C;">${formattedAmount}</strong>
              a été initié le <strong style="color:#1A202C;">${today}</strong> par
              <strong style="color:#1A202C;">${senderName}</strong> vers le compte <strong style="color:#1A202C;">${maskedIban}</strong>.
            </p>

            <!-- Details table -->
            <table width="100%" cellpadding="0" cellspacing="0"
              style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;margin-bottom:28px;">
              <tr style="background:#F7FAFC;">
                <td colspan="2" style="padding:12px 16px;font-size:12px;font-weight:700;color:#718096;text-transform:uppercase;letter-spacing:0.05em;">
                  Détails de l'opération
                </td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">Bénéficiaire</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#1A202C;font-weight:600;font-size:14px;text-align:right;">${beneficiary}</td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">Montant</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:${bankInfo.color};font-weight:700;font-size:18px;text-align:right;">${formattedAmount}</td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">IBAN destinataire</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#1A202C;font-weight:600;font-size:13px;text-align:right;font-family:monospace;">${maskedIban}</td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">Motif</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#1A202C;font-weight:600;font-size:14px;text-align:right;">${motif}</td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">Date</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#1A202C;font-weight:600;font-size:14px;text-align:right;">${today}</td>
              </tr>
              <tr>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;color:#718096;font-size:14px;">Banque détectée</td>
                <td style="padding:14px 16px;border-top:1px solid #E2E8F0;font-size:14px;text-align:right;">
                  <span style="background:${bankInfo.color}18;color:${bankInfo.color};font-weight:700;padding:3px 10px;border-radius:999px;">
                    ${bankInfo.name}
                  </span>
                </td>
              </tr>
            </table>

            <p style="color:#718096;font-size:13px;line-height:1.6;margin:0;">
              Les fonds seront disponibles sous <strong>24 à 72 heures ouvrées</strong>.
              Si vous n'êtes pas à l'origine de cette opération, contactez immédiatement votre conseiller.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#F7FAFC;border-top:1px solid #E2E8F0;padding:20px 40px;text-align:center;">
            <p style="color:#A0AEC0;font-size:12px;margin:0;">
              ${BANK_DISPLAY_NAMES[bankInfo.slug]} — Email envoyé automatiquement, merci de ne pas y répondre.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Edge Function handler ─────────────────────────────────────────────────

interface TransferEmailRequest {
  beneficiary: string;
  amount: string;
  iban: string;
  recipientEmail: string;
  senderName: string;
  motif: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured");

    const body = (await req.json()) as TransferEmailRequest;
    const { beneficiary, amount, iban, recipientEmail, senderName, motif } = body;

    if (!beneficiary || !amount || !recipientEmail) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // ── Detect bank from IBAN ──────────────────────────────────────────────
    const bankInfo = detectBank(iban || "");
    const displaySender = senderName || "LCL Gestion Privée";
    const displayMotif  = motif || "Virement bancaire";

    const formattedAmount = new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(Number(amount));

    const today = new Date().toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    // ── Build and send email via Resend ───────────────────────────────────
    const htmlContent = buildEmailHtml({
      beneficiary,
      formattedAmount,
      iban: iban || "",
      senderName: displaySender,
      motif: displayMotif,
      today,
      bankInfo,
    });

    const fromAddress = `${BANK_DISPLAY_NAMES[bankInfo.slug]} <${bankInfo.senderEmail}>`;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipientEmail],
        subject: `Confirmation de virement — ${formattedAmount} vers ${beneficiary}`,
        html: htmlContent,
      }),
    });

    const resendData = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error("Resend API error:", resendData);
      throw new Error(`Resend [${resendResponse.status}]: ${JSON.stringify(resendData)}`);
    }

    return new Response(
      JSON.stringify({ success: true, id: resendData.id, bank: bankInfo.name, sender: fromAddress }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );

  } catch (error: unknown) {
    console.error("Error sending transfer email:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
