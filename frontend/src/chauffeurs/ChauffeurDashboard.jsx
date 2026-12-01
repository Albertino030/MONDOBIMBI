
import React, { useCallback, useEffect, useState } from "react";
import { chauffeurApi } from "./chauffeurApi";

import {
  BusFront,
  MapPin,
  Clock,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Navigation,
  UserRound,
} from "lucide-react";

export default function ChauffeurDashboard({ onChauffeurLoaded }) {
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  const chargerDashboard = useCallback(async () => {
    try {
      setChargement(true);
      setErreur("");

      const resultat = await chauffeurApi.dashboard();

      if (resultat?.ok === false) {
        throw new Error(resultat.message || "Erreur de chargement.");
      }

      setDonnees(resultat);

      if (resultat?.chauffeur) {
        onChauffeurLoaded?.(resultat.chauffeur);
      }
    } catch (error) {
      setErreur(
        error.response?.data?.message ||
        error.message ||
        "Impossible de charger le tableau de bord."
      );
    } finally {
      setChargement(false);
    }
  }, [onChauffeurLoaded]);

  useEffect(() => {
    chargerDashboard();
  }, [chargerDashboard]);

  const boutonStyle =
    "inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-semibold transition-colors";

  if (chargement) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={25}
            className="mx-auto mb-3 animate-spin text-[#B89400]"
          />
          <p className="text-sm text-gray-500">
            Chargement de votre espace...
          </p>
        </div>
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-5">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle size={19} />
          <h2 className="text-sm font-bold">
            Impossible de charger le tableau de bord
          </h2>
        </div>

        <p className="mt-2 text-xs text-gray-600">{erreur}</p>

        <button
          type="button"
          onClick={chargerDashboard}
          className={`${boutonStyle} mt-4 bg-[#FFE66D] text-gray-800 hover:bg-[#F5D84F]`}
        >
          <RefreshCw size={13} />
          Réessayer
        </button>
      </div>
    );
  }

  const chauffeur = donnees?.chauffeur || {};
  const bus = donnees?.bus;
  const statistiques = donnees?.statistiques || {};
  const trajets = donnees?.trajets || [];

  return (
    <div className="space-y-5">

      {/* BIENVENUE */}
      <section className="overflow-hidden rounded-xl border border-[#F1E3A0] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-md bg-[#FFF4BF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#806600]">
              <UserRound size={13} />
              Espace chauffeur
            </div>

            <h2 className="text-xl font-extrabold text-gray-800 sm:text-2xl">
              Bonjour {chauffeur.nom || "Chauffeur"} !
            </h2>

            <p className="mt-2 max-w-xl text-xs leading-5 text-gray-500">
              Bienvenue dans votre espace MONDOBIMBI.
              Retrouvez ici vos trajets, votre bus et vos activités.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-md bg-green-50 px-2.5 py-1.5 text-[10px] font-semibold text-green-700">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Espace connecté
            </div>
          </div>

          <div className="flex h-16 w-16 items-center justify-center self-start rounded-xl bg-[#FFF4BF] sm:h-20 sm:w-20">
            <BusFront size={36} strokeWidth={1.5} className="text-[#806600]" />
          </div>
        </div>
      </section>

      {/* STATISTIQUES */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-500">
              Nombre de trajets
            </p>
            <div className="rounded-lg bg-[#FFF4BF] p-2 text-[#806600]">
              <BusFront size={17} />
            </div>
          </div>

          <p className="mt-3 text-2xl font-extrabold text-gray-800">
            {statistiques.total_trajets ?? 0}
          </p>

          <p className="mt-1 text-[10px] text-gray-400">
            Trajets qui vous sont attribués
          </p>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-gray-500">
              Trajets actifs
            </p>
            <div className="rounded-lg bg-green-50 p-2 text-green-700">
              <CheckCircle2 size={17} />
            </div>
          </div>

          <p className="mt-3 text-2xl font-extrabold text-green-700">
            {statistiques.trajets_actifs ?? 0}
          </p>

          <p className="mt-1 text-[10px] text-gray-400">
            Trajets ayant le statut actif
          </p>
        </div>
      </section>

      {/* BUS ATTRIBUÉ */}
      <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-gray-800">
            Mon bus attribué
          </h3>

          <span className="rounded-md bg-[#FFF4BF] px-2.5 py-1 text-[9px] font-bold text-[#806600]">
            VÉHICULE
          </span>
        </div>

        {bus ? (
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#FFF4BF] text-[#806600]">
              <BusFront size={25} />
            </div>

            <div>
              <p className="text-sm font-bold text-gray-800">
                {bus.code || `Bus N° ${bus.id}`}
              </p>

              <p className="mt-1 text-[11px] text-gray-500">
                {bus.immatriculation || "Immatriculation non renseignée"}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-2 rounded-lg bg-[#FFF9E5] p-3">
            <AlertCircle size={17} className="mt-0.5 shrink-0 text-[#9A7800]" />
            <p className="text-xs leading-5 text-gray-600">
              Aucun bus n'est actuellement attribué à votre compte.
              Contactez l'administration.
            </p>
          </div>
        )}
      </section>

      {/* LISTE DES TRAJETS */}
      <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-gray-800">
              Mes trajets
            </h3>
            <p className="mt-1 text-[10px] text-gray-500">
              Liste des trajets qui vous sont attribués
            </p>
          </div>

          <span className="rounded-md bg-[#FFF4BF] px-2.5 py-1 text-[10px] font-bold text-[#806600]">
            {trajets.length} trajet(s)
          </span>
        </div>

        {trajets.length === 0 ? (
          <div className="mt-5 rounded-lg bg-gray-50 p-6 text-center">
            <BusFront size={28} className="mx-auto text-gray-400" />

            <p className="mt-3 text-sm font-semibold text-gray-700">
              Aucun trajet attribué
            </p>

            <p className="mt-1 text-[11px] text-gray-500">
              Vos trajets apparaîtront ici après leur attribution.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {trajets.map((trajet) => (
              <article
                key={trajet.id}
                className="rounded-lg border border-gray-100 p-4 transition-colors hover:border-[#EBD56B]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BusFront size={17} className="text-[#9A7800]" />
                    <h4 className="text-xs font-bold text-gray-800">
                      {trajet.nom || `Trajet ${trajet.id}`}
                    </h4>
                  </div>

                  <span
                    className={`rounded-md px-2.5 py-1 text-[9px] font-bold ${
                      trajet.statut === "actif"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {trajet.statut || "Non défini"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <div className="flex items-start gap-2">
                    <MapPin size={15} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-[10px] text-gray-400">Départ</p>
                      <p className="mt-1 text-xs font-semibold text-gray-700">
                        {trajet.depart || "Non renseigné"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Navigation size={15} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-[10px] text-gray-400">Destination</p>
                      <p className="mt-1 text-xs font-semibold text-gray-700">
                        {trajet.destination || "Non renseignée"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock size={15} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-[10px] text-gray-400">Heure de départ</p>
                      <p className="mt-1 text-xs font-semibold text-gray-700">
                        {trajet.heure_depart || "--:--"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock size={15} className="mt-0.5 text-gray-400" />
                    <div>
                      <p className="text-[10px] text-gray-400">Heure d'arrivée</p>
                      <p className="mt-1 text-xs font-semibold text-gray-700">
                        {trajet.heure_arrivee || "--:--"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
                  <CalendarDays size={14} className="text-gray-400" />
                  <p className="text-[10px] text-gray-500">
                    Jours de circulation : {trajet.jours || "Non renseignés"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ACTUALISER */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={chargerDashboard}
          className={`${boutonStyle} border border-gray-200 bg-white text-gray-600 hover:bg-[#FFF4BF] hover:text-gray-800`}
        >
          <RefreshCw size={13} />
          Actualiser
          <ArrowRight size={12} />
        </button>
      </div>

    </div>
  );
}
