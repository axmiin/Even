"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "../auth.module.css";
import Logo from "../components/Logo";

const RESERVED_SUBDOMAINS = [
  "www",
  "app",
  "admin",
  "login",
  "signup",
  "dashboard",
  "api",
  "static",
  "assets",
  "mail",
];

const CURRENCIES = ["MVR", "USD", "EUR", "GBP", "INR", "LKR"];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function SignupForm() {
  const router = useRouter();
  const supabase = createClient();

  const [restaurantName, setRestaurantName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanSubdomain = slugify(subdomain);
    if (cleanSubdomain.length < 3) {
      setError("Subdomain must be at least 3 characters (letters, numbers, hyphens).");
      return;
    }
    if (RESERVED_SUBDOMAINS.includes(cleanSubdomain)) {
      setError(`"${cleanSubdomain}" is reserved — please choose another subdomain.`);
      return;
    }

    setLoading(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: contactEmail,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    const user = signUpData.user;
    if (!user || !signUpData.session) {
      setError(
        "Account created, but no active session was returned. If your project requires email confirmation, confirm your email then log in — or ask the site owner to disable email confirmation for now."
      );
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("restaurants").insert({
      owner_id: user.id,
      subdomain: cleanSubdomain,
      name: restaurantName,
      currency,
      contact_name: contactName,
      contact_email: contactEmail,
      contact_phone: contactPhone || null,
    });

    if (insertError) {
      if (insertError.code === "23505") {
        setError("That subdomain is already taken — please choose another.");
      } else {
        setError(insertError.message);
      }
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className={styles.shell}>
      <div className={styles.logo}>
        <Logo />
      </div>
      <div className={styles.card}>
        <h1>Create your menu</h1>
        <p className={styles.sub}>
          Start your 30-day free trial. No card required.
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="restaurantName" className="label">
              Restaurant or café name
            </label>
            <input
              id="restaurantName"
              required
              className="input"
              placeholder="e.g. Huvan Café"
              value={restaurantName}
              onChange={(e) => setRestaurantName(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="subdomain" className="label">
              Menu address
            </label>
            <div className={styles.addr}>
              <input
                id="subdomain"
                required
                className="input"
                placeholder="huvan-cafe"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={subdomain}
                onChange={(e) => setSubdomain(e.target.value)}
              />
              <span className={styles.addrSuffix}>.yourapp.com</span>
            </div>
            <div className="hint">
              Customers will visit{" "}
              <strong>{slugify(subdomain) || "your-name"}.yourapp.com</strong>
            </div>
          </div>

          <div>
            <label htmlFor="currency" className="label">
              Currency
            </label>
            <select
              id="currency"
              className="input"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.divider} />

          <div>
            <label htmlFor="contactName" className="label">
              Your name
            </label>
            <input
              id="contactName"
              required
              autoComplete="name"
              className="input"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>

          <div className={styles.row}>
            <div>
              <label htmlFor="contactEmail" className="label">
                Email
              </label>
              <input
                id="contactEmail"
                type="email"
                required
                autoComplete="email"
                className="input"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="contactPhone" className="label">
                Phone <span className={styles.optional}>(optional)</span>
              </label>
              <input
                id="contactPhone"
                type="tel"
                autoComplete="tel"
                className="input"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <div className="hint">At least 6 characters.</div>
          </div>

          <button className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? "Creating account…" : "Start free trial"}
          </button>
        </form>
      </div>

      <div className={styles.altLink}>
        Already have an account? <a href="/login">Log in</a>
      </div>
    </div>
  );
}
