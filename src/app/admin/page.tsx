"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";

type AdminTab = "stats" | "users" | "drivers" | "plans" | "pricing" | "rides";

const users = [
  ["Jean Mukendi", "Chauffeur", "+243 810 100 201", "Approuvé"],
  ["Patrick Ilunga", "Ambassadeur", "+243 812 555 018", "Approuvé"],
  ["Louise Mbuyi", "Passager", "louise@example.com", "Actif"],
];

const drivers = [
  ["Jean Mukendi", "ABC 1234", "Mensuel", "En ligne"],
  ["Eric Kabongo", "DRC 9081", "Hebdomadaire", "Hors ligne"],
  ["Patrick Ilunga", "MAT 4412", "Journalier", "En validation"],
];

const rides = [
  ["#NZ-1042", "Matadi", "Jean Mukendi", "8 000 FC", "Terminée"],
  ["#NZ-1041", "Boma", "Eric Kabongo", "6 000 FC", "En cours"],
  ["#NZ-1040", "Matadi", "Jean Mukendi", "10 000 FC", "Annulée"],
];

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("stats");
  const [city, setCity] = useState("Matadi");
  const [period, setPeriod] = useState("Aujourd'hui");
  const [adminMessage, setAdminMessage] = useState("");

  const titles: Record<AdminTab, [string, string]> = {
    stats: ["Vue d’ensemble", "Statistiques"],
    users: ["Utilisateurs", "Gestion des comptes"],
    drivers: ["Chauffeurs", "Validation et disponibilité"],
    plans: ["Forfaits", "Abonnements chauffeur"],
    pricing: ["Tarifs", "Configuration de tarification"],
    rides: ["Courses", "Historique des courses"],
  };

  return (
    <DashboardShell
      title={titles[tab][0]}
      eyebrow={titles[tab][1]}
      webLayout
      activeKey={tab}
      onNavigate={(key) => setTab(key as AdminTab)}
      navigation={[
        { key: "stats", href: "/admin", label: "Statistiques" },
        { key: "users", href: "/admin", label: "Utilisateurs" },
        { key: "drivers", href: "/admin", label: "Chauffeurs" },
        { key: "plans", href: "/admin", label: "Forfaits" },
        { key: "pricing", href: "/admin", label: "Tarifs" },
        { key: "rides", href: "/admin", label: "Courses" },
      ]}
    >
      {adminMessage && <div className="action-toast" role="status">{adminMessage}</div>}
      {tab === "stats" && (
        <>
          <div className="admin-filter">
            {["Matadi", "Boma"].map((item) => (
              <button className={city === item ? "active" : ""} onClick={() => setCity(item)} key={item}>{item}</button>
            ))}
            {["Aujourd'hui", "7 jours", "30 jours"].map((item) => (
              <button className={period === item ? "active" : ""} onClick={() => setPeriod(item)} key={item}>{item}</button>
            ))}
          </div>
          <div className="status-grid admin-grid">
            {[
              ["Passagers", "1 284"],
              ["Chauffeurs", "386"],
              ["Ambassadeurs", "18"],
              ["En ligne", "74"],
              ["Courses aujourd'hui", "196"],
              ["Revenus forfaits", "4 850 000 FC"],
            ].map(([label, value]) => (
              <article className="metric-card" key={label}>
                <span>{label}</span><strong>{value}</strong><small>{city} · {period}</small>
              </article>
            ))}
          </div>
        </>
      )}

      {(tab === "users" || tab === "drivers") && (
        <div className="table-card">
          <div className="table-card-head">
            <h2>{tab === "users" ? "Liste des utilisateurs" : "Liste des chauffeurs"}</h2>
            <button onClick={() => setAdminMessage(tab === "users" ? "Formulaire utilisateur prêt." : "Formulaire chauffeur prêt.")}>{tab === "users" ? "Ajouter un utilisateur" : "Ajouter un chauffeur"}</button>
          </div>
          <div className="responsive-table">
            <div className="table-row table-heading">
              {(tab === "users"
                ? ["Nom", "Rôle", "Identifiant", "Statut"]
                : ["Chauffeur", "Plaque", "Forfait", "Statut"]
              ).map((heading) => <span key={heading}>{heading}</span>)}
            </div>
            {(tab === "users" ? users : drivers).map((row) => (
              <div className="table-row" key={row.join("-")}>
                {row.map((value) => <span key={value}>{value}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "plans" && (
        <div className="admin-plan-grid">
          {[
            ["Journalier", "1 jour", "3 000 FC", "42 actifs"],
            ["Hebdomadaire", "7 jours", "15 000 FC", "108 actifs"],
            ["Mensuel", "30 jours", "50 000 FC", "236 actifs"],
          ].map(([name, duration, price, total]) => (
            <article className="metric-card" key={name}>
              <span>{duration}</span><strong>{name}</strong><small>{price} · {total}</small>
              <button className="card-action" onClick={() => setAdminMessage(`Modification du forfait ${name}.`)}>Modifier</button>
            </article>
          ))}
        </div>
      )}

      {tab === "pricing" && (
        <div className="pricing-form">
          <label>Tarif de base<input defaultValue="1 500 FC" /></label>
          <label>Prix par kilomètre<input defaultValue="800 FC" /></label>
          <label>Prix minimum<input defaultValue="3 000 FC" /></label>
          <label>Majoration nocturne<input defaultValue="20 %" /></label>
          <button onClick={() => setAdminMessage("Tarifs enregistrés.")}>Enregistrer les tarifs</button>
        </div>
      )}

      {tab === "rides" && (
        <div className="table-card">
          <div className="table-card-head"><h2>Historique des courses</h2><button onClick={() => setAdminMessage("Export des courses préparé.")}>Exporter</button></div>
          <div className="responsive-table">
            <div className="table-row table-heading">
              {["Course", "Ville", "Chauffeur", "Montant", "Statut"].map((heading) => <span key={heading}>{heading}</span>)}
            </div>
            {rides.map((row) => (
              <div className="table-row" key={row[0]}>
                {row.map((value) => <span key={value}>{value}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
