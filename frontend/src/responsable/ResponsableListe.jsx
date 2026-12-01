
import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { api } from '../api'

function extraireListe(resultat, cle) {
  if (Array.isArray(resultat)) return resultat
  if (!resultat || typeof resultat !== 'object') return []

  for (const valeur of [resultat[cle], resultat.data, resultat.items, resultat.resultats]) {
    if (Array.isArray(valeur)) return valeur
    if (valeur && typeof valeur === 'object' && Array.isArray(valeur[cle])) {
      return valeur[cle]
    }
  }

  return []
}

function afficherValeur(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') return '—'
  if (typeof valeur === 'object') return JSON.stringify(valeur)
  return String(valeur)
}

export default function ResponsableListe({ titre, description, endpoint, cle }) {
  const [lignes, setLignes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  const charger = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const resultat = await api(endpoint)
      setLignes(extraireListe(resultat, cle))
    } catch (e) {
      setErreur(e?.message || `Impossible de charger ${titre.toLowerCase()}.`)
    } finally {
      setChargement(false)
    }
  }, [endpoint, cle, titre])

  useEffect(() => {
    charger()
  }, [charger])

  const colonnes = lignes.length
    ? Object.keys(lignes[0]).filter((nom) => {
        const valeur = lignes[0][nom]
        return valeur === null || ['string', 'number', 'boolean'].includes(typeof valeur)
      })
    : []

  return (
    <section className="resp-panel resp-list-page">
      <div className="resp-section-header">
        <div>
          <h1>{titre}</h1>
          <p>{description}</p>
        </div>
        <button
          type="button"
          className="resp-refresh-button"
          onClick={charger}
          disabled={chargement}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {chargement && <p role="status">Chargement des données…</p>}

      {!chargement && erreur && (
        <div className="resp-error" role="alert">
          <strong>Chargement impossible</strong>
          <p>{erreur}</p>
          <small>
            Vérifie que la route PHP existe et que le responsable est autorisé
            à consulter ces données.
          </small>
        </div>
      )}

      {!chargement && !erreur && lignes.length === 0 && (
        <div className="resp-empty">
          <h2>Aucune donnée disponible</h2>
          <p>Aucun enregistrement n’a été retourné par le backend.</p>
        </div>
      )}

      {!chargement && !erreur && lignes.length > 0 && (
        <div className="resp-table-wrapper">
          <table className="resp-table">
            <thead>
              <tr>
                {colonnes.map((nom) => (
                  <th key={nom}>{nom.replaceAll('_', ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lignes.map((ligne, index) => (
                <tr key={ligne.id ?? index}>
                  {colonnes.map((nom) => (
                    <td key={nom}>{afficherValeur(ligne[nom])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
