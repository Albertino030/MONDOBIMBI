
import React from "react";
import { Menu, UserRound, Bell } from "lucide-react";

export default function ChauffeurHeader({
  chauffeur,
  titre,
  ouvrirMenu,
}) {
  const nom = chauffeur?.nom || "Chauffeur";

  return (
    <header className="sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 sm:px-6">
      {/* GAUCHE */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={ouvrirMenu}
          aria-label="Ouvrir le menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-600 transition hover:bg-[#FFE66D] lg:hidden"
        >
          <Menu size={19} />
        </button>

        <div className="min-w-0">
          <p className="hidden text-[9px] font-bold uppercase tracking-widest text-gray-400 sm:block">
            MONDOBIMBI ODV
          </p>
          <h1 className="truncate text-base font-bold text-[#292929]">
            {titre || "Espace chauffeur"}
          </h1>
        </div>
      </div>

      {/* DROITE */}
      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-green-500" />
          <span className="text-[11px] font-medium text-gray-500">
            Connecté
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-[#FFE66D] hover:text-[#292929]"
        >
          <Bell size={18} />
        </button>

        <div className="flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="max-w-[150px] truncate text-xs font-semibold text-[#292929]">
              {nom}
            </p>
            <p className="text-[10px] text-gray-400">
              Chauffeur
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFE66D] text-sm font-bold text-[#292929]">
            {nom.charAt(0).toUpperCase() || <UserRound size={17} />}
          </div>
        </div>
      </div>
    </header>
  );
}
