import { useEffect, useState } from "react";
import { receveurApi } from "./receveurApi";

const nombres = [
  ["Élèves montés", "montees"],
  ["Élèves descendus", "descentes"],
  ["Actuellement à bord", "a_bord"],
  ["Scans refusés", "anomalies"],
];

export default function ReceveurDashboard({ setPage }) {
  const [data, setData] = useState(null);
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    let actif = true;
    receveurApi.dashboard().then(r => { if (actif) setData(r.data || r); })
      .catch(e => { if (actif) setErreur(e.message); })
      .finally(() => { if (actif) setChargement(false); });
    return () => { actif = false; };
  }, []);

  return <section>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold">Bonjour !</h1><p className="mt-1 text-slate-500">Résumé des opérations de transport scolaire.</p></div>
      <button onClick={() => setPage("scan")} className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700">＋ Nouveau scan</button>
    </div>
    {erreur && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>}
    {chargement ? <p>Chargement du tableau de bord…</p> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {nombres.map(([label, key]) => <div key={key} className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="text-sm text-slate-500">{label}</div>
        <div className="mt-3 text-3xl font-bold">{Number(data?.[key] ?? 0)}</div>
      </div>)}
    </div>}
    <div className="mt-6 grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Trajet affecté</h2>
        <p className="mt-2 text-sm text-slate-600">{data?.trajet?.nom || "Aucun trajet indiqué par l’API."}</p>
        <p className="mt-1 text-sm text-slate-600">Bus : {data?.trajet?.bus || "Non indiqué"}</p>
      </div>
      <div className="rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Actions rapides</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => setPage("bord")} className="rounded-lg border px-3 py-2">Voir les élèves à bord</button>
          <button onClick={() => setPage("incidents")} className="rounded-lg border px-3 py-2">Signaler un incident</button>
          <button onClick={() => setPage("historique")} className="rounded-lg border px-3 py-2">Voir l’historique</button>
        </div>
      </div>
    </div>
  </section>;
}
