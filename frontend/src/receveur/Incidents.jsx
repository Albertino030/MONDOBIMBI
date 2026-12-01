import { useEffect, useState } from "react";
import { receveurApi } from "./receveurApi";

export default function Incidents() {
  const [form, setForm] = useState({ type: "autre", description: "", bus_id: "", trajet_id: "" });
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");
  async function charger() {
    try { const r = await receveurApi.incidents(); setItems(r.data || r.incidents || []); }
    catch (e) { setErreur(e.message); }
  }
  useEffect(() => { charger(); }, []);
  async function envoyer(e) {
    e.preventDefault(); setMessage(""); setErreur("");
    try {
      const r = await receveurApi.creerIncident({
        ...form, bus_id: Number(form.bus_id),
        trajet_id: form.trajet_id ? Number(form.trajet_id) : null,
      });
      setMessage(r.message || "Incident signalé."); setForm({ type: "autre", description: "", bus_id: "", trajet_id: "" }); charger();
    } catch (e2) { setErreur(e2.message); }
  }
  return <section>
    <h1 className="text-2xl font-bold">Signalement d’incident</h1>
    <form onSubmit={envoyer} className="my-5 grid max-w-3xl gap-4 rounded-xl border bg-white p-5 sm:grid-cols-2">
      <div><label className="mb-1 block text-sm font-medium">Type d’incident</label><select className="w-full rounded-lg border p-3" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
        <option value="sante">Santé / élève malade</option><option value="materiel">Problème de matériel</option><option value="retard">Retard / trajet</option><option value="autre">Autre</option>
      </select></div>
      <div><label className="mb-1 block text-sm font-medium">ID du bus</label><input required type="number" min="1" className="w-full rounded-lg border p-3" value={form.bus_id} onChange={e => setForm({ ...form, bus_id: e.target.value })} /></div>
      <div><label className="mb-1 block text-sm font-medium">ID du trajet (facultatif)</label><input type="number" min="1" className="w-full rounded-lg border p-3" value={form.trajet_id} onChange={e => setForm({ ...form, trajet_id: e.target.value })} /></div>
      <div className="sm:col-span-2"><label className="mb-1 block text-sm font-medium">Description</label><textarea required minLength="5" rows="4" className="w-full rounded-lg border p-3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Décrivez le problème et les mesures prises…" /></div>
      {message && <p className="sm:col-span-2 rounded-lg bg-green-50 p-3 text-green-800">{message}</p>}
      {erreur && <p className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-red-800">{erreur}</p>}
      <button className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white sm:col-span-2">Envoyer le signalement</button>
    </form>
    <h2 className="mb-3 text-lg font-semibold">Incidents récents</h2>
    <div className="space-y-3">{items.map((x, i) => <article key={x.id || i} className="rounded-xl border bg-white p-4">
      <div className="font-semibold">{x.type || "Incident"} — {x.statut || "signalé"}</div><p className="mt-1 text-sm text-slate-600">{x.description}</p><p className="mt-2 text-xs text-slate-500">{x.date_creation || x.cree_le || ""}</p>
    </article>)}{items.length === 0 && <p className="text-sm text-slate-500">Aucun incident à afficher.</p>}</div>
  </section>;
}
