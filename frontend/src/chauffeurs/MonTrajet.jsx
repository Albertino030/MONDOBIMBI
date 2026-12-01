import React, { useEffect, useRef, useState } from "react";
import {
  BusFront,
  MapPin,
  Clock,
  CalendarDays,
  Navigation,
  RefreshCw,
  Route,
  CircleAlert,
  Play,
  Square,
  LocateFixed,
} from "lucide-react";
import { chauffeurApi } from "./chauffeurApi";

export default function MonTrajet() {
  const [trajets, setTrajets] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [gpsTrajetId, setGpsTrajetId] = useState(null);
  const [gpsMessage, setGpsMessage] = useState("");
  const [gpsErreur, setGpsErreur] = useState("");
  const [dernierePosition, setDernierePosition] = useState(null);

  const gpsWatchRef = useRef(null);
  const gpsTrajetRef = useRef(null);
  const dernierEnvoiRef = useRef(0);

  const chargerTrajets = async () => {
    try {
      setChargement(true);
      setErreur("");

      const resultat = await chauffeurApi.trajets();

      if (!resultat?.ok) {
        throw new Error(resultat?.message || "Impossible de charger les trajets.");
      }

      setTrajets(resultat.trajets || []);
    } catch (error) {
      setErreur(error.message || "Erreur de connexion au serveur.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerTrajets();

    return () => {
      if (gpsWatchRef.current !== null) {
        navigator.geolocation?.clearWatch(gpsWatchRef.current);
      }
    };
  }, []);

  const demarrerGPS = (trajetId) => {
    if (!navigator.geolocation) {
      setGpsErreur("La géolocalisation n'est pas disponible sur cet appareil.");
      return;
    }

    if (!window.isSecureContext) {
      setGpsErreur("Le GPS nécessite HTTPS ou localhost.");
      return;
    }

    if (gpsWatchRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchRef.current);
    }

    setGpsErreur("");
    setGpsMessage("En attente de la position GPS...");
    setDernierePosition(null);
    dernierEnvoiRef.current = 0;
    gpsTrajetRef.current = trajetId;
    setGpsTrajetId(trajetId);

    gpsWatchRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const maintenant = Date.now();

        if (maintenant - dernierEnvoiRef.current < 5000) {
          return;
        }

        dernierEnvoiRef.current = maintenant;

        const coords = position.coords;

        const donnees = {
          latitude: coords.latitude,
          longitude: coords.longitude,
          precision_m: coords.accuracy ?? null,
          vitesse:
            coords.speed === null
              ? null
              : Math.round(coords.speed * 3.6 * 100) / 100,
        };

        setDernierePosition({
          latitude: donnees.latitude,
          longitude: donnees.longitude,
          precision_m: donnees.precision_m,
          heure: new Date().toLocaleTimeString(),
        });

        try {
          await chauffeurApi.gps(trajetId, donnees);
          setGpsMessage("GPS actif : position envoyée au serveur.");
          setGpsErreur("");
        } catch (error) {
          setGpsErreur(
            error.message || "Impossible d'envoyer la position au serveur."
          );
          setGpsMessage("Position GPS obtenue, mais envoi non confirmé.");
        }
      },
      (error) => {
        let message = "Impossible de récupérer votre position.";

        if (error.code === 1) {
          message = "Autorisation GPS refusée. Autorisez la localisation dans le navigateur.";
        } else if (error.code === 2) {
          message = "Position GPS indisponible. Vérifiez le GPS de votre appareil.";
        } else if (error.code === 3) {
          message = "Délai dépassé lors de la récupération de la position.";
        }

        setGpsErreur(message);
        setGpsMessage("");
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 20000,
      }
    );
  };

  const arreterGPS = () => {
    if (gpsWatchRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchRef.current);
    }

    gpsWatchRef.current = null;
    gpsTrajetRef.current = null;
    dernierEnvoiRef.current = 0;
    setGpsTrajetId(null);
    setGpsMessage("Suivi GPS arrêté.");
    setGpsErreur("");
  };

  const statut = (valeur) => {
    const s = String(valeur || "").toLowerCase();

    if (s === "actif" || s === "en_cours") return "En cours";
    if (s === "termine" || s === "terminé") return "Terminé";
    if (s === "planifie" || s === "planifié") return "Planifié";

    return valeur || "Non défini";
  };

  if (chargement) {
    return (
      <div className="flex min-h-64 items-center justify-center text-gray-500">
        <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
        Chargement des trajets...
      </div>
    );
  }

  return (
    <div className="space-y-5 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Mes trajets</h1>
          <p className="mt-1 text-sm text-gray-500">
            Consultez vos trajets, vos arrêts et partagez votre position GPS.
          </p>
        </div>

        <button
          onClick={chargerTrajets}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-yellow-50"
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {erreur && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <CircleAlert size={18} />
          {erreur}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-yellow-100 p-3 text-yellow-800">
            <BusFront size={23} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Total des trajets affectés</p>
            <p className="text-2xl font-bold text-gray-800">
              {trajets.length}
            </p>
          </div>
        </div>
      </div>

      {trajets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <BusFront className="mx-auto mb-3 text-gray-400" size={38} />
          <h2 className="font-semibold text-gray-700">
            Aucun trajet affecté
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Aucun trajet n'est actuellement associé à votre compte chauffeur.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {trajets.map((trajet) => {
            const gpsActif = gpsTrajetId === trajet.id;

            return (
              <article
                key={trajet.id}
                className="overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-yellow-700">
                      {trajet.code}
                    </p>
                    <h2 className="mt-1 font-bold text-gray-800">
                      {trajet.nom}
                    </h2>
                  </div>

                  <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-800">
                    {statut(trajet.statut)}
                  </span>
                </div>

                <div className="grid gap-4 p-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Clock className="text-yellow-700" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Départ prévu</p>
                      <p className="font-semibold text-gray-800">
                        {trajet.heure_depart || "--:--"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="text-yellow-700" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Arrivée prévue</p>
                      <p className="font-semibold text-gray-800">
                        {trajet.heure_arrivee || "--:--"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <BusFront className="text-yellow-700" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Bus</p>
                      <p className="font-semibold text-gray-800">
                        {trajet.bus_code || "Non affecté"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {trajet.immatriculation || ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays className="text-yellow-700" size={19} />
                    <div>
                      <p className="text-xs text-gray-500">Jours de circulation</p>
                      <p className="font-semibold text-gray-800">
                        {trajet.jours || "Non renseignés"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Route size={17} className="text-yellow-700" />
                    Itinéraire et arrêts
                  </h3>

                  {trajet.arrets?.length ? (
                    <div className="space-y-3">
                      {trajet.arrets.map((arret, index) => (
                        <div key={arret.id} className="flex items-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-yellow-100 text-xs font-bold text-yellow-800">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-800">
                              {arret.arret_nom}
                            </p>
                            <p className="text-xs text-gray-500">
                              {arret.heure_estimee || "Heure non définie"}
                            </p>
                          </div>
                          <MapPin size={16} className="text-gray-400" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      Aucun arrêt enregistré pour ce trajet.
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-100 bg-gray-50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <LocateFixed className="text-yellow-700" size={20} />
                    <h3 className="font-semibold text-gray-800">
                      Localisation GPS du bus
                    </h3>
                  </div>

                  {gpsActif ? (
                    <button
                      onClick={arreterGPS}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700"
                    >
                      <Square size={17} />
                      Arrêter le GPS
                    </button>
                  ) : (
                    <button
                      onClick={() => demarrerGPS(trajet.id)}
                      disabled={gpsTrajetId !== null}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Play size={17} />
                      Démarrer le GPS
                    </button>
                  )}

                  {gpsActif && (
                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-green-700">
                      <Navigation size={17} />
                      Suivi GPS en cours
                    </div>
                  )}

                  {gpsActif && gpsMessage && (
                    <p className="mt-2 text-sm text-gray-600">{gpsMessage}</p>
                  )}

                  {gpsActif && dernierePosition && (
                    <div className="mt-3 rounded-lg border border-gray-200 bg-white p-3 text-xs text-gray-600">
                      <p>
                        Latitude : {dernierePosition.latitude.toFixed(6)}
                      </p>
                      <p>
                        Longitude : {dernierePosition.longitude.toFixed(6)}
                      </p>
                      <p>
                        Précision : {Math.round(dernierePosition.precision_m)} m
                      </p>
                      <p>Dernière position : {dernierePosition.heure}</p>
                    </div>
                  )}

                  {gpsErreur && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      <CircleAlert size={18} className="shrink-0" />
                      {gpsErreur}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
