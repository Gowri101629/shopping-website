import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { signInAccount } from "../features/auth/authSlice";

export default function SignInPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    identifier: "",
    password: "",
  });
  const [error, setError] = useState("");
  const redirectTo = searchParams.get("redirect") || "/";

  return (
    <main className="page-shell auth-shell">
      <section className="auth-card">
        <div>
          <span className="section-label">amazon</span>
          <h1>Sign in</h1>
          {redirectTo === "/checkout" ? (
            <p className="detail-meta">Sign in to continue to payment and complete your purchase.</p>
          ) : null}
        </div>

        <form
          className="auth-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");

            try {
              await dispatch(signInAccount(form)).unwrap();
              navigate(redirectTo);
            } catch (message) {
              setError(message);
            }
          }}
        >
          <label>
            <span className="meta-label">User id or email</span>
            <input
              value={form.identifier}
              onChange={(event) => setForm((current) => ({ ...current, identifier: event.target.value }))}
              placeholder="Enter your user id or email"
            />
          </label>
          <label>
            <span className="meta-label">Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
              placeholder="Enter password"
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button className="buy-button" type="submit">
            Sign in
          </button>
        </form>

        <p className="detail-meta">
          New to amazon?{" "}
          <Link className="subtle-link" to={`/register?redirect=${encodeURIComponent(redirectTo)}`}>
            Create your account
          </Link>
        </p>
      </section>
    </main>
  );
}
