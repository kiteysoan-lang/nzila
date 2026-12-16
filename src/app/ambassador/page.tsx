"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";

type AmbassadorTab = "dashboard" | "drivers" | "commissions";

const driverRows = [
  ["Jean Mukendi", "Mensuel", "15 000 FC", "Actif"],
  ["Patrick Ilunga", "Hebdo.", "7 000 FC", "Actif"],
  ["Eric Kabongo", "Expiré", "0 FC", "Inactif"],
];

const commissionRows = [
  ["#CP-1042", "Jean Mukendi", "10 %", "15 000 FC", "Disponible"],
  ["#CP-1038", "Patrick Ilunga", "10 %", "7 000 FC", "Disponible"],
  ["#CP-1024", "Eric Kabongo", "10 %", "5 000 FC", "Payée"],
];

export default function AmbassadorPage() {
  const [tab, setTab] = useState<AmbassadorTab>("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [ambassadorMessage, setAmbassadorMessage] = useState("");

  const titles: Record<AmbassadorTab, [string, string]> = {
    dashboard: ["Bonjour Patrick", "Espace ambassadeur"],
    drivers: ["Mes chauffeurs", "Gestion du réseau"],
    commissions: ["Mes commissions", "Historique des revenus"],
  };

  return (
    <DashboardShell
      title={titles[tab][0]}
      eyebrow={titles[tab][1]}
      activeKey={tab}
      onNavigate={(key) => setTab(key as AmbassadorTab)}
      navigation={[
        { key: "dashboard", href: "/ambassador", label: "Tableau de bord" },
        { key: "drivers", href: "/ambassador", label: "Mes chauffeurs" },
        { key: "commissions", href: "/ambassador", label: "Commissions" },
      ]}
    >
      {ambassadorMessage && <div className="action-toast" role="status">{ambassadorMessage}</div>}
      {tab === "dashboard" && (
        <>
          <div className="status-grid">
            <article className="metric-card"><span>Mes chauffeurs</span><strong>42</strong><small>31 actifs</small></article>
            <article className="metric-card"><span>Forfaits actifs</span><strong>27</strong><small>64% du réseau</small></article>
            <article className="metric-card"><span>Solde disponible</span><strong>125 000 FC</strong><small>Total 380 000 FC</small></article>
          </div>
          <div className="table-card">
            <div className="table-card-head">
              <h2>Derniers chauffeurs</h2>
              <button onClick={() => setTab("drivers")}>Voir tous</button>
            </div>
            <div className="responsive-table">
              {driverRows.map((row) => (
                <div className="table-row" key={row[0]}>
                  {row.map((value, index) => <span key={value} className={index === 3 ? `status-${value.toLowerCase()}` : ""}>{value}</span>)}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === "drivers" && (
        <>
          {showForm && (
            <div className="ambassador-form">
              <label>Nom complet<input placeholder="Nom du chauffeur" /></label>
              <label>Téléphone<input placeholder="+243..." /></label>
              <button onClick={() => { setAmbassadorMessage("Invitation envoyée au chauffeur."); setShowForm(false); }}>Envoyer l&apos;invitation</button>
              <button className="secondary-action" onClick={() => setShowForm(false)}>Annuler</button>
            </div>
          )}
          <div className="table-card">
            <div className="table-card-head">
              <h2>Mes chauffeurs · 42</h2>
              <button onClick={() => setShowForm(true)}>Ajouter un chauffeur</button>
            </div>
            <div className="responsive-table">
              {driverRows.map((row) => (
                <div className="table-row" key={row[0]}>
                  {row.map((value, index) => <span key={value} className={index === 3 ? `status-${value.toLowerCase()}` : ""}>{value}</span>)}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {tab === "commissions" && (
        <div className="table-card">
          <div className="table-card-head">
            <h2>Commissions · 380 000 FC</h2>
            <button onClick={() => setAmbassadorMessage("Demande de paiement envoyée.")}>Demander un paiement</button>
          </div>
          <div className="responsive-table">
            {commissionRows.map((row) => (
              <div className="table-row" key={row[0]}>
                {row.map((value, index) => <span key={value} className={index === 4 ? `status-${value.toLowerCase()}` : ""}>{value}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
