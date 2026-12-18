import { useState } from "react";
import { ArrowRight, LockKeyhole, Sparkles } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthError, signIn, signUp } from "../store/authSlice";

export default function AuthPage({ mode }) {
  const isSignUp = mode === "signup";
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, submitting, error } = useSelector((state) => state.auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    dispatch(clearAuthError());

    try {
      await dispatch(
        isSignUp
          ? signUp({ email, password })
          : signIn({ email, password }),
      ).unwrap();
      navigate("/", { replace: true });
    } catch {
      // The rejected action exposes the message through auth state.
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link className="auth-brand" to="/">
          <span className="brand-logo">F</span>
          <span>
            <strong>FinAI</strong>
            <small>Finance intelligence</small>
          </span>
        </Link>

        <div className="auth-heading">
          <span className="auth-icon"><LockKeyhole size={20} /></span>
          <span className="section-label">YOUR PERSONAL WORKSPACE</span>
          <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
          <p>
            {isSignUp
              ? "Sign up to securely manage your finances."
              : "Sign in to continue to your financial dashboard."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              maxLength={254}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isSignUp ? "At least 8 characters" : "Your password"}
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="primary-button auth-submit" disabled={submitting}>
            {submitting
              ? "Please wait..."
              : isSignUp
                ? "Create account"
                : "Sign in"}
            {!submitting && <ArrowRight size={17} />}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? "Already have an account?" : "New to FinAI?"}{" "}
          <Link to={isSignUp ? "/login" : "/signup"}>
            {isSignUp ? "Sign in" : "Create an account"}
          </Link>
        </p>
        <p className="auth-privacy">
          <Sparkles size={14} />
          Your financial data is private to your account.
        </p>
      </section>
    </main>
  );
}
