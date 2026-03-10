import { useEffect, useState } from "react";
import { TrendingUp, ArrowUpRight, ArrowDownRight, Wallet, ArrowUp, ArrowDown } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { supabase } from "@/integrations/supabase/client";

const INITIAL_BALANCE = 1713800;

const performanceData = [
  { month: "Jan", value: 1580000 },
  { month: "Fév", value: 1610000 },
  { month: "Mar", value: 1595000 },
  { month: "Avr", value: 1640000 },
  { month: "Mai", value: 1620000 },
  { month: "Jun", value: 1660000 },
  { month: "Jul", value: 1685000 },
  { month: "Aoû", value: 1670000 },
  { month: "Sep", value: 1700000 },
  { month: "Oct", value: 1695000 },
  { month: "Nov", value: 1710000 },
  { month: "Déc", value: 1713800 },
];

const allocations = [
  { label: "Actions", pct: 42, color: "bg-accent" },
  { label: "Obligations", pct: 28, color: "bg-primary" },
  { label: "Immobilier", pct: 18, color: "bg-chart-blue-light" },
  { label: "Liquidités", pct: 12, color: "bg-muted-foreground" },
];

const staticTransactions = [
  { date: "25/07/2024", label: "Dividendes trimestriels - Amundi ETF MSCI World", amount: 3850, type: "in" },
  { date: "18/07/2024", label: "Loyer net perçu - SCI Terralia Lyon T3", amount: 4200, type: "in" },
  { date: "10/07/2024", label: "Frais de gestion annuels - ICI Gestion Privée", amount: -4280, type: "out" },
  { date: "01/07/2024", label: "Coupons obligataires - Tikehau Capital 4.2% 2028", amount: 2940, type: "in" },
  { date: "24/06/2024", label: "Souscription SCPI Épargne Pierre - Atland Voisin", amount: -25000, type: "out" },
  { date: "15/06/2024", label: "Versement programmé - Assurance Vie Cardif", amount: -5000, type: "out" },
  { date: "07/06/2024", label: "Dividendes - Air Liquide SA (50 actions)", amount: 1580, type: "in" },
  { date: "31/05/2024", label: "Intérêts Livret A - Banque Palatine", amount: 890, type: "in" },
  { date: "20/05/2024", label: "Arbitrage PEA - Achat Schneider Electric", amount: -12400, type: "out" },
  { date: "10/05/2024", label: "Loyer net perçu - SCI Terralia Lyon T2", amount: 4200, type: "in" },
  { date: "02/05/2024", label: "Cotisation prévoyance - Generali Patrimoine", amount: -1650, type: "out" },
  { date: "25/04/2024", label: "Plus-value réalisée - Vente Dassault Systèmes", amount: 8750, type: "in" },
];

interface Transaction {
  date: string;
  label: string;
  amount: number;
  type: string;
}

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const Dashboard = () => {
  const [dbTransactions, setDbTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState(INITIAL_BALANCE);

  useEffect(() => {
    const fetchTransactions = async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const mapped: Transaction[] = data.map((tx: any) => ({
          date: new Date(tx.date).toLocaleDateString("fr-FR"),
          label: tx.label || `Virement - ${tx.beneficiary}`,
          amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
          type: tx.type,
        }));
        setDbTransactions(mapped);

        // Compute balance: initial balance + sum of all DB transactions
        const totalDelta = data.reduce((sum: number, tx: any) => {
          const amt = Number(tx.amount);
          return sum + (tx.type === "out" ? -Math.abs(amt) : Math.abs(amt));
        }, 0);
        setBalance(INITIAL_BALANCE + totalDelta);
      }
    };

    fetchTransactions();

    // Subscribe to realtime changes
    const channel = supabase
      .channel("transactions-changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "transactions" }, (payload) => {
        const tx = payload.new as any;
        const mapped: Transaction = {
          date: new Date(tx.date).toLocaleDateString("fr-FR"),
          label: tx.label || `Virement - ${tx.beneficiary}`,
          amount: tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount)),
          type: tx.type,
        };
        setDbTransactions((prev) => [mapped, ...prev]);
        setBalance((prev) => prev + (tx.type === "out" ? -Math.abs(Number(tx.amount)) : Math.abs(Number(tx.amount))));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const allTransactions = [...dbTransactions, ...staticTransactions];
  const rendement = balance - INITIAL_BALANCE + 134200;
  const rendementPct = ((rendement / INITIAL_BALANCE) * 100).toFixed(2);

  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">Bienvenue sur votre espace</p>
        <h2 className="mt-1 text-3xl font-bold text-foreground">Moretti Kammer Thomas</h2>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Solde total</p>
            <Wallet className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold gold-text">{formatCurrency(balance)}</p>
          <p className={`mt-1 flex items-center gap-1 text-xs ${balance >= INITIAL_BALANCE ? "text-green-400" : "text-destructive"}`}>
            {balance >= INITIAL_BALANCE ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {rendementPct}% cette année
          </p>
        </div>
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Rendement annuel</p>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{rendement >= 0 ? "+" : ""}{formatCurrency(rendement)}</p>
          <p className={`mt-1 flex items-center gap-1 text-xs ${rendement >= 0 ? "text-green-400" : "text-destructive"}`}>
            {rendement >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {rendementPct}%
          </p>
        </div>
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Volatilité</p>
            <ArrowDownRight className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">4.2%</p>
          <p className="mt-1 text-xs text-muted-foreground">Risque modéré</p>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Performance du portefeuille</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={performanceData}>
              <defs>
                <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(210, 70%, 50%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(210, 70%, 50%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(220, 15%, 18%)" strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(220, 10%, 50%)", fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1e6).toFixed(1)}M`} />
              <Tooltip
                contentStyle={{ background: "hsl(220, 18%, 10%)", border: "1px solid hsl(220, 15%, 18%)", borderRadius: 8, color: "hsl(40, 20%, 92%)" }}
                formatter={(value: number) => [formatCurrency(value), "Valeur"]}
              />
              <Area type="monotone" dataKey="value" stroke="hsl(210, 70%, 50%)" strokeWidth={2} fill="url(#blueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Allocation */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Allocation des actifs</h3>
        <div className="space-y-3">
          {allocations.map((a) => (
            <div key={a.label} className="flex items-center gap-3">
              <span className="w-24 text-sm text-muted-foreground">{a.label}</span>
              <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
                <div className={`h-full rounded-full ${a.color} transition-all`} style={{ width: `${a.pct}%` }} />
              </div>
              <span className="w-10 text-right text-sm font-medium text-foreground">{a.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction History */}
      <div className="glass-card rounded-xl p-6">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Dernières transactions</h3>
        <div className="divide-y divide-border">
          {allTransactions.map((tx, i) => (
            <div key={i} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${tx.type === "in" ? "bg-green-500/10" : "bg-destructive/10"}`}>
                  {tx.type === "in" ? (
                    <ArrowDown className="h-4 w-4 text-green-500" />
                  ) : (
                    <ArrowUp className="h-4 w-4 text-destructive" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{tx.label}</p>
                  <p className="text-xs text-muted-foreground">{tx.date}</p>
                </div>
              </div>
              <span className={`text-sm font-semibold ${tx.type === "in" ? "text-green-500" : "text-destructive"}`}>
                {tx.type === "in" ? "+" : ""}{formatCurrency(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
