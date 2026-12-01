import { useEffect, useState } from "react";
import { receveurApi } from "./receveurApi";

export default function ListePresences() {
  const [items, setItems] = useState([]);
  const [date, setDate] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  async function charger() {
    setChargement(true); setErreur("");
    try {
      const r = await receveurApi.presences(date ? { date } : {});
      setItems(r.data || r.presences || []);
    } catch (e) { setErreur(e.message); }
    finally { setChargement(false); }
  }
  useEffect(() => { charger(); }, []);

  return <section>
    <h1 className="text-2xl font-bold">Présences</h1>
    <div className="my-5 flex flex-wrap gap-3">
      <input type="date" value={date} onChange={e => setDate(e.target.value)} className="rounded-lg border bg-white px-3 py-2" />
      <button onClick={charger} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Rechercher</button>
    </div>
    {erreur && <p className="mb-3 rounded-lg bg-red-50 p-3 text-red-700">{erreur}</p>}
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full min-w-[750px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600"><tr>{["Date", "Heure", "Élève / matricule", "Bus", "Trajet", "Type", "Résultat"].map(x => <th key={x} className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{items.map((p, i) => <tr key={p.id || i} className="border-t">
          <td className="px-4 py-3">{p.date_scan}</td><td className="px-4 py-3">{p.heure_scan}</td>
          <td className="px-4 py-3">{p.eleve_nom || p.matricule_lu || p.eleve_id || "—"}</td><td className="px-4 py-3">{p.bus_nom || p.bus_id}</td>
          <td className="px-4 py-3">{p.trajet_nom || p.trajet_id || "—"}</td><td className="px-4 py-3">{p.type}</td>
          <td className="px-4 py-3">{p.resultat}</td>
        </tr>)}
        {!chargement && items.length === 0 && <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">Aucune présence trouvée.</td></tr>}
        {chargement && <tr><td colSpan="7" className="px-4 py-8 text-center">Chargement…</td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}
