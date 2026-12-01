import { useState } from "react";
import ReceveurDashboard from "./ReceveurDashboard";
import ScanQR from "./ScanQR";
import ListePresences from "./ListePresences";
import ElevesABord from "./ElevesABord";
import Incidents from "./Incidents";
import Historique from "./Historique";

const menus = [
  ["dashboard", "Tableau de bord", "⌂"],
  ["scan", "Scan QR", "▦"],
  ["bord", "Élèves à bord", "●"],
  ["presences", "Présences", "✓"],
  ["incidents", "Incidents", "!"],
  ["historique", "Historique", "◷"],
];

export default function ReceveurLayout({ utilisateur, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [menuOuvert, setMenuOuvert] = useState(false);

  const titres = Object.fromEntries(menus.map(([id, titre]) => [id, titre]));
  const props = { utilisateur, setPage };

  function contenu() {
    switch (page) {
      case "scan": return <ScanQR {...props} />;
      case "bord": return <ElevesABord {...props} />;
      case "presences": return <ListePresences {...props} />;
      case "incidents": return <Incidents {...props} />;
      case "historique": return <Historique {...props} />;
      default: return <ReceveurDashboard {...props} />;
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">
      <aside className={`${menuOuvert ? "block" : "hidden"} fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white md:static md:block`}>
        <div className="border-b border-slate-700 px-5 py-6">
          <div className="text-xl font-bold">MONDOBIMBI</div>
          <div className="mt-1 text-sm text-slate-300">Espace receveur / animateur</div>
        </div>
        <nav className="space-y-1 p-3">
          {menus.map(([id, titre, icone]) => (
            <button key={id} onClick={() => { setPage(id); setMenuOuvert(false); }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left ${page === id ? "bg-blue-600 text-white" : "text-slate-200 hover:bg-slate-800"}`}>
              <span className="w-5 text-center">{icone}</span>{titre}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-4 left-0 w-64 px-4 text-xs text-slate-400">Gestion de bus scolaire</div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-white px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg border px-3 py-2 md:hidden" onClick={() => setMenuOuvert(v => !v)} aria-label="Ouvrir le menu">☰</button>
            <div>
              <div className="font-semibold">{titres[page]}</div>
              <div className="text-xs text-slate-500">Espace de travail sécurisé</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-medium">{utilisateur?.prenom || ""} {utilisateur?.nom || "Receveur"}</div>
              <div className="text-xs text-slate-500">Receveur / Animateur</div>
            </div>
            <button onClick={onLogout} className="rounded-lg border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">Déconnexion</button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-8">{contenu()}</main>
      </div>
    </div>
  );
}
