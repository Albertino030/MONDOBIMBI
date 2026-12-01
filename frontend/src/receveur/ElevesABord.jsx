import { useEffect, useState } from "react";
import { receveurApi } from "./receveurApi";

export default function ElevesABord() {
  const [items, setItems] = useState([]);
  const [erreur, setErreur] = useState("");
  useEffect(() => {
    receveurApi.elevesABord().then(r => setItems(r.data || r.eleves || []))
      .catch(e => setErreur(e.message));
  }, []);
  return <section>
    <h1 className="text-2xl font-bold">Élèves actuellement à bord</h1>
    <p className="mb-5 mt-1 text-slate-500">Liste calculée par le backend à partir des scans valides.</p>
    {erreur && <p className="mb-3 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>}
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead className="bg-slate-50"><tr>{["Élève", "Matricule", "Quartier", "Bus", "Heure de montée"].map(x => <th key={x} className="px-4 py-3">{x}</th>)}</tr></thead>
        <tbody>{items.map((e, i) => <tr key={e.eleve_id || i} className="border-t">
          <td className="px-4 py-3">{e.eleve_nom || e.nom || "—"}</td><td className="px-4 py-3">{e.matricule || e.matricule_lu || "—"}</td>
          <td className="px-4 py-3">{e.quartier || "—"}</td><td className="px-4 py-3">{e.bus_nom || e.bus_id || "—"}</td><td className="px-4 py-3">{e.heure_montee || "—"}</td>
        </tr>)}{items.length === 0 && <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-500">Aucun élève à bord, ou API non configurée.</td></tr>}</tbody>
      </table>
    </div>
  </section>;
}
