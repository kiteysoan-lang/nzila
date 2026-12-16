"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CircleUserRound, Clock3, Navigation } from "lucide-react";

const rides = [
  {
    id: "NZ-1042",
    date: "Aujourd'hui, 14:32",
    from: "MGT",
    to: "Marché central",
    price: "8 000 FC",
    status: "Terminée",
  },
  {
    id: "NZ-1038",
    date: "Hier, 18:05",
    from: "Avenue du Port",
    to: "Boma",
    price: "12 000 FC",
    status: "Terminée",
  },
  {
    id: "NZ-1031",
    date: "12 décembre, 09:20",
    from: "Matadi",
    to: "Soyo",
    price: "22 000 FC",
    status: "Annulée",
  },
];

export default function CoursesPage() {
  const [filter, setFilter] = useState("Toutes");
  const filteredRides = useMemo(
    () => filter === "Toutes" ? rides : rides.filter((ride) => ride.status === filter),
    [filter],
  );

  return (
    <main className="passenger-page">
      <header className="passenger-header">
        <div>
          <span>Historique</span>
          <h1>Mes courses</h1>
        </div>
      </header>

      <div className="rides-filter" role="tablist" aria-label="Filtrer les courses">
        {["Toutes", "Terminée", "Annulée"].map((item) => (
          <button
            type="button"
            role="tab"
            aria-selected={filter === item}
            className={filter === item ? "active" : ""}
            onClick={() => setFilter(item)}
            key={item}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="rides-list" aria-label="Historique des courses">
        {filteredRides.map((ride) => (
          <article className="ride-history-card" key={ride.id}>
            <div className="ride-history-top">
              <div>
                <strong>{ride.id}</strong>
                <span>{ride.date}</span>
              </div>
              <span className={`ride-status ${ride.status === "Annulée" ? "cancelled" : ""}`}>
                {ride.status}
              </span>
            </div>
            <div className="ride-history-route">
              <div><i /> <span>{ride.from}</span></div>
              <div><b /> <span>{ride.to}</span></div>
            </div>
            <div className="ride-history-footer">
              <span>Montant payé</span>
              <strong>{ride.price}</strong>
            </div>
          </article>
        ))}
      </section>

      <nav className="bottom-nav passenger-bottom-nav" aria-label="Navigation principale">
        <Link href="/" aria-label="Accueil">
          <Navigation size={21} />
          <span>Accueil</span>
        </Link>
        <Link className="active" href="/courses" aria-label="Mes courses">
          <Clock3 size={21} fill="currentColor" />
          <span>Courses</span>
        </Link>
        <Link href="/account" aria-label="Mon compte">
          <CircleUserRound size={21} />
          <span>Compte</span>
        </Link>
      </nav>
    </main>
  );
}
