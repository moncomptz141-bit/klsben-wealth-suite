import { useState } from "react";
import { Bot, Send, Phone, Mail, Clock, ChevronRight, MessageSquare, X } from "lucide-react";

const FAQ = [
  {
    q: "Comment effectuer un virement ?",
    a: "Rendez-vous dans l'onglet « Virements », renseignez l'IBAN du bénéficiaire, le montant et le motif, puis cliquez sur « Valider le virement ».",
  },
  {
    q: "Quel est le délai de traitement d'un virement ?",
    a: "Les virements SEPA sont traités sous 24 à 72 heures ouvrées. Vous recevez une confirmation par email dès la validation.",
  },
  {
    q: "Comment consulter mes documents ?",
    a: "Vos relevés de compte, avis fiscaux et attestations sont disponibles dans la section « Documents ».",
  },
  {
    q: "Comment contacter mon conseiller ?",
    a: "Vous pouvez appeler le 0 800 123 456 (numéro gratuit) ou envoyer un email à gestionprivee@lcl.fr.",
  },
];

const Assistance = () => {
  const [openFaq,    setOpenFaq]    = useState<number | null>(null);
  const [chatOpen,   setChatOpen]   = useState(false);
  const [chatInput,  setChatInput]  = useState("");
  const [messages,   setMessages]   = useState([
    { from: "bot", text: "Bonjour ! Je suis l'assistant LCL Gestion Privée. Comment puis-je vous aider aujourd'hui ?" },
  ]);

  const sendMessage = () => {
    const text = chatInput.trim();
    if (!text) return;
    setMessages((m) => [
      ...m,
      { from: "user", text },
      { from: "bot",  text: "Merci pour votre message. Un conseiller LCL prendra en charge votre demande dans les plus brefs délais." },
    ]);
    setChatInput("");
  };

  return (
    <div className="animate-fade-in space-y-8">

      {/* ── Header ── */}
      <div>
        <p className="text-sm font-medium text-muted-foreground">Support</p>
        <h2 className="mt-0.5 text-2xl font-bold text-foreground">Assistance</h2>
      </div>

      {/* ── Hero assistant card ── */}
      <div
        className="relative overflow-hidden rounded-2xl p-8 text-white"
        style={{ background: "linear-gradient(135deg, #002E7D 0%, #0047BA 60%, #0062D6 100%)" }}
      >
        {/* Decorative circles */}
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-10"
          style={{ backgroundColor: "#FFD200" }}
        />
        <div
          className="pointer-events-none absolute -bottom-12 right-20 h-40 w-40 rounded-full opacity-10"
          style={{ backgroundColor: "#FFD200" }}
        />

        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Bot avatar */}
          <div
            className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl shadow-lg"
            style={{ backgroundColor: "rgba(255,210,0,0.15)", border: "2px solid rgba(255,210,0,0.3)" }}
          >
            <Bot className="h-10 w-10" style={{ color: "#FFD200" }} />
          </div>

          <div className="flex-1">
            <h3 className="text-xl font-bold">Assistant LCL</h3>
            <p className="mt-1 text-white/75 text-sm leading-relaxed max-w-sm">
              Notre assistant virtuel est disponible 24h/24 pour répondre à vos questions bancaires
              et vous accompagner dans vos démarches.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-white/60">Disponible maintenant</span>
            </div>
          </div>

          <button
            onClick={() => setChatOpen(true)}
            className="flex flex-shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg transition-all active:scale-[0.97] hover:brightness-95"
            style={{ backgroundColor: "#FFD200", color: "#002E7D" }}
          >
            <MessageSquare className="h-4 w-4" />
            Démarrer une conversation
          </button>
        </div>
      </div>

      {/* ── Contact channels ── */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="lcl-card-hover p-5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl mb-4"
            style={{ backgroundColor: "#002E7D15" }}
          >
            <Phone className="h-5 w-5" style={{ color: "#002E7D" }} />
          </div>
          <h4 className="font-semibold text-foreground">Téléphone</h4>
          <p className="text-sm text-muted-foreground mt-1">Service clients</p>
          <p className="text-base font-bold mt-2" style={{ color: "#002E7D" }}>0 800 123 456</p>
          <p className="text-xs text-muted-foreground mt-1">Numéro gratuit</p>
        </div>

        <div className="lcl-card-hover p-5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl mb-4"
            style={{ backgroundColor: "#FFD20015" }}
          >
            <Mail className="h-5 w-5" style={{ color: "#b89800" }} />
          </div>
          <h4 className="font-semibold text-foreground">Email</h4>
          <p className="text-sm text-muted-foreground mt-1">Votre conseiller</p>
          <p className="text-sm font-semibold mt-2 text-primary break-all">gestionprivee@lcl.fr</p>
          <p className="text-xs text-muted-foreground mt-1">Réponse sous 24h</p>
        </div>

        <div className="lcl-card-hover p-5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl mb-4"
            style={{ backgroundColor: "#0062D615" }}
          >
            <Clock className="h-5 w-5" style={{ color: "#0062D6" }} />
          </div>
          <h4 className="font-semibold text-foreground">Horaires</h4>
          <p className="text-sm text-muted-foreground mt-1">Agence Lyon</p>
          <p className="text-sm font-semibold mt-2 text-foreground">Lun – Ven</p>
          <p className="text-xs text-muted-foreground mt-0.5">09h00 – 18h00</p>
        </div>
      </div>

      {/* ── FAQ ── */}
      <section className="lcl-card overflow-hidden">
        <div className="px-6 py-5 border-b border-border">
          <h3 className="text-base font-semibold text-foreground">Questions fréquentes</h3>
        </div>
        <div className="divide-y divide-border">
          {FAQ.map((item, i) => (
            <div key={i}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-muted/40"
              >
                <span className="text-sm font-medium text-foreground pr-4">{item.q}</span>
                <ChevronRight
                  className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-200"
                  style={{ transform: openFaq === i ? "rotate(90deg)" : "rotate(0deg)" }}
                />
              </button>
              <div
                style={{
                  maxHeight: openFaq === i ? 200 : 0,
                  overflow: "hidden",
                  transition: "max-height 0.25s ease",
                }}
              >
                <p className="px-6 pb-4 text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Chat widget ── */}
      {chatOpen && (
        <div
          className="fixed bottom-6 right-6 z-50 flex flex-col rounded-2xl shadow-2xl overflow-hidden animate-scale-in"
          style={{ width: 340, height: 480, border: "1px solid #E2E8F0" }}
        >
          {/* Chat header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ backgroundColor: "#002E7D" }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: "rgba(255,210,0,0.2)" }}
              >
                <Bot className="h-4 w-4 text-[#FFD200]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white leading-none">Assistant LCL</p>
                <p className="text-xs text-white/50 mt-0.5 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400 inline-block" />
                  En ligne
                </p>
              </div>
            </div>
            <button
              onClick={() => setChatOpen(false)}
              className="flex h-7 w-7 items-center justify-center rounded-full text-white/50 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-white p-4 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                {msg.from === "bot" && (
                  <div
                    className="mr-2 mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: "#002E7D15" }}
                  >
                    <Bot className="h-3 w-3" style={{ color: "#002E7D" }} />
                  </div>
                )}
                <div
                  className="max-w-[75%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed"
                  style={msg.from === "user"
                    ? { backgroundColor: "#002E7D", color: "white", borderBottomRightRadius: 4 }
                    : { backgroundColor: "#F1F5F9", color: "#1A202C", borderBottomLeftRadius: 4 }
                  }
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 border-t border-border bg-white px-3 py-3">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
              placeholder="Votre message…"
              className="flex-1 rounded-xl border border-border bg-muted/50 px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/15 focus:border-primary transition-all"
            />
            <button
              onClick={sendMessage}
              disabled={!chatInput.trim()}
              className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-all active:scale-95 disabled:opacity-40"
              style={{ backgroundColor: "#002E7D" }}
            >
              <Send className="h-4 w-4 text-white" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assistance;
