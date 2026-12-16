"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  CircleUserRound,
  Clock3,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  Star,
  X,
} from "lucide-react";
import { appConfig } from "@/config/app";

type RideState = "idle" | "searching" | "assigned";

export default function Home() {
  const [city, setCity] = useState("Matadi");
  const [pickup, setPickup] = useState("Ma position actuelle");
  const [destination, setDestination] = useState("");
  const [rideState, setRideState] = useState<RideState>("idle");
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const estimatedPrice = useMemo(() => {
    if (!destination) return null;
    const hash = destination.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return 6000 + (hash % 5) * 1000;
  }, [destination]);

  const requestRide = () => {
    if (!destination) return;
    setRideState("searching");
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      setLocationMessage("La géolocalisation n’est pas disponible.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setLocationMessage("Position détectée."),
      () => setLocationMessage("Autorisez la localisation pour continuer."),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Accueil Nzila">
          <Image src={appConfig.logo} alt="Nzila" width={58} height={58} priority />
        </Link>

        <div className="city-wrap">
          <button
            className="city-picker"
            aria-label="Changer de ville"
            onClick={() => setCityMenuOpen((open) => !open)}
            aria-expanded={cityMenuOpen}
          >
            <MapPin size={16} fill="currentColor" />
            <span>{city}</span>
            <ChevronDown size={15} />
          </button>
          {cityMenuOpen && (
            <div className="city-menu">
              {["Matadi", "Boma"].map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setCity(item);
                    setCityMenuOpen(false);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        <Link className="profile-button" href="/account" aria-label="Ouvrir le profil">
          <CircleUserRound size={27} strokeWidth={1.8} />
        </Link>
      </header>

      <section className="map-area" aria-label="Carte des taxis disponibles">
        <div className="map-grid" />
        <div className="road road-a" />
        <div className="road road-b" />
        <div className="road road-c" />
        <div className="road road-d" />
        <div className="river" />

        {[
          ["12%", "26%", "-18deg"],
          ["76%", "18%", "12deg"],
          ["82%", "62%", "-28deg"],
          ["22%", "68%", "25deg"],
          ["58%", "76%", "4deg"],
          ["46%", "35%", "-8deg"],
        ].map(([left, top, rotate], index) => (
          <div
            className="taxi-pin"
            style={{ left, top, transform: `rotate(${rotate})` }}
            key={index}
            aria-label="Taxi disponible"
          >
            <span />
          </div>
        ))}

        <button className="locate-button" aria-label="Ma position" onClick={locateMe}>
          <LocateFixed size={20} />
        </button>
        {locationMessage && <div className="location-toast" role="status">{locationMessage}</div>}

        <div className="destination-sheet">
          {rideState === "assigned" ? (
            <div className="assigned-card">
              <button className="close-card" onClick={() => setRideState("idle")} aria-label="Fermer">
                <X size={17} />
              </button>
              <div className="assigned-status">
                <span className="status-dot" />
                Chauffeur en route
              </div>
              <div className="driver-row">
                <div className="driver-avatar">JM</div>
                <div>
                  <strong>Jean M.</strong>
                  <div className="rating"><Star size={13} fill="currentColor" /> 4.8</div>
                </div>
                <div className="vehicle">
                  <span>Toyota Corolla</span>
                  <strong>ABC 1234</strong>
                </div>
              </div>
              <div className="arrival-row">
                <Clock3 size={18} />
                <div><strong>4 min</strong><span>Arrivée estimée</span></div>
                <a className="call-button" href="tel:+243810000000">Appeler</a>
              </div>
            </div>
          ) : (
            <>
              <div className="sheet-head">
                <div>
                  <p>Bonjour 👋</p>
                  <h1>Où allez-vous ?</h1>
                </div>
                {rideState === "searching" && (
                  <button className="close-card" onClick={() => setRideState("idle")} aria-label="Fermer">
                    <X size={17} />
                  </button>
                )}
              </div>

              {rideState === "searching" ? (
                <div className="searching-state">
                  <div className="search-radar"><Navigation size={24} fill="currentColor" /></div>
                  <div>
                    <strong>Recherche d&apos;un taxi...</strong>
                    <span>Nous recherchons près de vous</span>
                  </div>
                  <button className="cancel-search" onClick={() => setRideState("assigned")}>
                    Annuler
                  </button>
                </div>
              ) : (
                <>
                  <div className="route-form">
                    <div className="route-line" />
                    <label className="route-field">
                      <span className="route-dot pickup-dot" />
                      <div>
                        <small>Départ</small>
                        <input
                          value={pickup}
                          onChange={(event) => setPickup(event.target.value)}
                          aria-label="Lieu de départ"
                        />
                      </div>
                      <LocateFixed size={17} />
                    </label>
                    <label className="route-field">
                      <span className="route-dot destination-dot" />
                      <div>
                        <small>Destination</small>
                        <input
                          value={destination}
                          onChange={(event) => setDestination(event.target.value)}
                          placeholder="Où voulez-vous aller ?"
                          aria-label="Destination"
                        />
                      </div>
                      <Search size={18} />
                    </label>
                  </div>

                  {estimatedPrice ? (
                    <div className="ride-summary">
                      <div><span>Distance</span><strong>4,8 km</strong></div>
                      <div><span>Durée</span><strong>14 min</strong></div>
                      <div><span>Prix estimé</span><strong>{estimatedPrice.toLocaleString("fr-FR")} FC</strong></div>
                    </div>
                  ) : (
                    <div className="availability">
                      <span className="availability-dot" />
                      <strong>12 taxis disponibles</strong>
                      <span>près de vous</span>
                    </div>
                  )}

                  <button
                    className="primary-button"
                    onClick={requestRide}
                    disabled={!destination}
                  >
                    Demander un taxi
                  </button>
                </>
              )}
            </>
          )}
        </div>
      </section>

      <nav className="bottom-nav" aria-label="Navigation principale">
        <Link className="active" href="/" aria-label="Accueil">
          <Navigation size={21} fill="currentColor" />
          <span>Accueil</span>
        </Link>
        <Link href="/courses" aria-label="Mes courses">
          <Clock3 size={21} />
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
