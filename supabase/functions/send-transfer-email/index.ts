import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface TransferEmailRequest {
  beneficiary: string;
  amount: string;
  iban: string;
  recipientEmail: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const { beneficiary, amount, iban, recipientEmail } =
      (await req.json()) as TransferEmailRequest;

    if (!beneficiary || !amount || !recipientEmail) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const formattedAmount = new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: "EUR",
    }).format(Number(amount));

    const htmlContent = `
      <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden;">
        <div style="background: #1a1a2e; padding: 32px; text-align: center;">
          <h1 style="color: #c9a84c; margin: 0; font-size: 24px;">ICI Gestion Privée</h1>
          <p style="color: #8b8fa3; margin-top: 8px; font-size: 14px;">Confirmation de virement</p>
        </div>
        <div style="padding: 32px;">
          <p style="color: #333; font-size: 16px; margin-bottom: 24px;">
            Votre ordre de virement a bien été enregistré. Voici le récapitulatif :
          </p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #666; font-size: 14px;">Bénéficiaire</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #1a1a2e; font-weight: 600; text-align: right; font-size: 14px;">${beneficiary}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #666; font-size: 14px;">Montant</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #c9a84c; font-weight: 700; text-align: right; font-size: 18px;">${formattedAmount}</td>
            </tr>
            <tr>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #666; font-size: 14px;">IBAN</td>
              <td style="padding: 12px 0; border-bottom: 1px solid #eee; color: #1a1a2e; font-weight: 600; text-align: right; font-size: 14px;">${iban}</td>
            </tr>
          </table>
          <p style="color: #666; font-size: 13px; line-height: 1.5;">
            Ce virement sera traité dans les prochaines 24 heures ouvrées. 
            Si vous n'êtes pas à l'origine de cette opération, veuillez contacter immédiatement votre conseiller.
          </p>
        </div>
        <div style="background: #f8f9fa; padding: 20px; text-align: center;">
          <p style="color: #999; font-size: 12px; margin: 0;">
            ICI Gestion Privée — Cet email a été envoyé automatiquement.
          </p>
        </div>
      </div>
    `;

    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "ICI Gestion Privée <notifications@lcl-bankonlineon.com>",
        to: [recipientEmail],
        subject: `Confirmation de virement — ${formattedAmount} vers ${beneficiary}`,
        html: htmlContent,
      }),
    });

    const resendData = await resendResponse.json();

    if (!resendResponse.ok) {
      console.error("Resend API error:", resendData);
      throw new Error(
        `Resend API error [${resendResponse.status}]: ${JSON.stringify(resendData)}`
      );
    }

    return new Response(JSON.stringify({ success: true, id: resendData.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error sending transfer email:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
