
import { useEffect, useState } from 'react'
import { api } from '../api'

const CONFIGURATION = {
  eleves: {
    titre: 'Liste des élèves',
    description: 'Consulter les élèves pris en charge.',
    endpoint: '/eleves',
  },
  bus: {
    titre: 'Gestion des bus',
    description: 'Consulter les bus affectés au transport scolaire.',
    endpoint: '/bus',
  },
  trajets: {
    titre: 'Trajets scolaires',
    description: 'Consulter les trajets des bus.',
    endpoint: '/trajets',
  },
  presences: {
    titre: 'Présences',
    description: 'Consulter les enregistrements de montée et de descente.',
    endpoint: '/presences',
  },
  incidents: {
    titre: 'Incidents',
    description: 'Consulter les incidents signalés pendant le transport.',
    endpoint: '/incidents',
  },
  notifications: {
    titre: 'Notifications',
    description: 'Consulter les notifications disponibles.',
    endpoint: '/notifications',
  },
}

function extraireListe(resultat, section) {
  if (Array.isArray(resultat)) return resultat
  if (!resultat || typeof resultat !== 'object') return []

  const candidats = [
    resultat[section],
    resultat.data,
    resultat.items,
    resultat.resultats,
    resultat.results,
  ]

  for (const candidat of candidats) {
    if (Array.isArray(candidat)) return candidat

    if (candidat && typeof candidat === 'object') {
      const liste = candidat[section] || candidat.items
      if (Array.isArray(liste)) return liste
    }
  }

  return []
}

function valeurCellule(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') {
    return '—'
  }

  if (typeof valeur === 'object') {
    return JSON.stringify(valeur)
  }

  return String(valeur)
}

export default function ResponsableSection({ section }) {
  const configuration = CONFIGURATION[section]
  const [lignes, setLignes] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    let actif = true

    async function charger() {
      setChargement(true)
      setErreur('')
      setLignes([])

      if (!configuration) {
        setErreur('Cette page n’est pas configurée.')
        setChargement(false)
        return
      }

      try {
        const resultat = await api(configuration.endpoint)

        if (actif) {
          setLignes(extraireListe(resultat, section))
        }
      } catch (error) {
        if (actif) {
          setErreur(
            error.message ||
            `Impossible de charger les données : ${configuration.titre}.`
          )
        }
      } finally {
        if (actif) setChargement(false)
      }
    }

    charger()

    return () => {
      actif = false
    }
  }, [section])

  if (!configuration) {
    return (
      <section className="resp-panel">
        <h2>Page inconnue</h2>
        <p>La page demandée n’est pas configurée.</p>
      </section>
    )
  }

  const colonnes = lignes.length
    ? Object.keys(lignes[0]).filter((cle) => {
        return typeof lignes[0][cle] !== 'object' || lignes[0][cle] === null
      })
    : []

  return (
    <section className="resp-panel">
      <div className="resp-section-header">
        <div>
          <h2>{configuration.titre}</h2>
          <p>{configuration.description}</p>
        </div>

        <button
          type="button"
          className="resp-refresh-button"
          onClick={() => window.location.reload()}
        >
          ↻ Actualiser
        </button>
      </div>

      {chargement && (
        <div className="resp-empty">Chargement des données...</div>
      )}

      {!chargement && erreur && (
        <div className="resp-error" role="alert">
          <strong>Chargement impossible</strong>
          <p>{erreur}</p>
          <small>
            Vérifie que la route PHP correspondante existe et que le rôle
            responsable_bus est autorisé à y accéder.
          </small>
        </div>
      )}

      {!chargement && !erreur && lignes.length === 0 && (
        <div className="resp-empty">
          <div className="resp-empty-icon">▤</div>
          <h3>Aucune donnée disponible</h3>
          <p>Il n’y a aucune donnée à afficher pour le moment.</p>
        </div>
      )}

      {!chargement && !erreur && lignes.length > 0 && (
        <>
          <p className="resp-result-count">
            {lignes.length} enregistrement(s)
          </p>

          <div className="resp-table-wrapper">
            <table className="resp-table">
              <thead>
                <tr>
                  {colonnes.map((colonne) => (
                    <th key={colonne}>{colonne.replaceAll('_', ' ')}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {lignes.map((ligne, index) => (
                  <tr key={ligne.id ?? index}>
                    {colonnes.map((colonne) => (
                      <td key={colonne}>
                        {valeurCellule(ligne[colonne])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  )
}
