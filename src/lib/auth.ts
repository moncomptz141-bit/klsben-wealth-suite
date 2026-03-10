export const login = () => sessionStorage.setItem("ici-auth", "true");
export const logout = () => sessionStorage.removeItem("ici-auth");
export const isAuthenticated = () => sessionStorage.getItem("ici-auth") === "true";
