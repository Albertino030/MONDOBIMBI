
import { useEffect, useState } from 'react'
import {
  UsersRound,
  BusFront,
  UserRound,
  Users,
  Route,
  ShieldAlert,
  Plus,
  X,
  RefreshCw,
} from 'lucide-react'
import { api } from '../api'

const INDICATEURS = [
  { cle: 'eleves', titre: 'Élèves', icon: UsersRound },
  { cle: 'bus', titre: 'Bus', icon: BusFront },
  { cle: 'chauffeurs', titre: 'Chauffeurs', icon: UserRound },
  { cle: 'responsables', titre: 'Responsables', icon: Users },
  { cle: 'trajets_actifs', titre: 'Trajets actifs', icon: Route },
  { cle: 'incidents_ouverts', titre: 'Incidents ouverts', icon: ShieldAlert },
]

const STYLE = `
.admin-dashboard {
  color: #273449;
  font-family: "Segoe UI", Arial, sans-serif;
}
.admin-dashboard * { box-sizing: border-box; }

.admin-dashboard .dash-toolbar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
}

.admin-dashboard .dash-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 16px;
  color: #293449;
  background: #f8df83;
  border: 1px solid #efd36d;
  border-radius: 9px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.admin-dashboard .dash-button:hover { background: #f4d56b; }
.admin-dashboard .dash-button:disabled { opacity: .6; cursor: wait; }

.admin-dashboard .dash-refresh {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 0;
  color: #69778b;
  background: transparent;
  border: 0;
  font-size: 12px;
  cursor: pointer;
}
.admin-dashboard .dash-refresh:disabled {
  opacity: .5;
  cursor: wait;
}

.admin-dashboard .dash-section-title {
  margin: 0 0 18px;
  color: #24334a;
  font-size: 18px;
  font-weight: 700;
}

.admin-dashboard .dash-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
}
.admin-dashboard .dash-card {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 0;
  padding: 22px;
  background: #fff;
  border: 1px solid #edf0f4;
  border-radius: 13px;
  box-shadow: 0 4px 12px rgba(30,45,65,.025);
}
.admin-dashboard .dash-card-icon {
  display: grid;
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  place-items: center;
  color: #9b791b;
  background: #fff5d3;
  border-radius: 12px;
}
.admin-dashboard .dash-card:nth-child(2) .dash-card-icon {
  color: #3478c8;
  background: #edf5ff;
}
.admin-dashboard .dash-card:nth-child(3) .dash-card-icon {
  color: #29956b;
  background: #e8f8f0;
}
.admin-dashboard .dash-card:nth-child(4) .dash-card-icon {
  color: #875ac3;
  background: #f3edff;
}
.admin-dashboard .dash-card:nth-child(5) .dash-card-icon {
  color: #cf8b32;
  background: #fff3e1;
}
.admin-dashboard .dash-card:nth-child(6) .dash-card-icon {
  color: #d14d59;
  background: #ffedef;
}
.admin-dashboard .dash-card-label {
  margin: 0 0 8px;
  color: #7c899b;
  font-size: 12px;
}
.admin-dashboard .dash-card-value {
  margin: 0;
  color: #24334a;
  font-size: 27px;
  font-weight: 750;
}
.admin-dashboard .dash-notice {
  margin-top: 22px;
  padding: 18px 20px;
  background: #fffaf0;
  border: 1px solid #f5e9c5;
  border-radius: 12px;
  color: #77683c;
  font-size: 12px;
  line-height: 1.7;
}
.admin-dashboard .dash-error {
  margin-bottom: 18px;
  padding: 13px 15px;
  color: #b42332;
  background: #fff0f1;
  border: 1px solid #ffd9dd;
  border-radius: 9px;
  font-size: 12px;
}

.admin-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  background: rgba(20,32,49,.48);
  backdrop-filter: blur(3px);
}
.admin-modal {
  width: 100%;
  max-width: 520px;
  max-height: 90vh;
  overflow-y: auto;
  background: #fff;
  border: 1px solid #edf0f4;
  border-radius: 15px;
  box-shadow: 0 24px 70px rgba(20,32,49,.2);
}
.admin-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 22px;
  border-bottom: 1px solid #edf0f4;
}
.admin-modal-header h3 {
  margin: 0;
  color: #24334a;
  font-size: 18px;
}
.admin-modal-header p {
  margin: 6px 0 0;
  color: #8490a1;
  font-size: 12px;
}
.admin-modal-close {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  color: #64748b;
  background: #f5f6f8;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
}
.admin-modal-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 22px;
}
.admin-modal-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.admin-modal-field label {
  color: #475569;
  font-size: 12px;
  font-weight: 650;
}
.admin-modal-field input,
.admin-modal-field textarea {
  width: 100%;
  min-height: 42px;
  padding: 10px 12px;
  color: #263449;
  background: #fff;
  border: 1px solid #dfe5ed;
  border-radius: 8px;
  outline: none;
  font: inherit;
  font-size: 13px;
}
.admin-modal-field textarea {
  min-height: 75px;
  resize: vertical;
}
.admin-modal-field input:focus,
.admin-modal-field textarea:focus {
  border-color: #e4c45a;
  box-shadow: 0 0 0 3px rgba(246,216,111,.2);
}
.admin-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 5px;
}
.admin-modal-cancel,
.admin-modal-submit {
  min-height: 40px;
  padding: 0 15px;
  border-radius: 8px;
  cursor: pointer;
}
.admin-modal-cancel {
  color: #526075;
  background: #fff;
  border: 1px solid #dfe5ed;
}
.admin-modal-submit {
  color: #293449;
  background: #f8df83;
  border: 1px solid #efd36d;
  font-weight: 700;
}
@media(max-width: 900px) {
  .admin-dashboard .dash-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media(max-width: 560px) {
  .admin-dashboard .dash-cards {
    grid-template-columns: 1fr;
    gap: 11px;
  }
  .admin-dashboard .dash-card { padding: 16px; }
  .admin-modal-form { padding: 17px; }
}
`

const FORMULAIRE_VIDE = {
  nom: '',
  prenom: '',
  quartier: '',
  telephone: '',
  notes: '',
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(true)
  const [modalOuverte, setModalOuverte] = useState(false)
  const [formulaire, setFormulaire] = useState(FORMULAIRE_VIDE)

  async function chargerStats() {
    setChargement(true)
    setErreur('')

    try {
      const data = await api('/dashboard')
      setStats(data.stats ?? data)
    } catch (error) {
      setErreur(error?.message || 'Impossible de charger les statistiques.')
    } finally {
      setChargement(false)
    }
  }

  useEffect(() => {
    const id = 'mondobimbi-dashboard-styles'
    if (!document.getElementById(id)) {
      const style = document.createElement('style')
      style.id = id
      style.textContent = STYLE
      document.head.appendChild(style)
    }
  }, [])

  useEffect(() => {
    chargerStats()
  }, [])

  function modifierChamp(event) {
    const { name, value } = event.target
    setFormulaire((ancien) => ({ ...ancien, [name]: value }))
  }

  function fermerModal() {
    setModalOuverte(false)
    setFormulaire({ ...FORMULAIRE_VIDE })
  }

  function soumettreFormulaire(event) {
    event.preventDefault()

    // Pour le moment, ce formulaire est une maquette.
    // Il ne sauvegarde pas encore les données dans la base MySQL.
    window.alert(
      'Le formulaire est prêt, mais il doit encore être relié à la route PHP d’inscription.'
    )
    fermerModal()
  }

  return (
    <section className="admin-dashboard">
      <div className="dash-toolbar">
        <button
          type="button"
          className="dash-refresh"
          onClick={chargerStats}
          disabled={chargement}
        >
          <RefreshCw size={15} />
          Actualiser
        </button>

        <button
          type="button"
          className="dash-button"
          onClick={() => setModalOuverte(true)}
        >
          <Plus size={18} />
          Nouveau formulaire
        </button>
      </div>

      {erreur && (
        <div className="dash-error" role="alert">
          {erreur}
          <button
            type="button"
            className="dash-refresh"
            onClick={chargerStats}
          >
            <RefreshCw size={15} />
            Réessayer
          </button>
        </div>
      )}

      <h2 className="dash-section-title">Indicateurs clés</h2>

      <div className="dash-cards">
        {INDICATEURS.map(({ cle, titre, icon: Icon }) => (
          <article className="dash-card" key={cle}>
            <div className="dash-card-icon">
              <Icon size={23} />
            </div>
            <div>
              <p className="dash-card-label">{titre}</p>
              <p className="dash-card-value">
                {chargement ? '…' : (stats?.[cle] ?? 0)}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div className="dash-notice">
        <strong>MONDOBIMBI</strong> — Suivez les élèves, les bus, les
        chauffeurs, les responsables et les incidents depuis votre espace
        de gestion.
      </div>

      {modalOuverte && (
        <div
          className="admin-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) fermerModal()
          }}
        >
          <section
            className="admin-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-modal-title"
          >
            <header className="admin-modal-header">
              <div>
                <h3 id="admin-modal-title">Nouvelle inscription</h3>
                <p>Complétez les informations ci-dessous.</p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={fermerModal}
                aria-label="Fermer"
              >
                <X size={19} />
              </button>
            </header>

            <form className="admin-modal-form" onSubmit={soumettreFormulaire}>
              <div className="admin-modal-field">
                <label htmlFor="prenom">Prénom *</label>
                <input
                  id="prenom"
                  name="prenom"
                  value={formulaire.prenom}
                  onChange={modifierChamp}
                  required
                  placeholder="Prénom"
                />
              </div>

              <div className="admin-modal-field">
                <label htmlFor="nom">Nom *</label>
                <input
                  id="nom"
                  name="nom"
                  value={formulaire.nom}
                  onChange={modifierChamp}
                  required
                  placeholder="Nom"
                />
              </div>

              <div className="admin-modal-field">
                <label htmlFor="quartier">Quartier</label>
                <input
                  id="quartier"
                  name="quartier"
                  value={formulaire.quartier}
                  onChange={modifierChamp}
                  placeholder="Quartier de résidence"
                />
              </div>

              <div className="admin-modal-field">
                <label htmlFor="telephone">Téléphone</label>
                <input
                  id="telephone"
                  name="telephone"
                  type="tel"
                  value={formulaire.telephone}
                  onChange={modifierChamp}
                  placeholder="Numéro de téléphone"
                />
              </div>

              <div className="admin-modal-field">
                <label htmlFor="notes">Informations complémentaires</label>
                <textarea
                  id="notes"
                  name="notes"
                  value={formulaire.notes}
                  onChange={modifierChamp}
                  placeholder="Informations facultatives"
                />
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-modal-cancel"
                  onClick={fermerModal}
                >
                  Annuler
                </button>

                <button type="submit" className="admin-modal-submit">
                  Valider
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}
