
import { useCallback, useEffect, useState } from 'react'
import { UsersRound, BusFront, Route, ShieldAlert, RefreshCw } from 'lucide-react'
import { api } from '../api'

const indicateurs = [
  { titre: 'Élèves', clefs: ['eleves', 'total_eleves', 'nombre_eleves'], Icone: UsersRound },
  { titre: 'Bus', clefs: ['bus', 'total_bus', 'nombre_bus'], Icone: BusFront },
  { titre: 'Trajets', clefs: ['trajets', 'total_trajets', 'nombre_trajets'], Icone: Route },
  { titre: 'Incidents', clefs: ['incidents', 'total_incidents', 'nombre_incidents'], Icone: ShieldAlert },
]

function lireStatistique(data, clefs) {
  for (const objet of [data, data?.stats, data?.statistiques]) {
    if (!objet || typeof objet !== 'object') continue

    for (const cle of clefs) {
      const valeur = objet[cle]
      if (typeof valeur === 'number' || typeof valeur === 'string') return valeur
      if (Array.isArray(valeur)) return valeur.length
      if (valeur && typeof valeur.total === 'number') return valeur.total
    }
  }

  return '—'
}

export default function ResponsableDashboard({ user }) {
  const [stats, setStats] = useState(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')

  const charger = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const resultat = await api('/dashboard')
      setStats(resultat)
    } catch (e) {
      setErreur(e?.message || 'Impossible de charger les statistiques.')
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    charger()
  }, [charger])

  const nom = [user?.prenom, user?.nom].filter(Boolean).join(' ') || 'Responsable'

  return (
    <div className="resp-dashboard">
      <section className="resp-welcome">
        <div>
          <span className="resp-eyebrow">MONDOBIMBI / ESPACE RESPONSABLE</span>
          <h1>Bonjour, {nom} 👋</h1>
          <p>Suivez les bus, les trajets et la sécurité des élèves.</p>
          <button className="resp-primary-button" onClick={charger} disabled={chargement}>
            <RefreshCw size={17} />
            {chargement ? 'Chargement…' : 'Actualiser'}
          </button>
        </div>
        <BusFront className="resp-welcome-bus" size={78} />
      </section>

      {erreur && (
        <div className="resp-error" role="alert">
          <strong>Statistiques indisponibles</strong>
          <p>{erreur}</p>
          <p>Vérifie la route PHP et les autorisations du compte responsable.</p>
        </div>
      )}

      <section>
        <div className="resp-heading-row">
          <div>
            <h2>Vue d’ensemble</h2>
            <p>Indicateurs du transport scolaire</p>
          </div>
        </div>

        <div className="resp-stats-grid">
          {indicateurs.map(({ titre, clefs, Icone }) => (
            <article className="resp-stat-card" key={titre}>
              <div className="resp-stat-icon">
                <Icone size={24} />
              </div>
              <div className="resp-stat-body">
                <span>{titre}</span>
                <strong>{chargement ? '…' : lireStatistique(stats, clefs)}</strong>
                <small>Données reçues du système</small>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="resp-panel">
        <BusFront size={28} />
        <div>
          <h3>Suivi du transport</h3>
          <p>
            Consulte les bus, les trajets, les élèves, les présences,
            les incidents et les notifications depuis le menu.
          </p>
        </div>
      </section>
    </div>
  )
}
