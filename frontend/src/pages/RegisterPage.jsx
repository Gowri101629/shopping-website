import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { registerAccount } from "../features/auth/authSlice";

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const redirectTo = searchParams.get("redirect") || "/";

  return (
    <main className="page-shell auth-shell">
      <section className="auth-card">
        <div>
          <span className="section-label">amazon</span>
          <h1>Create account</h1>
          {redirectTo === "/checkout" ? (
            <p className="detail-meta">Create your account to continue with checkout and payment.</p>
          ) : null}
        </div>

        <form
          className="auth-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");

            if (form.password !== form.confirmPassword) {
              setError("Passwords do not match.");
              return;
            }

            try {
              await dispatch(registerAccount(form)).unwrap();
              navigate(redirectTo);
            } catch (message) {
              setError(message);
            }
          }}
        >
          <label>
            <span className="meta-label">Full name</span>
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Enter your full name"
            />
          </label>
          <label>
            <span className="meta-label">Email id</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
              placeholder="Enter your email"
            />
          </label>
          <label>
            <span className="meta-label">Phone number</span>
            <input
              value={form.phone}
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
              placeholder="Enter your phone number"
            />
          </label>
          <label>
            <span className="meta-label">Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Set a password"
            />
          </label>
          <label>
            <span className="meta-label">Confirm password</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(event) =>
                setForm((current) => ({ ...current, confirmPassword: event.target.value }))
              }
              placeholder="Re-enter password"
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="buy-button" type="submit">
            Create account
          </button>
        </form>

        <p className="detail-meta">
          Already have an account?{" "}
          <Link className="subtle-link" to={`/signin?redirect=${encodeURIComponent(redirectTo)}`}>
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
