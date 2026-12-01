import { useState } from "react";
import { receveurApi } from "./receveurApi";

export default function ScanQR() {
  const [matricule, setMatricule] = useState("");
  const [type, setType] = useState("montee");
  const [busId, setBusId] = useState("");
  const [trajetId, setTrajetId] = useState("");
  const [message, setMessage] = useState(null);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e) {
    e.preventDefault();
    setMessage(null);
    if (!matricule.trim() || !busId) {
      setMessage({ ok: false, texte: "Saisissez le matricule lu et l’identifiant du bus." });
      return;
    }
    setEnCours(true);
    try {
      const result = await receveurApi.scan({
        matricule_lu: matricule.trim(),
        type,
        bus_id: Number(busId),
        trajet_id: trajetId ? Number(trajetId) : null,
      });
      setMessage({ ok: true, texte: result.message || "Scan enregistré." });
      setMatricule("");
    } catch (e2) {
      setMessage({ ok: false, texte: e2.message });
    } finally { setEnCours(false); }
  }

  return <section className="max-w-2xl">
    <h1 className="text-2xl font-bold">Scan de présence</h1>
    <p className="mb-6 mt-1 text-slate-500">Cette version accepte la saisie manuelle du matricule. Le lecteur caméra sera branché après validation du backend.</p>
    <form onSubmit={envoyer} className="space-y-5 rounded-xl border bg-white p-5 shadow-sm">
      <div><label className="mb-1 block text-sm font-medium">Matricule de l’élève / contenu du QR</label>
        <input value={matricule} onChange={e => setMatricule(e.target.value)} required className="w-full rounded-lg border px-3 py-3" placeholder="Ex. ELEVE-0001" /></div>
      <div><label className="mb-1 block text-sm font-medium">Type de scan</label>
        <select value={type} onChange={e => setType(e.target.value)} className="w-full rounded-lg border px-3 py-3">
          <option value="montee">Montée dans le bus</option><option value="descente">Descente du bus</option>
        </select></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-1 block text-sm font-medium">ID du bus</label><input type="number" min="1" value={busId} onChange={e => setBusId(e.target.value)} required className="w-full rounded-lg border px-3 py-3" placeholder="Ex. 1" /></div>
        <div><label className="mb-1 block text-sm font-medium">ID du trajet (facultatif)</label><input type="number" min="1" value={trajetId} onChange={e => setTrajetId(e.target.value)} className="w-full rounded-lg border px-3 py-3" placeholder="Ex. 2" /></div>
      </div>
      {message && <div role="status" className={`rounded-lg p-3 ${message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>{message.texte}</div>}
      <button disabled={enCours} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-50">{enCours ? "Enregistrement…" : "Enregistrer le scan"}</button>
    </form>
  </section>;
}
