"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaGoogle } from "react-icons/fa";
import { GOOGLE_SIGN_IN_URL, login, register } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { useSession } from "@/lib/session";

interface AuthFormProps {
  mode: "login" | "register";
  defaultEmail?: string;
  initialError?: string;
}

const copy = {
  login: {
    heading: "Welcome back",
    submit: "Sign in",
    busy: "Signing in...",
    switchText: "New here?",
    switchLabel: "Create an account",
    switchHref: "/register",
  },
  register: {
    heading: "Create your account",
    submit: "Create account",
    busy: "Creating account...",
    switchText: "Already cooking with us?",
    switchLabel: "Sign in",
    switchHref: "/login",
  },
} as const;

export default function AuthForm({
  mode,
  defaultEmail = "",
  initialError,
}: AuthFormProps) {
  const router = useRouter();
  const { refresh } = useSession();
  const text = copy[mode];

  const [email, setEmail] = useState(defaultEmail);
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    initialError ?? null,
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Set when register hits a 409 — we point them at sign-in rather than signing them in.
  const [duplicateEmail, setDuplicateEmail] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setFieldErrors({});
    setDuplicateEmail(null);

    try {
      if (mode === "login") {
        await login({ email, password });
      } else {
        await register({ email, displayName, password });
      }
      await refresh();
      router.push("/search");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setDuplicateEmail(email);
      } else if (err instanceof ApiError) {
        setErrorMessage(err.message);
        setFieldErrors(err.errors ?? {});
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <h1 className="font-heading text-4xl">{text.heading}</h1>
      <p className="mt-2 mb-8 text-muted-foreground">
        {text.switchText}{" "}
        <Link
          href={text.switchHref}
          className="font-medium text-primary underline"
        >
          {text.switchLabel}
        </Link>
      </p>

      {duplicateEmail && (
        <div
          className="card mb-6 border-warn/50 bg-sel p-4 text-sm"
          role="alert"
        >
          You already have an account —{" "}
          <Link
            href={`/login?email=${encodeURIComponent(duplicateEmail)}`}
            className="font-medium text-primary underline"
          >
            sign in
          </Link>
          .
        </div>
      )}

      {errorMessage && (
        <div
          className="card mb-6 border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-5 sm:p-6">
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="createFormFields"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {fieldErrors.email && (
          <p className="mb-4 -mt-3 text-sm text-destructive">
            {fieldErrors.email}
          </p>
        )}

        {mode === "register" && (
          <>
            <label htmlFor="displayName" className="field-label">
              Display name
            </label>
            <input
              id="displayName"
              type="text"
              autoComplete="name"
              placeholder="What should we call you?"
              className="createFormFields"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
            {fieldErrors.displayName && (
              <p className="mb-4 -mt-3 text-sm text-destructive">
                {fieldErrors.displayName}
              </p>
            )}
          </>
        )}

        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder={mode === "register" ? "At least 8 characters" : ""}
          className="createFormFields"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={mode === "register" ? 8 : undefined}
          required
        />
        {fieldErrors.password && (
          <p className="mb-4 -mt-3 text-sm text-destructive">
            {fieldErrors.password}
          </p>
        )}

        <button
          type="submit"
          className="primaryButton w-full"
          disabled={submitting}
        >
          {submitting ? text.busy : text.submit}
        </button>

        <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-muted-foreground">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <a href={GOOGLE_SIGN_IN_URL} className="ghostButton w-full">
          <FaGoogle aria-hidden="true" />
          Continue with Google
        </a>
      </form>
    </div>
  );
}
