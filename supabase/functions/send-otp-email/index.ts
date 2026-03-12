import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY is not configured");

    const { email, code, nom } = await req.json();

    if (!email || !code) {
      return new Response(
        JSON.stringify({ error: "Missing email or code" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const htmlContent = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F6FA;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6FA;padding:40px 0;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,46,125,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#002E7D 0%,#0047BA 100%);padding:36px 48px;text-align:center;">
            <h1 style="color:#FFD200;margin:0;font-size:20px;font-weight:800;letter-spacing:1px;">LCL</h1>
            <p style="color:rgba(255,255,255,0.65);margin:6px 0 0;font-size:13px;">Gestion Privée — Vérification de compte</p>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:40px 48px;">
            <p style="color:#1A202C;font-size:16px;margin:0 0 12px;">Bonjour${nom ? ` ${nom}` : ""},</p>
            <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 32px;">
              Voici votre code de vérification pour activer votre compte LCL Gestion Privée.
            </p>

            <!-- OTP Code box -->
            <div style="background:#F7FAFF;border:2px dashed #002E7D;border-radius:12px;padding:28px;text-align:center;margin-bottom:32px;">
              <p style="color:#8898AA;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.1em;margin:0 0 12px;">Code de vérification</p>
              <p style="color:#002E7D;font-size:42px;font-weight:900;letter-spacing:12px;margin:0;font-family:monospace;">${code}</p>
            </div>

            <div style="background:#FFFBEA;border-left:4px solid #FFD200;border-radius:0 8px 8px 0;padding:14px 18px;margin-bottom:28px;">
              <p style="color:#92400E;font-size:13px;margin:0;">
                ⏱ Ce code expire dans <strong>2 minutes</strong>. Ne le partagez avec personne.
              </p>
            </div>

            <p style="color:#718096;font-size:13px;line-height:1.6;margin:0;">
              Si vous n'avez pas demandé ce code, ignorez cet email. Votre compte restera inactif.
            </p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#F7FAFC;border-top:1px solid #E2E8F0;padding:20px 48px;text-align:center;">
            <p style="color:#A0AEC0;font-size:12px;margin:0;">
              LCL Gestion Privée · 18 rue de la République, 69002 Lyon
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "LCL Gestion Privée <verification@lcl-bankonlineon.com>",
        to: [email],
        subject: `[LCL] Votre code de vérification : ${code}`,
        html: htmlContent,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(`Resend [${res.status}]: ${JSON.stringify(data)}`);

    return new Response(
      JSON.stringify({ success: true, id: data.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
