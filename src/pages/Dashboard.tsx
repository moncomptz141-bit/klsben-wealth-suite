import { useEffect, useState } from "react";
import {
  TrendingUp, ArrowUpRight, ArrowDownRight,
  ArrowUp, ArrowDown, CreditCard, PiggyBank, BarChart3,
  ChevronRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentAccount } from "@/lib/auth";
import { getLocalTransactions, getLocalDelta } from "@/lib/localTransactions";

const defaultPerformanceData = [
  { month: "Jan", value: 1_580_000 },
  { month: "Fév", value: 1_610_000 },
  { month: "Mar", value: 1_595_000 },
  { month: "Avr", value: 1_640_000 },
  { month: "Mai", value: 1_620_000 },
  { month: "Jun", value: 1_660_000 },
  { month: "Jul", value: 1_685_000 },
  { month: "Aoû", value: 1_670_000 },
  { month: "Sep", value: 1_700_000 },
  { month: "Oct", value: 1_695_000 },
  { month: "Nov", value: 1_710_000 },
  { month: "Déc", value: 1_713_800 },
];

const sarahPerformanceData = [
  { month: "Jan", value: 632_000 },
  { month: "Fév", value: 638_500 },
  { month: "Mar", value: 635_000 },
  { month: "Avr", value: 644_000 },
  { month: "Mai", value: 641_000 },
  { month: "Jun", value: 652_000 },
  { month: "Jul", value: 659_500 },
  { month: "Aoû", value: 656_000 },
  { month: "Sep", value: 668_000 },
  { month: "Oct", value: 665_500 },
  { month: "Nov", value: 675_000 },
  { month: "Déc", value: 680_115 },
];

const getAccountsForUser = (accountId: string, delta: number) => {
  const baseAccounts = accountId === "sarah"
    ? [
        {
          label: "Compte Courant",
          number: "•••• 3194",
          balance: 18_115,
          change: "+850 €",
          positive: true,
          icon: CreditCard,
          color: "#002E7D",
        },
        {
          label: "Livret A",
          number: "•••• 5842",
          balance: 22_000,
          change: "+3,0 %",
          positive: true,
          icon: PiggyBank,
          color: "#0047BA",
        },
        {
          label: "PEA — Portefeuille",
          number: "•••• 9076",
          balance: 640_000,
          change: "+7,07 %",
          positive: true,
          icon: BarChart3,
          color: "#0062D6",
        },
      ]
    : [
        {
          label: "Compte Courant",
          number: "•••• 4821",
          balance: 24_350,
          change: "+1 240 €",
          positive: true,
          icon: CreditCard,
          color: "#002E7D",
        },
        {
          label: "Livret A",
          number: "•••• 7203",
          balance: 22_950,
          change: "+3,0 %",
          positive: true,
          icon: PiggyBank,
          color: "#0047BA",
        },
        {
          label: "PEA — Portefeuille",
          number: "•••• 9514",
          balance: 1_666_500,
          change: "+7,84 %",
          positive: true,
          icon: BarChart3,
          color: "#0062D6",
        },
      ];

  // Appliquer le débit/crédit sur le Compte Courant d'abord, puis sur le PEA si besoin
  if (delta === 0) return baseAccounts;

  const courant = baseAccounts[0].balance + delta;
  if (courant >= 0) {
    baseAccounts[0].balance = courant;
  } else {
    baseAccounts[0].balance = 0;
    baseAccounts[2].balance = Math.max(0, baseAccounts[2].balance + courant);
  }
  return baseAccounts;
};

const allocations = [
  { label: "Actions",      pct: 42, color: "#FFD200" },
  { label: "Obligations",  pct: 28, color: "#002E7D" },
  { label: "Immobilier",   pct: 18, color: "#0062D6" },
  { label: "Liquidités",   pct: 12, color: "#B0C4DE" },
];

const staticTransactions = [
  { date: "25/07/2024", label: "Dividendes trimestriels — Amundi ETF MSCI World", amount: 3_850,   type: "in" },
  { date: "18/07/2024", label: "Loyer net perçu — SCI Terralia Lyon T3",           amount: 4_200,   type: "in" },
  { date: "10/07/2024", label: "Frais de gestion annuels — LCL Gestion Privée",    amount: -4_280,  type: "out" },
  { date: "01/07/2024", label: "Coupons obligataires — Tikehau Capital 4.2% 2028", amount: 2_940,   type: "in" },
  { date: "24/06/2024", label: "Souscription SCPI Épargne Pierre — Atland Voisin", amount: -25_000, type: "out" },
  { date: "15/06/2024", label: "Versement programmé — Assurance Vie Cardif",        amount: -5_000,  type: "out" },
  { date: "07/06/2024", label: "Dividendes — Air Liquide SA (50 actions)",          amount: 1_580,   type: "in" },
  { date: "31/05/2024", label: "Intérêts Livret A — Banque LCL",                   amount: 890,     type: "in" },
  { date: "20/05/2024", label: "Arbitrage PEA — Achat Schneider Electric",          amount: -12_400, type: "out" },
  { date: "25/04/2024", label: "Plus-value réalisée — Vente Dassault Systèmes",     amount: 8_750,   type: "in" },
];

interface Transaction {
  date: string;
  label: string;
  amount: number;
  type: string;
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(v);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="lcl-card px-4 py-3 text-sm">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p style={{ color: "#002E7D" }} className="font-bold text-base">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

const Dashboard = () => {
  const currentAccount = getCurrentAccount();
  const INITIAL_BALANCE = currentAccount.initialBalance;
  const performanceData = currentAccount.id === "sarah" ? sarahPerformanceData : defaultPerformanceData;
  const baseYield = currentAccount.id === "sarah" ? 48_115 : 134_200;

  const [localTransactions, setLocalTransactions] = useState<Transaction[]>(() =>
    getLocalTransactions(currentAccount.id).map((tx) => ({
      date: new Date(tx.date).toLocaleDateString("fr-FR"),
      label: tx.label || `Virement — ${tx.beneficiary}`,
      amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
      type: tx.type,
    }))
  );
  const [localDelta, setLocalDelta] = useState(() => getLocalDelta(currentAccount.id));
  const [dbTransactions, setDbTransactions] = useState<Transaction[]>([]);
  const [dbDelta, setDbDelta] = useState(0);

  const syncLocal = () => {
    const txs = getLocalTransactions(currentAccount.id).map((tx) => ({
      date: new Date(tx.date).toLocaleDateString("fr-FR"),
      label: tx.label || `Virement — ${tx.beneficiary}`,
      amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
      type: tx.type,
    }));
    setLocalTransactions(txs);
    setLocalDelta(getLocalDelta(currentAccount.id));
  };

  useEffect(() => {
    syncLocal();
    window.addEventListener("ici-transactions-updated", syncLocal);
    window.addEventListener("storage", syncLocal);
    return () => {
      window.removeEventListener("ici-transactions-updated", syncLocal);
      window.removeEventListener("storage", syncLocal);
    };
  }, [currentAccount.id]);

  useEffect(() => {
    // Pour le compte local Sarah, on garde ses opérations isolées en local
    if (currentAccount.id === "sarah") return;

    const fetch = async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const mapped: Transaction[] = data.map((tx: any) => ({
          date: new Date(tx.date).toLocaleDateString("fr-FR"),
          label: tx.label || `Virement — ${tx.beneficiary}`,
          amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
          type: tx.type,
        }));
        setDbTransactions(mapped);
        const delta = data.reduce((sum: number, tx: any) => {
          const a = Number(tx.amount);
          return sum + (tx.type === "out" ? -Math.abs(a) : Math.abs(a));
        }, 0);
        setDbDelta(delta);
      }
    };

    fetch();

    const channel = supabase
      .channel("transactions-changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "transactions" }, (payload) => {
        const tx = payload.new as any;
        const mapped: Transaction = {
          date: new Date(tx.date).toLocaleDateString("fr-FR"),
          label: tx.label || `Virement — ${tx.beneficiary}`,
          amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
          type: tx.type,
        };
        setDbTransactions((prev) => [mapped, ...prev]);
        setDbDelta((prev) => prev + (tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount))));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [currentAccount.id]);

  const totalDelta = localDelta + dbDelta;
  const balance = INITIAL_BALANCE + totalDelta;
  const accounts = getAccountsForUser(currentAccount.id, totalDelta);
  const allTransactions = [...localTransactions, ...dbTransactions, ...staticTransactions];
  const rendement = balance - INITIAL_BALANCE + baseYield;
  const rendementPct = ((rendement / INITIAL_BALANCE) * 100).toFixed(2);

  return (
    <div className="animate-fade-in space-y-8">

      {/* ── Greeting ── */}
      <div>
        <p className="text-sm text-muted-foreground font-medium">Bonjour,</p>
        <h2 className="mt-0.5 text-2xl font-bold text-foreground">{currentAccount.fullName}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          {currentAccount.birthDate ? ` • Née le ${currentAccount.birthDate}` : ""}
        </p>
      </div>

      {/* ── Mes Comptes ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Mes Comptes</h3>
          <button className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Voir tout <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {accounts.map((acc) => (
            <div key={acc.label} className="lcl-card-hover p-5 cursor-pointer">
              <div className="flex items-start justify-between mb-4">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${acc.color}15` }}
                >
                  <acc.icon className="h-5 w-5" style={{ color: acc.color }} />
                </div>
                <span
                  className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full ${
                    acc.positive
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {acc.positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {acc.change}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-1">{acc.label}</p>
              <p className="text-xs text-muted-foreground/60 mb-2">{acc.number}</p>
              <p className="text-xl font-bold text-foreground">{formatCurrency(acc.balance)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── KPI Summary ── */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="lcl-card p-5" style={{ borderLeft: "4px solid #002E7D" }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Patrimoine total
          </p>
          <p className="text-2xl font-bold" style={{ color: "#002E7D" }}>
            {formatCurrency(balance)}
          </p>
          <p className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${
            balance >= INITIAL_BALANCE ? "text-green-600" : "text-red-500"
          }`}>
            {balance >= INITIAL_BALANCE
              ? <ArrowUpRight className="h-3.5 w-3.5" />
              : <ArrowDownRight className="h-3.5 w-3.5" />}
            {rendementPct}% cette année
          </p>
        </div>

        <div className="lcl-card p-5" style={{ borderLeft: "4px solid #FFD200" }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Rendement annuel
          </p>
          <p className="text-2xl font-bold text-foreground">
            {rendement >= 0 ? "+" : ""}{formatCurrency(rendement)}
          </p>
          <p className={`mt-1.5 flex items-center gap-1 text-xs font-medium ${
            rendement >= 0 ? "text-green-600" : "text-red-500"
          }`}>
            <TrendingUp className="h-3.5 w-3.5" />
            {rendementPct}% / an
          </p>
        </div>

        <div className="lcl-card p-5" style={{ borderLeft: "4px solid #0062D6" }}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
            Volatilité
          </p>
          <p className="text-2xl font-bold text-foreground">4,2 %</p>
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-muted-foreground">
            Risque modéré — Profil équilibré
          </p>
        </div>
      </section>

      {/* ── Performance Chart ── */}
      <section className="lcl-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold text-foreground">Performance du portefeuille</h3>
          <span className="text-xs text-muted-foreground bg-muted px-3 py-1 rounded-full">
            Janvier – Décembre 2024
          </span>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="lcl-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#002E7D" stopOpacity={0.15} />
                  <stop offset="100%" stopColor="#002E7D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E8EDF5" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: "#8898AA", fontSize: 11, fontFamily: "Inter" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#8898AA", fontSize: 11, fontFamily: "Inter" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${(v / 1e6).toFixed(1)}M€`}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#002E7D"
                strokeWidth={2.5}
                fill="url(#lcl-grad)"
                dot={false}
                activeDot={{ r: 5, fill: "#002E7D", strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Allocation ── */}
      <section className="lcl-card p-6">
        <h3 className="text-base font-semibold text-foreground mb-5">Allocation des actifs</h3>
        <div className="space-y-4">
          {allocations.map((a) => (
            <div key={a.label} className="flex items-center gap-4">
              <span className="w-24 text-sm text-muted-foreground">{a.label}</span>
              <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${a.pct}%`, backgroundColor: a.color }}
                />
              </div>
              <span className="w-10 text-right text-sm font-semibold text-foreground">{a.pct}%</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Transactions ── */}
      <section className="lcl-card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <h3 className="text-base font-semibold text-foreground">Dernières opérations</h3>
          <button className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Historique complet <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="divide-y divide-border">
          {allTransactions.slice(0, 10).map((tx, i) => (
            <div key={i} className="flex items-center justify-between px-6 py-4 hover:bg-muted/40 transition-colors">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full ${
                    tx.type === "in" ? "bg-green-50" : "bg-red-50"
                  }`}
                >
                  {tx.type === "in"
                    ? <ArrowDown className="h-4 w-4 text-green-600" />
                    : <ArrowUp   className="h-4 w-4 text-red-500" />}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{tx.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{tx.date}</p>
                </div>
              </div>
              <span
                className={`ml-4 flex-shrink-0 text-sm font-bold ${
                  tx.type === "in" ? "text-green-600" : "text-red-500"
                }`}
              >
                {tx.type === "in" ? "+" : ""}{formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};

export default Dashboard;
