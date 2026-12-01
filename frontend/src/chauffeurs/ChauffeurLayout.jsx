
import React, { useState } from "react";

import ChauffeurSidebar from "./ChauffeurSidebar";
import ChauffeurHeader from "./ChauffeurHeader";
import ChauffeurDashboard from "./ChauffeurDashboard";
import MonTrajet from "./MonTrajet";

import {
  BusFront,
  MapPin,
  TriangleAlert,
  Bell,
  History,
  UserRound,
} from "lucide-react";

// Titres des différentes pages
const titres = {
  dashboard: "Tableau de bord",
  trajets: "Mes trajets",
  gps: "Localisation GPS",
  incidents: "Signaler un problème",
  notifications: "Notifications",
  historique: "Historique des trajets",
  profil: "Mon profil",
};

// Pages temporaires pour les modules
// qui seront intégrés progressivement
function PageEnConstruction({ titre, Icon }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-8 shadow-sm">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF4BF]">
        <Icon size={24} className="text-[#806600]" />
      </div>

      <h2 className="text-xl font-bold text-gray-800">
        {titre}
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Cette page sera intégrée prochainement à votre espace chauffeur.
      </p>
    </div>
  );
}

export default function ChauffeurLayout({ onLogout }) {
  const [pageActive, setPageActive] = useState("dashboard");
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [chauffeur, setChauffeur] = useState(null);

  // Fermer le menu mobile
  const fermerMenu = () => {
    setMenuOuvert(false);
  };

  // Changer de page
  const changerPage = (page) => {
    setPageActive(page);
    fermerMenu();
  };

  // Afficher la page sélectionnée
  const afficherPage = () => {
    switch (pageActive) {
      case "dashboard":
        return (
          <ChauffeurDashboard
            onChauffeurLoaded={setChauffeur}
          />
        );

      case "trajets":
        return <MonTrajet />;

      case "gps":
        return (
          <PageEnConstruction
            titre="Localisation GPS"
            Icon={MapPin}
          />
        );

      case "incidents":
        return (
          <PageEnConstruction
            titre="Signaler un problème"
            Icon={TriangleAlert}
          />
        );

      case "notifications":
        return (
          <PageEnConstruction
            titre="Notifications"
            Icon={Bell}
          />
        );

      case "historique":
        return (
          <PageEnConstruction
            titre="Historique des trajets"
            Icon={History}
          />
        );

      case "profil":
        return (
          <PageEnConstruction
            titre="Mon profil"
            Icon={UserRound}
          />
        );

      default:
        return (
          <ChauffeurDashboard
            onChauffeurLoaded={setChauffeur}
          />
        );
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F7F5]">

      {/* BARRE LATÉRALE */}
      <ChauffeurSidebar
        pageActive={pageActive}
        changerPage={changerPage}
        ouvert={menuOuvert}
        fermerMenu={fermerMenu}
        onLogout={onLogout}
      />

      {/* PARTIE DROITE */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

        {/* EN-TÊTE */}
        <ChauffeurHeader
          chauffeur={chauffeur}
          titre={titres[pageActive] || "Espace chauffeur"}
          ouvrirMenu={() => setMenuOuvert(true)}
        />

        {/* CONTENU DES PAGES */}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7">
          <div className="mx-auto w-full max-w-[1600px]">
            {afficherPage()}
          </div>
        </main>

      </div>
    </div>
  );
}
