"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { appConfig } from "@/config/app";
import { supabase } from "@/lib/supabase/client";

type AuthMode = "phone" | "email";
type EntryRole = "PASSENGER" | "DRIVER" | "AMBASSADOR";
type ProfileRole = EntryRole | "ADMIN" | "SUPER_ADMIN";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [emailAction, setEmailAction] = useState<"signin" | "signup">("signin");
  const [entryRole, setEntryRole] = useState<EntryRole>("PASSENGER");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const normalizedPhone = phone.startsWith("+") ? phone : `+243${phone.replace(/\D/g, "")}`;

  const redirectByRole = async () => {
    if (!supabase) {
      router.push("/account");
      return;
    }
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .limit(1)
      .single();
    const role = data?.role as ProfileRole | undefined;
    if (role === "DRIVER") {
      router.push("/driver");
    } else if (role === "AMBASSADOR") {
      router.push("/ambassador");
    } else if (role === "ADMIN" || role === "SUPER_ADMIN") {
      router.push("/admin");
    } else {
      router.push(entryRole === "PASSENGER" ? "/" : "/account");
    }
  };

  const sendCode = async () => {
    setLoading(true);
    setMessage("");
    if (!supabase) {
      setMessage("Supabase n’est pas encore configuré. Ajoutez vos variables dans .env.local.");
      setLoading(false);
      return;
    }

    const result = mode === "phone"
      ? await supabase.auth.signInWithOtp({ phone: normalizedPhone })
      : await supabase.auth.signInWithOtp({ email });

    if (result.error) {
      setMessage(result.error.message);
    } else {
      setOtpSent(true);
      setMessage(mode === "phone"
        ? "Un code a été envoyé sur votre téléphone."
        : "Un lien ou un code a été envoyé à votre adresse email.");
    }
    setLoading(false);
  };

  const verifyCode = async () => {
    if (!supabase) return;
    setLoading(true);
    setMessage("");
    const result = mode === "phone"
      ? await supabase.auth.verifyOtp({
          phone: normalizedPhone,
          token: otp,
          type: "sms",
        })
      : await supabase.auth.verifyOtp({
          email,
          token: otp,
          type: "email",
        });

    if (result.error) {
      setMessage(result.error.message);
    } else {
      if (entryRole !== "PASSENGER") {
        await supabase.rpc("submit_role_change_request", {
          p_role: entryRole,
        });
      }
      await redirectByRole();
    }
    setLoading(false);
  };

  const signInWithPassword = async () => {
    if (!supabase) {
      setMessage("Supabase n’est pas encore configuré.");
      return;
    }
    setLoading(true);
    const result = await supabase.auth.signInWithPassword({ email, password });
    if (result.error) {
      setMessage(result.error.message);
    } else {
      await redirectByRole();
    }
    setLoading(false);
  };

  const signUpWithPassword = async () => {
    if (!supabase) {
      setMessage("Supabase n’est pas encore configuré.");
      return;
    }
    if (!fullName.trim()) {
      setMessage("Indiquez votre nom complet.");
      return;
    }
    setLoading(true);
    setMessage("");
    const result = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          desired_role: entryRole,
        },
      },
    });
    if (result.error) {
      setMessage(result.error.message);
    } else if (result.data.session) {
      await redirectByRole();
    } else {
      setMessage("Votre compte passager a été créé. Confirmez votre email pour vous connecter.");
    }
    setLoading(false);
  };

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Image src={appConfig.logo} alt="Nzila" width={84} height={84} priority />
        <p>Bienvenue sur</p>
        <h1>{appConfig.name}</h1>
        <span className="auth-slogan">{appConfig.slogan}</span>

        <div className="role-choice" role="radiogroup" aria-label="Choisir une interface">
          {([
            ["PASSENGER", "Passager"],
            ["DRIVER", "Chauffeur"],
            ["AMBASSADOR", "Ambassadeur"],
          ] as const).map(([role, label]) => (
            <button
              type="button"
              role="radio"
              aria-checked={entryRole === role}
              className={entryRole === role ? "active" : ""}
              key={role}
              onClick={() => setEntryRole(role)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Mode de connexion">
          <button
            type="button"
            className={mode === "phone" ? "active" : ""}
            onClick={() => {
              setMode("phone");
              setOtpSent(false);
              setMessage("");
            }}
          >
            Téléphone
          </button>
          <button
            type="button"
            className={mode === "email" ? "active" : ""}
            onClick={() => {
              setMode("email");
              setOtpSent(false);
              setMessage("");
            }}
          >
            Email
          </button>
        </div>

        {otpSent ? (
          <>
            <label htmlFor="otp">Code de vérification</label>
            <div className="single-field">
              <input
                id="otp"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 8))}
                placeholder="000000"
                inputMode="numeric"
                autoComplete="one-time-code"
              />
            </div>
            <button className="auth-button" disabled={otp.length < 4 || loading} onClick={verifyCode}>
              {loading ? "Vérification..." : "Vérifier"}
            </button>
            <button className="auth-secondary" onClick={() => setOtpSent(false)}>Changer l&apos;identifiant</button>
          </>
        ) : mode === "phone" ? (
          <>
            <label htmlFor="phone">Numéro de téléphone</label>
            <div className="phone-field">
              <span>+243</span>
              <input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value.replace(/\D/g, "").slice(0, 9))}
                placeholder="810 000 000"
                inputMode="tel"
                autoComplete="tel"
              />
            </div>
            <button className="auth-button" disabled={phone.length < 9 || loading} onClick={sendCode}>
              {loading ? "Envoi..." : "Recevoir un code"}
            </button>
          </>
        ) : (
          <>
            <div className="auth-action-tabs" role="tablist" aria-label="Action email">
              <button
                type="button"
                className={emailAction === "signin" ? "active" : ""}
                onClick={() => setEmailAction("signin")}
              >
                Se connecter
              </button>
              <button
                type="button"
                className={emailAction === "signup" ? "active" : ""}
                onClick={() => setEmailAction("signup")}
              >
                Créer un compte
              </button>
            </div>
            {emailAction === "signup" && (
              <>
                <label htmlFor="fullName">Nom complet</label>
                <div className="single-field">
                  <input
                    id="fullName"
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Votre nom"
                    autoComplete="name"
                  />
                </div>
              </>
            )}
            <label htmlFor="email">Adresse email</label>
            <div className="single-field">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nom@exemple.com"
                autoComplete="email"
              />
            </div>
            <label htmlFor="password">Mot de passe</label>
            <div className="single-field">
              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Votre mot de passe"
                autoComplete="current-password"
              />
            </div>
            <button
              className="auth-button"
              disabled={
                !email.includes("@") ||
                password.length < 6 ||
                loading ||
                (emailAction === "signup" && !fullName.trim())
              }
              onClick={emailAction === "signup" ? signUpWithPassword : signInWithPassword}
            >
              {loading
                ? "Veuillez patienter..."
                : emailAction === "signup"
                  ? "Créer mon compte passager"
                  : "Se connecter"}
            </button>
            <button
              className="auth-secondary"
              disabled={!email.includes("@") || loading}
              onClick={sendCode}
            >
              Recevoir un code par email
            </button>
          </>
        )}

        {message && <div className="auth-message" role="status">{message}</div>}
        <small>En continuant, vous acceptez les conditions d&apos;utilisation.</small>
      </section>
    </main>
  );
}
