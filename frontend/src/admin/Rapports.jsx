
import { useState } from 'react'
import { api } from '../api'

function dateLocale(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function Rapports() {
  const aujourdHui = dateLocale(new Date())

  const [du, setDu] = useState(aujourdHui)
  const [au, setAu] = useState(aujourdHui)
  const [rapport, setRapport] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  async function generer(e) {
    e.preventDefault()
    setErreur('')
    setRapport(null)

    if (du > au) {
      setErreur('La date de début doit précéder la date de fin.')
      return
    }

    setChargement(true)

    try {
      const data = await api(
        `/rapports/paiements?du=${encodeURIComponent(du)}&au=${encodeURIComponent(au)}`
      )
      setRapport(data)
    } catch (error) {
      setErreur(error.message)
    } finally {
      setChargement(false)
    }
  }

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">Rapports de paiement</h2>

      <form
        onSubmit={generer}
        className="flex flex-wrap items-end gap-4 rounded-lg bg-white p-4 shadow-sm"
      >
        <label className="text-sm font-semibold">
          Du
          <input
            type="date"
            value={du}
            onChange={(e) => setDu(e.target.value)}
            className="mt-1 block rounded border p-2"
            required
          />
        </label>

        <label className="text-sm font-semibold">
          Au
          <input
            type="date"
            value={au}
            onChange={(e) => setAu(e.target.value)}
            className="mt-1 block rounded border p-2"
            required
          />
        </label>

        <button
          type="submit"
          disabled={chargement}
          className="rounded bg-encre px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {chargement ? 'Chargement...' : 'Afficher le rapport'}
        </button>
      </form>

      {erreur && <p className="text-red-700">{erreur}</p>}

      {rapport && (
        <div className="rounded-lg bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-lg font-bold">
            Résultat du rapport
          </h3>
          <pre className="overflow-x-auto whitespace-pre-wrap text-sm">
            {JSON.stringify(rapport, null, 2)}
          </pre>
        </div>
      )}
    </section>
  )
}
