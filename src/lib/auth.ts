export interface LocalAccount {
  id: string;
  fullName: string;
  shortName: string;
  initials: string;
  birthDate?: string;
  email?: string;
  password?: string;
  clientId: string;
  pin: string;
  initialBalance: number;
}

export const HARDCODED_ACCOUNTS: LocalAccount[] = [
  {
    id: "sarah",
    fullName: "Sarah Rousseaux",
    shortName: "Mme S. Rousseaux",
    initials: "SR",
    birthDate: "05/05/1987",
    email: "sarah.rousseaux@lcl.fr",
    password: "Sarah1987!",
    clientId: "19870505",
    pin: "0505",
    initialBalance: 680_115,
  },
  {
    id: "thomas",
    fullName: "Moretti Kammer Thomas",
    shortName: "M. Moretti Kammer",
    initials: "MK",
    clientId: "8451617771",
    pin: "2024",
    initialBalance: 1_713_800,
  },
];

const AUTH_KEY = "ici-auth";
const ACCOUNT_KEY = "ici-account";

export const login = (accountId = "thomas") => {
  sessionStorage.setItem(AUTH_KEY, "true");
  sessionStorage.setItem(ACCOUNT_KEY, accountId);
};

export const logout = () => {
  sessionStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(ACCOUNT_KEY);
};

export const isAuthenticated = () => sessionStorage.getItem(AUTH_KEY) === "true";

export const getCurrentAccount = (): LocalAccount => {
  const id = sessionStorage.getItem(ACCOUNT_KEY);
  return HARDCODED_ACCOUNTS.find((a) => a.id === id) ?? HARDCODED_ACCOUNTS[1];
};

export const authenticateLocalEmail = (email: string, password: string): LocalAccount | null => {
  const normalized = email.trim().toLowerCase();
  return (
    HARDCODED_ACCOUNTS.find(
      (a) => a.email && a.email.toLowerCase() === normalized && a.password === password
    ) ?? null
  );
};

export const findLocalByClientId = (clientId: string): LocalAccount | null => {
  const normalized = clientId.trim();
  return HARDCODED_ACCOUNTS.find((a) => a.clientId === normalized) ?? null;
};
