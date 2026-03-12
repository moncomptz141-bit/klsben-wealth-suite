import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import AuthLogin from "./pages/AuthLogin";
import AuthSignup from "./pages/AuthSignup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Transfers from "./pages/Transfers";
import Documents from "./pages/Documents";
import Verify from "./pages/Verify";
import Assistance from "./pages/Assistance";
import AppLayout from "./components/AppLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* ── Public ── */}
          <Route path="/"                element={<Landing />}        />
          <Route path="/login"           element={<Login />}          />
          <Route path="/auth"            element={<AuthLogin />}      />
          <Route path="/signup"          element={<AuthSignup />}     />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />}  />
          <Route path="/verify"          element={<Verify />}         />

          {/* ── Authenticated ── */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard"  element={<Dashboard />}  />
            <Route path="/transfers"  element={<Transfers />}  />
            <Route path="/documents"  element={<Documents />}  />
            <Route path="/assistance" element={<Assistance />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
