"use client";

import { useState } from "react";
import { BatteryCharging, Navigation, Wifi, WifiOff } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";

type DriverTab = "dashboard" | "rides" | "plan";

const rideHistory = [
  ["#NZ-1042", "MGT → Marché central", "8 000 FC", "Terminée"],
  ["#NZ-1038", "Port → Boma", "12 000 FC", "Terminée"],
  ["#NZ-1031", "Matadi → Soyo", "22 000 FC", "Annulée"],
];

export default function DriverPage() {
  const [tab, setTab] = useState<DriverTab>("dashboard");
  const [online, setOnline] = useState(false);
  const [rideRequest, setRideRequest] = useState(true);
  const [driverMessage, setDriverMessage] = useState("");

  const titles: Record<DriverTab, [string, string]> = {
    dashboard: ["Bonjour Jean", "Espace chauffeur"],
    rides: ["Mes courses", "Historique et courses actives"],
    plan: ["Mon forfait", "Abonnement chauffeur"],
  };

  return (
    <DashboardShell
      title={titles[tab][0]}
      eyebrow={titles[tab][1]}
      activeKey={tab}
      onNavigate={(key) => setTab(key as DriverTab)}
      navigation={[
        { key: "dashboard", href: "/driver", label: "Tableau de bord" },
        { key: "rides", href: "/driver", label: "Mes courses" },
        { key: "plan", href: "/driver", label: "Forfait" },
      ]}
    >
      {driverMessage && <div className="action-toast" role="status">{driverMessage}</div>}
      {tab === "dashboard" && (
        <>
          <div className="status-grid">
            <article className="metric-card"><span>Forfait</span><strong className="success-text">ACTIF</strong><small>Expire dans 12 jours</small></article>
            <article className="metric-card"><span>Aujourd&apos;hui</span><strong>7 courses</strong><small>3 500 FC gagnés</small></article>
            <article className="metric-card"><span>Note moyenne</span><strong>4.8 / 5</strong><small>48 évaluations</small></article>
          </div>

          <button className={`online-toggle ${online ? "online" : ""}`} onClick={() => setOnline((value) => !value)}>
            {online ? <Wifi size={22} /> : <WifiOff size={22} />}
            {online ? "EN LIGNE" : "PASSER EN LIGNE"}
          </button>

          {online && rideRequest ? (
            <article className="ride-request">
              <div className="ride-request-head">
                <span><Navigation size={15} /> Nouvelle course</span>
                <small>1 km du passager</small>
              </div>
              <div className="ride-route">
                <div><i /> <span>MGT, Matadi</span></div>
                <div><b /> <span>Marché central</span></div>
              </div>
              <div className="ride-request-footer">
                <strong>8 000 FC</strong>
                <button onClick={() => setRideRequest(false)}>Refuser</button>
                <button className="accept-button" onClick={() => setRideRequest(false)}>Accepter</button>
              </div>
            </article>
          ) : (
            <article className="empty-card">
              <BatteryCharging size={28} />
              <div>
                <strong>{online ? "Aucune demande active" : "Vous êtes hors ligne"}</strong>
                <span>{online ? "Les nouvelles demandes apparaîtront ici." : "Activez votre disponibilité pour recevoir des courses."}</span>
              </div>
            </article>
          )}
        </>
      )}

      {tab === "rides" && (
        <div className="table-card">
          <div className="table-card-head"><h2>Historique</h2><button onClick={() => setDriverMessage("Filtre des courses ouvert.")}>Filtrer</button></div>
          <div className="responsive-table">
            {rideHistory.map((row) => (
              <div className="table-row" key={row[0]}>
                {row.map((value, index) => <span key={value} className={index === 3 ? `status-${value.toLowerCase()}` : ""}>{value}</span>)}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "plan" && (
        <div className="plan-content">
          <article className="metric-card plan-active-card">
            <span>Forfait actuel</span>
            <strong>Mensuel</strong>
            <small>Actif jusqu&apos;au 28 décembre 2026</small>
          </article>
          <div className="admin-plan-grid">
            {[
              ["Journalier", "1 jour", "3 000 FC"],
              ["Hebdomadaire", "7 jours", "15 000 FC"],
              ["Mensuel", "30 jours", "50 000 FC"],
            ].map(([name, duration, price]) => (
              <article className="metric-card" key={name}>
                <span>{duration}</span><strong>{name}</strong><small>{price}</small>
                <button className="card-action" onClick={() => setDriverMessage(`Paiement du forfait ${name} prêt.`)}>Acheter</button>
              </article>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
