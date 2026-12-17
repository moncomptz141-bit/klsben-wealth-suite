export interface LocalTransaction {
  id: string;
  date: string;
  label: string;
  beneficiary: string;
  amount: number;
  type: "in" | "out";
  iban?: string;
  createdAt: string;
}

const storageKey = (accountId: string) => `ici-transactions-${accountId}`;

export function getLocalTransactions(accountId: string): LocalTransaction[] {
  try {
    const raw = localStorage.getItem(storageKey(accountId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addLocalTransaction(
  accountId: string,
  tx: Omit<LocalTransaction, "id" | "createdAt">
): LocalTransaction {
  const existing = getLocalTransactions(accountId);
  const created: LocalTransaction = {
    ...tx,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(storageKey(accountId), JSON.stringify([created, ...existing]));
  window.dispatchEvent(new Event("ici-transactions-updated"));
  return created;
}

export function getLocalDelta(accountId: string): number {
  return getLocalTransactions(accountId).reduce((sum, tx) => {
    const abs = Math.abs(Number(tx.amount) || 0);
    return sum + (tx.type === "out" ? -abs : abs);
  }, 0);
}
