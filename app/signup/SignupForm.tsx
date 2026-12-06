"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "../auth.module.css";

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
    <div className={styles.wrap}>
      <h1>Create your account</h1>
      <p className={styles.sub}>Start your 30-day free trial — no card required.</p>

      {error && <div className={styles.error}>{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className={styles.field}>
          <label htmlFor="restaurantName">Restaurant / café name</label>
          <input
            id="restaurantName"
            required
            value={restaurantName}
            onChange={(e) => setRestaurantName(e.target.value)}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="subdomain">Your menu address</label>
          <input
            id="subdomain"
            required
            placeholder="e.g. huvan-cafe"
            value={subdomain}
            onChange={(e) => setSubdomain(e.target.value)}
          />
          <div className={styles.hint}>
            {slugify(subdomain) || "your-name"}.yourapp.com
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="currency">Currency</label>
          <select
            id="currency"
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

        <div className={styles.field}>
          <label htmlFor="contactName">Your name</label>
          <input
            id="contactName"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="contactEmail">Email</label>
            <input
              id="contactEmail"
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="contactPhone">Phone</label>
            <input
              id="contactPhone"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className={styles.submit} disabled={loading}>
          {loading ? "Creating account…" : "Start free trial"}
        </button>
      </form>

      <div className={styles.altLink}>
        Already have an account? <a href="/login">Log in</a>
      </div>
    </div>
  );
}
