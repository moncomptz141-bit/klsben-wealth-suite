// Redirect legacy /auth route to unified /login
import { Navigate } from "react-router-dom";
const AuthLogin = () => <Navigate to="/login" replace />;
export default AuthLogin;
