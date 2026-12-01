
import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Eleves() {
  const [eleves, setEleves] = useState([])
  const [recherche, setRecherche] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    let actif = true
    setChargement(true)
    setErreur('')

    api('/eleves?q=' + encodeURIComponent(recherche))
      .then((data) => {
        if (actif) {
          setEleves(data.eleves ?? data.items ?? [])
        }
      })
      .catch((error) => {
        if (actif) setErreur(error.message)
      })
      .finally(() => {
        if (actif) setChargement(false)
      })

    return () => {
      actif = false
    }
  }, [recherche])

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Élèves</h2>
        <p className="text-sm text-gray-500">
          Liste des élèves inscrits au transport scolaire.
        </p>
      </div>

      <input
        className="w-full max-w-md rounded-lg border bg-white p-3"
        placeholder="Rechercher par nom..."
        value={recherche}
        onChange={(e) => setRecherche(e.target.value)}
      />

      {erreur && <p className="text-red-700">{erreur}</p>}

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-encre text-white">
            <tr>
              <th className="p-3">Matricule</th>
              <th className="p-3">Nom</th>
              <th className="p-3">Prénom</th>
              <th className="p-3">Quartier</th>
            </tr>
          </thead>
          <tbody>
            {eleves.map((eleve) => (
              <tr key={eleve.id} className="border-b">
                <td className="p-3">{eleve.matricule ?? '—'}</td>
                <td className="p-3">{eleve.nom ?? '—'}</td>
                <td className="p-3">{eleve.prenom ?? '—'}</td>
                <td className="p-3">{eleve.quartier ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {!chargement && !erreur && eleves.length === 0 && (
          <p className="p-4 text-sm text-gray-500">
            Aucun élève trouvé.
          </p>
        )}

        {chargement && <p className="p-4">Chargement des élèves...</p>}
      </div>
    </section>
  )
}
