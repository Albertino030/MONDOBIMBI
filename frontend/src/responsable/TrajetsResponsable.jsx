
import { useCallback, useEffect, useState } from 'react'
import {
  RefreshCw,
  Pencil,
  X,
  Save,
  BusFront,
  AlertCircle,
} from 'lucide-react'
import { api } from '../api'

const FORMULAIRE_INITIAL = {
  id: '',
  code: '',
  nom: '',
  sens: 'aller',
  bus_id: '',
  chauffeur_id: '',
  receveur_id: '',
  heure_depart: '',
  heure_arrivee: '',
  jours: '',
  statut: '',
}

function extraireListe(resultat) {
  if (Array.isArray(resultat)) return resultat
  if (!resultat || typeof resultat !== 'object') return []

  for (const valeur of [
    resultat.trajets,
    resultat.data,
    resultat.items,
    resultat.resultats,
  ]) {
    if (Array.isArray(valeur)) return valeur
  }

  return []
}

function afficher(valeur) {
  if (valeur === null || valeur === undefined || valeur === '') {
    return '—'
  }

  return String(valeur)
}

function obtenirDepart(trajet) {
  if (trajet.depart) return trajet.depart

  const points = trajet.points || []

  return points.length > 0
    ? points[0].nom_arret
    : null
}

function obtenirDestination(trajet) {
  if (trajet.destination) return trajet.destination

  const points = trajet.points || []

  return points.length > 0
    ? points[points.length - 1].nom_arret
    : null
}

export default function TrajetsResponsable() {
  const [trajets, setTrajets] = useState([])
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')
  const [edition, setEdition] = useState(false)
  const [enregistrement, setEnregistrement] = useState(false)
  const [formulaire, setFormulaire] = useState(FORMULAIRE_INITIAL)

  const chargerTrajets = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const resultat = await api('/responsable/trajets')
      setTrajets(extraireListe(resultat))
    } catch (e) {
      setErreur(e?.message || 'Impossible de charger les trajets.')
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    chargerTrajets()
  }, [chargerTrajets])

  function ouvrirEdition(trajet) {
    setMessage('')
    setErreur('')

    setFormulaire({
      id: trajet.id ?? '',
      code: trajet.code ?? '',
      nom: trajet.nom ?? '',
      sens: trajet.sens ?? 'aller',
      bus_id: trajet.bus_id ?? '',
      chauffeur_id: trajet.chauffeur_id ?? '',
      receveur_id: trajet.receveur_id ?? '',
      heure_depart: trajet.heure_depart ?? '',
      heure_arrivee: trajet.heure_arrivee ?? '',
      jours: Array.isArray(trajet.jours)
        ? trajet.jours.join(',')
        : trajet.jours ?? '',
      statut: trajet.statut ?? '',
    })

    setEdition(true)
  }

  function modifierChamp(e) {
    const { name, value } = e.target

    setFormulaire((ancien) => ({
      ...ancien,
      [name]: value,
    }))
  }

  async function enregistrer(e) {
    e.preventDefault()
    setErreur('')
    setMessage('')

    if (!formulaire.id || !formulaire.nom.trim()) {
      setErreur('Le nom du trajet est obligatoire.')
      return
    }

    if (!formulaire.bus_id) {
      setErreur('Veuillez renseigner le bus.')
      return
    }

    setEnregistrement(true)

    try {
      const donnees = {
        nom: formulaire.nom.trim(),
        sens: formulaire.sens,
        bus_id: formulaire.bus_id,
        chauffeur_id: formulaire.chauffeur_id || null,
        receveur_id: formulaire.receveur_id || null,
        heure_depart: formulaire.heure_depart,
        heure_arrivee: formulaire.heure_arrivee,
        jours: formulaire.jours,
        statut: formulaire.statut,
      }

      await api(
        `/responsable/trajets?id=${encodeURIComponent(formulaire.id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: donnees,
        }
      )

      setEdition(false)
      setMessage('Le trajet a été modifié avec succès.')

      await chargerTrajets()
    } catch (e) {
      setErreur(e?.message || 'Impossible de modifier le trajet.')
    } finally {
      setEnregistrement(false)
    }
  }

  return (
    <section className="resp-panel resp-list-page">

      <div className="resp-section-header">
        <div>
          <h1>Trajets scolaires</h1>
          <p>
            Consulter et modifier les trajets de votre bus.
          </p>
        </div>

        <button
          type="button"
          className="resp-refresh-button"
          onClick={chargerTrajets}
          disabled={chargement}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {message && (
        <div className="resp-success" role="status">
          {message}
        </div>
      )}

      {erreur && (
        <div className="resp-error" role="alert">
          <AlertCircle size={18} />
          <span>{erreur}</span>
        </div>
      )}

      {chargement ? (
        <p role="status">Chargement des trajets...</p>
      ) : trajets.length === 0 ? (
        <div className="resp-empty">
          <BusFront size={35} />
          <h2>Aucun trajet disponible</h2>
          <p>
            Aucun trajet n'a été retourné par le serveur.
          </p>
        </div>
      ) : (
        <div className="resp-table-wrapper">
          <table className="resp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Nom du trajet</th>
                <th>Sens</th>
                <th>Départ</th>
                <th>Destination</th>
                <th>Bus</th>
                <th>Chauffeur</th>
                <th>Heure départ</th>
                <th>Heure arrivée</th>
                <th>Jours</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {trajets.map((trajet) => (
                <tr key={trajet.id}>
                  <td>{afficher(trajet.code)}</td>
                  <td>{afficher(trajet.nom)}</td>
                  <td>
                    {trajet.sens === 'aller'
                      ? 'Aller'
                      : trajet.sens === 'retour'
                        ? 'Retour'
                        : afficher(trajet.sens)}
                  </td>
                  <td>{afficher(obtenirDepart(trajet))}</td>
                  <td>{afficher(obtenirDestination(trajet))}</td>
                  <td>{afficher(trajet.bus_id)}</td>
                  <td>{afficher(trajet.chauffeur_id)}</td>
                  <td>{afficher(trajet.heure_depart)}</td>
                  <td>{afficher(trajet.heure_arrivee)}</td>
                  <td>{afficher(trajet.jours)}</td>
                  <td>{afficher(trajet.statut)}</td>
                  <td>
                    <button
                      type="button"
                      className="resp-refresh-button"
                      onClick={() => ouvrirEdition(trajet)}
                    >
                      <Pencil size={15} />
                      Modifier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {edition && (
        <div className="resp-edit-overlay">
          <form
            className="resp-edit-form"
            onSubmit={enregistrer}
          >
            <div className="resp-section-header">
              <div>
                <h2>Modifier le trajet</h2>
                <p>
                  Modifiez les informations puis enregistrez.
                </p>
              </div>

              <button
                type="button"
                className="resp-refresh-button"
                onClick={() => setEdition(false)}
                disabled={enregistrement}
              >
                <X size={17} />
                Fermer
              </button>
            </div>

            <div className="resp-form-grid">

              <label>
                Code du trajet
                <input
                  value={formulaire.code}
                  readOnly
                />
              </label>

              <label>
                Nom du trajet
                <input
                  name="nom"
                  value={formulaire.nom}
                  onChange={modifierChamp}
                  required
                />
              </label>

              <label>
                Sens du trajet
                <select
                  name="sens"
                  value={formulaire.sens}
                  onChange={modifierChamp}
                  required
                >
                  <option value="aller">Aller</option>
                  <option value="retour">Retour</option>
                </select>
              </label>

              <label>
                Identifiant du bus
                <input
                  name="bus_id"
                  type="number"
                  min="1"
                  value={formulaire.bus_id}
                  onChange={modifierChamp}
                  required
                />
              </label>

              <label>
                Identifiant du chauffeur
                <input
                  name="chauffeur_id"
                  type="number"
                  min="1"
                  value={formulaire.chauffeur_id}
                  onChange={modifierChamp}
                />
              </label>

              <label>
                Identifiant du receveur
                <input
                  name="receveur_id"
                  type="number"
                  min="1"
                  value={formulaire.receveur_id}
                  onChange={modifierChamp}
                />
              </label>

              <label>
                Heure de départ
                <input
                  name="heure_depart"
                  type="time"
                  value={formulaire.heure_depart}
                  onChange={modifierChamp}
                />
              </label>

              <label>
                Heure d'arrivée
                <input
                  name="heure_arrivee"
                  type="time"
                  value={formulaire.heure_arrivee}
                  onChange={modifierChamp}
                />
              </label>

              <label className="resp-form-full">
                Jours de circulation
                <input
                  name="jours"
                  value={formulaire.jours}
                  onChange={modifierChamp}
                  placeholder="lun,mar,mer,jeu,ven"
                />
              </label>

              <label className="resp-form-full">
                Statut
                <select
                  name="statut"
                  value={formulaire.statut}
                  onChange={modifierChamp}
                >
                  <option value="planifie">Planifié</option>
                  <option value="en_cours">En cours</option>
                  <option value="termine">Terminé</option>
                  <option value="suspendu">Suspendu</option>
                </select>
              </label>

            </div>

            <p>
              Les arrêts du trajet sont gérés séparément.
              Leur modification n'est pas effectuée dans ce formulaire.
            </p>

            <div className="resp-form-actions">
              <button
                type="button"
                className="resp-refresh-button"
                onClick={() => setEdition(false)}
                disabled={enregistrement}
              >
                Annuler
              </button>

              <button
                type="submit"
                className="resp-save-button"
                disabled={enregistrement}
              >
                <Save size={17} />
                {enregistrement
                  ? 'Enregistrement...'
                  : 'Enregistrer'}
              </button>
            </div>

          </form>
        </div>
      )}

    </section>
  )
}
