"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  CarFront,
  ChevronRight,
  CircleHelp,
  CircleUserRound,
  Clock3,
  Handshake,
  LogOut,
  Navigation,
  Settings,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

export default function AccountPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("Louise M.");
  const [identifier, setIdentifier] = useState("+243 810 000 000");
  const [initials, setInitials] = useState("LM");
  const [role, setRole] = useState("PASSENGER");
  const [roleRequests, setRoleRequests] = useState<Array<{
    requested_role: "DRIVER" | "AMBASSADOR";
    status: "PENDING" | "APPROVED" | "REJECTED";
  }>>([]);
  const [roleMessage, setRoleMessage] = useState("");
  const [accountPanel, setAccountPanel] = useState("");
  const [editName, setEditName] = useState("Louise M.");
  const [noticeEnabled, setNoticeEnabled] = useState(true);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    void client.auth.getUser().then(({ data }) => {
      const user = data.user;
      if (!user) {
        setIdentifier("Non connecté");
        return;
      }
      const name =
        typeof user.user_metadata.full_name === "string"
          ? user.user_metadata.full_name
          : "";
      setDisplayName(name || "Utilisateur Nzila");
      setEditName(name || "Utilisateur Nzila");
      setInitials(
        (name || "Utilisateur Nzila")
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((part: string) => part.charAt(0).toUpperCase())
          .join("") || "NZ",
      );
      setIdentifier(user.phone || user.email || "Compte Nzila");
      void client
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          if (data?.role) setRole(data.role);
        });
      void client
        .from("role_change_requests")
        .select("requested_role,status")
        .order("created_at", { ascending: false })
        .then(({ data }) => setRoleRequests(data || []));
    });
  }, []);

  const requestRole = async (requestedRole: "DRIVER" | "AMBASSADOR") => {
    if (!supabase) {
      setRoleMessage("Supabase n’est pas encore configuré.");
      return;
    }
    const { error } = await supabase.rpc("submit_role_change_request", {
      p_role: requestedRole,
    });
    if (error) {
      setRoleMessage(error.message);
      return;
    }
    setRoleRequests((current) => [
      { requested_role: requestedRole, status: "PENDING" },
      ...current,
    ]);
    setRoleMessage(
      requestedRole === "DRIVER"
        ? "Votre demande pour devenir chauffeur a été envoyée."
        : "Votre demande pour devenir ambassadeur a été envoyée.",
    );
  };

  const logout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <main className="passenger-page">
      <header className="passenger-header">
        <div>
          <span>Mon espace</span>
          <h1>Compte</h1>
        </div>
      </header>

      <section className="account-content">
        <div className="account-profile">
          <div className="account-avatar">{initials}</div>
          <div>
            <strong>{displayName}</strong>
            <span>{identifier}</span>
          </div>
          <button aria-label="Modifier le profil" onClick={() => setAccountPanel("Informations personnelles")}>Modifier</button>
        </div>

        <article className="account-verification">
          <ShieldCheck size={21} />
          <div>
            <strong>Compte vérifié</strong>
            <span>{role === "PASSENGER" ? "Compte passager" : `Rôle ${role.toLowerCase()}`}</span>
          </div>
        </article>

        {role === "PASSENGER" && (
          <section className="role-request-section" aria-label="Demandes de rôle">
            <h2>Développez votre activité</h2>
            {(["DRIVER", "AMBASSADOR"] as const).map((requestedRole) => {
              const pending = roleRequests.some(
                (request) =>
                  request.requested_role === requestedRole &&
                  request.status === "PENDING",
              );
              return (
                <article className="role-request-card" key={requestedRole}>
                  <span className="role-request-icon">
                    {requestedRole === "DRIVER" ? <CarFront size={20} /> : <Handshake size={20} />}
                  </span>
                  <div>
                    <strong>
                      {requestedRole === "DRIVER" ? "Devenir chauffeur" : "Devenir ambassadeur"}
                    </strong>
                    <span>
                      {requestedRole === "DRIVER"
                        ? "Recevez des courses sur Nzila"
                        : "Recrutez des chauffeurs et gagnez des commissions"}
                    </span>
                  </div>
                  <button
                    disabled={pending}
                    onClick={() => requestRole(requestedRole)}
                  >
                    {pending ? "En attente" : "Demander"}
                  </button>
                </article>
              );
            })}
            {roleMessage && (
              <div className="role-request-message" role="status">{roleMessage}</div>
            )}
          </section>
        )}

        <div className="account-menu">
          <button onClick={() => setAccountPanel("Informations personnelles")}>
            <span className="account-menu-icon"><CircleUserRound size={19} /></span>
            Informations personnelles
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setAccountPanel("Numéro et email")}>
            <span className="account-menu-icon"><Smartphone size={19} /></span>
            Numéro et email
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setAccountPanel("Notifications")}>
            <span className="account-menu-icon"><Bell size={19} /></span>
            Notifications
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setAccountPanel("Préférences")}>
            <span className="account-menu-icon"><Settings size={19} /></span>
            Préférences
            <ChevronRight size={18} />
          </button>
          <button onClick={() => setAccountPanel("Aide et assistance")}>
            <span className="account-menu-icon"><CircleHelp size={19} /></span>
            Aide et assistance
            <ChevronRight size={18} />
          </button>
          <button className="logout-button" onClick={logout}>
            <span className="account-menu-icon"><LogOut size={19} /></span>
            Se déconnecter
            <ChevronRight size={18} />
          </button>
        </div>

        {accountPanel && (
          <div className="account-panel" role="dialog" aria-modal="true" aria-label={accountPanel}>
            <div className="account-panel-head">
              <h2>{accountPanel}</h2>
              <button onClick={() => setAccountPanel("")} aria-label="Fermer">×</button>
            </div>
            {accountPanel === "Informations personnelles" && (
              <div className="account-panel-form">
                <label>Nom complet<input value={editName} onChange={(event) => setEditName(event.target.value)} /></label>
                <button onClick={() => { setDisplayName(editName); setAccountPanel(""); }}>Enregistrer</button>
              </div>
            )}
            {accountPanel === "Numéro et email" && (
              <div className="account-panel-form">
                <label>Numéro de téléphone<input defaultValue={identifier.includes("@") ? "" : identifier} /></label>
                <label>Email<input defaultValue={identifier.includes("@") ? identifier : ""} /></label>
                <button onClick={() => setAccountPanel("")}>Mettre à jour</button>
              </div>
            )}
            {accountPanel === "Notifications" && (
              <button className="setting-toggle" onClick={() => setNoticeEnabled((value) => !value)}>
                Notifications push <strong>{noticeEnabled ? "Activées" : "Désactivées"}</strong>
              </button>
            )}
            {accountPanel === "Préférences" && (
              <div className="account-panel-form">
                <label>Langue<select defaultValue="fr"><option value="fr">Français</option><option value="ln">Lingala</option></select></label>
                <button onClick={() => setAccountPanel("")}>Enregistrer</button>
              </div>
            )}
            {accountPanel === "Aide et assistance" && (
              <div className="account-panel-form">
                <p>Besoin d’aide ? Contactez le support Nzila.</p>
                <a href="tel:+243000000000" className="support-action">Appeler le support</a>
              </div>
            )}
          </div>
        )}
      </section>

      <nav className="bottom-nav passenger-bottom-nav" aria-label="Navigation principale">
        <Link href="/" aria-label="Accueil">
          <Navigation size={21} />
          <span>Accueil</span>
        </Link>
        <Link href="/courses" aria-label="Mes courses">
          <Clock3 size={21} />
          <span>Courses</span>
        </Link>
        <Link className="active" href="/account" aria-label="Mon compte">
          <CircleUserRound size={21} fill="currentColor" />
          <span>Compte</span>
        </Link>
      </nav>
    </main>
  );
}
