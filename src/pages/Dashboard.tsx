import { TrendingUp, ArrowUpRight, ArrowDownRight, Wallet, ArrowUp, ArrowDown } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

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

const transactions = [
  { date: "02/08/2023", label: "Virement - Groupe Renault SA", amount: -45000, type: "out" },
  { date: "28/07/2023", label: "Dividendes - TotalEnergies SE", amount: 12350, type: "in" },
  { date: "21/07/2023", label: "Achat titres - LVMH Moët Hennessy", amount: -78500, type: "out" },
  { date: "15/07/2023", label: "Loyer perçu - SCI Bellecour Immo", amount: 4200, type: "in" },
  { date: "08/07/2023", label: "Virement - Cabinet Durand & Associés", amount: -15800, type: "out" },
  { date: "02/07/2023", label: "Coupons obligataires - BNP Paribas", amount: 8900, type: "in" },
  { date: "25/06/2023", label: "Frais de gestion - ICI Gestion Privée", amount: -3200, type: "out" },
  { date: "18/06/2023", label: "Vente titres - Schneider Electric SE", amount: 62400, type: "in" },
  { date: "10/06/2023", label: "Souscription SCPI - Amundi Immobilier", amount: -50000, type: "out" },
  { date: "01/06/2023", label: "Intérêts - Compte à terme Société Générale", amount: 5670, type: "in" },
  { date: "22/05/2023", label: "Virement reçu - Holding Mercier SAS", amount: 120000, type: "in" },
  { date: "15/05/2023", label: "Achat obligations - État Français OAT", amount: -95000, type: "out" },
];

const formatCurrency = (v: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(v);

const Dashboard = () => {
  return (
    <div className="animate-fade-in space-y-8">
      <div>
        <p className="text-sm text-muted-foreground">Bienvenue sur votre espace</p>
        <h2 className="mt-1 text-3xl font-bold text-foreground">Tableau de bord</h2>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Solde total</p>
            <Wallet className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold gold-text">1 713 800 €</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-green-400">
            <ArrowUpRight className="h-3 w-3" /> +8.47% cette année
          </p>
        </div>
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Rendement annuel</p>
            <TrendingUp className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">+134 200 €</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-green-400">
            <ArrowUpRight className="h-3 w-3" /> +8.47%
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
          {transactions.map((tx, i) => (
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
