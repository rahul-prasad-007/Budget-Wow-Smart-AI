import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { authApi, setToken } from "../api/client";
import { useAuth } from "../context/AuthContext";
import AnimatedBackground from "../components/ui/AnimatedBackground";

const CALLBACK_LOCK_KEY = "google_callback_lock";
const PENDING_TOKEN_KEY = "google_callback_token_pending";

const readTokenFromHash = () => {
  const hash = window.location.hash.replace(/^#/, "");
  return new URLSearchParams(hash).get("token");
};

const GoogleCallback = () => {
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const completeGoogleLogin = async () => {
      const hashToken = readTokenFromHash();

      if (hashToken) {
        sessionStorage.setItem(PENDING_TOKEN_KEY, hashToken);
      }

      window.history.replaceState(null, "", window.location.pathname);

      const token =
        hashToken || sessionStorage.getItem(PENDING_TOKEN_KEY);

      if (!token) {
        const lockedToken = sessionStorage.getItem(CALLBACK_LOCK_KEY);
        if (lockedToken) {
          navigate("/dashboard", { replace: true });
          return;
        }
        navigate("/auth", { replace: true });
        return;
      }

      if (sessionStorage.getItem(CALLBACK_LOCK_KEY) === token) {
        sessionStorage.removeItem(PENDING_TOKEN_KEY);
        navigate("/dashboard", { replace: true });
        return;
      }

      sessionStorage.setItem(CALLBACK_LOCK_KEY, token);

      try {
        setToken(token);
        const { user } = await authApi.me();
        loginWithToken(token, user);
        sessionStorage.removeItem(PENDING_TOKEN_KEY);
        toast.success("Login successful!");
        navigate("/dashboard", { replace: true });
      } catch {
        setToken(null);
        sessionStorage.removeItem(CALLBACK_LOCK_KEY);
        sessionStorage.removeItem(PENDING_TOKEN_KEY);
        toast.error("Google sign-in failed. Please try again.");
        navigate("/auth", { replace: true });
      }
    };

    completeGoogleLogin();
  }, [loginWithToken, navigate]);

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      <AnimatedBackground variant="auth" />
      <div className="relative z-10 text-center glass-card rounded-2xl p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-expense mx-auto"></div>
        <p className="mt-4 text-gray-600">Signing you into BudgetWow Smart AI...</p>
      </div>
    </div>
  );
};

export default GoogleCallback;