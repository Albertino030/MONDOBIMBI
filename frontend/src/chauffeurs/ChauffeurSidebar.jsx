
import React from "react";
import {
  LayoutDashboard,
  BusFront,
  MapPin,
  TriangleAlert,
  Bell,
  History,
  UserRound,
  LogOut,
  X,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

const menus = [
  { id: "dashboard", label: "Tableau de bord", Icon: LayoutDashboard },
  { id: "trajets", label: "Mes trajets", Icon: BusFront },
  { id: "gps", label: "Localisation GPS", Icon: MapPin },
  { id: "incidents", label: "Signaler un problème", Icon: TriangleAlert },
  { id: "notifications", label: "Notifications", Icon: Bell },
  { id: "historique", label: "Historique", Icon: History },
  { id: "profil", label: "Mon profil", Icon: UserRound },
];

export default function ChauffeurSidebar({
  pageActive,
  changerPage,
  setPageActive,
  ouvert = false,
  fermerMenu,
  fermer,
  onLogout,
}) {
  const selectionnerPage = changerPage || setPageActive;
  const fermerSidebar = fermerMenu || fermer;

  return (
    <>
      {ouvert && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={fermerSidebar}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50
        flex h-screen w-[245px] shrink-0 flex-col
        overflow-hidden border-r border-gray-200
        bg-white text-[#292929] shadow-xl
        transition-transform duration-300
        lg:sticky lg:top-0 lg:z-30
        lg:h-screen lg:translate-x-0 lg:shadow-none
        ${ouvert ? "translate-x-0" : "-translate-x-full"}
      `}>
        {/* LOGO */}
        <div className="flex h-[68px] shrink-0 items-center gap-2.5 border-b border-gray-100 px-4">
          <img
            src="/afaka.png"
            alt="MONDOBIMBI"
            className="h-9 w-9 object-contain"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-extrabold">MONDOBIMBI</h2>
            <p className="text-[9px] uppercase tracking-wider text-gray-400">
              ODV · Transport scolaire
            </p>
          </div>
          <button
            type="button"
            onClick={fermerSidebar}
            className="rounded-md p-1 text-gray-500 hover:bg-[#FFF4BF] lg:hidden"
          >
            <X size={17} />
          </button>
        </div>

        {/* MENU */}
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-3">
          <p className="mb-2 px-2 text-[9px] font-bold uppercase tracking-widest text-gray-400">
            Navigation
          </p>

          {menus.map(({ id, label, Icon }) => {
            const actif = pageActive === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  selectionnerPage?.(id);
                  fermerSidebar?.();
                }}
                className={`
                  flex min-h-[32px] w-full items-center gap-2
                  rounded-md px-2.5 py-1.5 text-left
                  transition-colors duration-150
                  ${
                    actif
                      ? "bg-[#FFE66D] font-semibold text-[#292929]"
                      : "text-gray-600 hover:bg-[#FFF4BF] hover:text-[#292929]"
                  }
                `}
              >
                <Icon size={15} strokeWidth={2} className="shrink-0" />
                <span className="min-w-0 flex-1 text-[11px]">
                  {label}
                </span>
                {actif && <ChevronRight size={13} />}
              </button>
            );
          })}
        </nav>

        {/* BAS DU MENU */}
        <div className="shrink-0 border-t border-gray-100 px-3 py-2.5">
          <div className="mb-2 flex items-center gap-2 rounded-md bg-gray-50 px-2.5 py-2">
            <ShieldCheck size={15} className="text-gray-500" />
            <div>
              <p className="text-[10px] font-semibold text-gray-700">
                Espace sécurisé
              </p>
              <p className="text-[9px] text-gray-400">
                MONDOBIMBI ODV
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={!onLogout}
            className="flex min-h-[32px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11px] font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={15} />
            <span>Déconnexion</span>
          </button>

          <p className="mt-2 text-center text-[9px] text-gray-400">
            © {new Date().getFullYear()} MONDOBIMBI ODV
          </p>
        </div>
      </aside>
    </>
  );
}
