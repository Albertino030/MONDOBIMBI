
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Bus,
  Clock,
  Route,
  AlertCircle,
} from 'lucide-react'
import { api } from '../api'

const JOURS = [
  ['lun', 'Lundi'],
  ['mar', 'Mardi'],
  ['mer', 'Mercredi'],
  ['jeu', 'Jeudi'],
  ['ven', 'Vendredi'],
  ['sam', 'Samedi'],
  ['dim', 'Dimanche'],
]

const FORM_INITIAL = {
  nom: '',
  sens: 'aller',
  bus_id: '',
  chauffeur_id: '',
  receveur_id: '',
  heure_depart: '06:30',
  heure_arrivee: '07:30',
  jours: ['lun', 'mar', 'mer', 'jeu', 'ven'],
  statut: 'planifie',
}

const STATUTS = {
  planifie: 'Planifié',
  en_cours: 'En cours',
  suspendu: 'Suspendu',
  termine: 'Terminé',
}

export default function Trajets() {
  const [trajets, setTrajets] = useState([])
  const [bus, setBus] = useState([])
  const [chauffeurs, setChauffeurs] = useState([])
  const [receveurs, setReceveurs] = useState([])

  const [form, setForm] = useState(FORM_INITIAL)
  const [editionId, setEditionId] = useState(null)
  const [modalOuvert, setModalOuvert] = useState(false)

  const [recherche, setRecherche] = useState('')
  const [chargement, setChargement] = useState(true)
  const [enregistrement, setEnregistrement] = useState(false)
  const [erreur, setErreur] = useState('')
  const [message, setMessage] = useState('')

  const chargerDonnees = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const [liste, references] = await Promise.all([
        api('/trajets'),
        api('/trajets/referentiels'),
      ])

      setTrajets(liste.items || [])
      setBus(references.bus || [])
      setChauffeurs(references.chauffeurs || [])
      setReceveurs(references.receveurs || [])
    } catch (error) {
      setErreur(error.message || 'Impossible de charger les trajets.')
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    chargerDonnees()
  }, [chargerDonnees])

  const modifierChamp = (champ, valeur) => {
    setForm((ancien) => ({
      ...ancien,
      [champ]: valeur,
    }))
  }

  const changerJour = (jour) => {
    setForm((ancien) => {
      const existe = ancien.jours.includes(jour)

      return {
        ...ancien,
        jours: existe
          ? ancien.jours.filter((j) => j !== jour)
          : [...ancien.jours, jour],
      }
    })
  }

  const ouvrirCreation = () => {
    setEditionId(null)
    setForm(FORM_INITIAL)
    setErreur('')
    setMessage('')
    setModalOuvert(true)
  }

  const ouvrirEdition = (trajet) => {
    setEditionId(trajet.id)

    setForm({
      nom: trajet.nom || '',
      sens: trajet.sens || 'aller',
      bus_id: String(trajet.bus_id || ''),
      chauffeur_id: String(trajet.chauffeur_id || ''),
      receveur_id: String(trajet.receveur_id || ''),
      heure_depart: trajet.heure_depart || '',
      heure_arrivee: trajet.heure_arrivee || '',
      jours: String(trajet.jours || '')
        .split(',')
        .filter(Boolean),
      statut: trajet.statut || 'planifie',
    })

    setErreur('')
    setMessage('')
    setModalOuvert(true)
  }

  const enregistrerTrajet = async (event) => {
    event.preventDefault()
    setErreur('')
    setMessage('')

    if (!form.nom.trim()) {
      setErreur('Veuillez saisir le nom du trajet.')
      return
    }

    if (!form.bus_id || !form.chauffeur_id) {
      setErreur('Veuillez sélectionner un bus et un chauffeur.')
      return
    }

    if (form.jours.length === 0) {
      setErreur('Veuillez sélectionner au moins un jour.')
      return
    }

    if (form.heure_arrivee <= form.heure_depart) {
      setErreur('L’heure d’arrivée doit être après l’heure de départ.')
      return
    }

    const donnees = {
      ...form,
      bus_id: Number(form.bus_id),
      chauffeur_id: Number(form.chauffeur_id),
      receveur_id: form.receveur_id
        ? Number(form.receveur_id)
        : null,
      jours: form.jours.join(','),
    }

    setEnregistrement(true)

    try {
      if (editionId) {
        await api(`/trajets/${editionId}`, {
          method: 'PUT',
          body: donnees,
        })
        setMessage('Trajet modifié avec succès.')
      } else {
        await api('/trajets', {
          method: 'POST',
          body: donnees,
        })
        setMessage('Trajet créé avec succès.')
      }

      setModalOuvert(false)
      setForm(FORM_INITIAL)
      setEditionId(null)

      await chargerDonnees()
    } catch (error) {
      setErreur(error.message || 'Erreur pendant l’enregistrement.')
    } finally {
      setEnregistrement(false)
    }
  }

  const supprimerTrajet = async (trajet) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le trajet « ${trajet.nom} » ?`
    )

    if (!confirmation) return

    setErreur('')
    setMessage('')

    try {
      await api(`/trajets/${trajet.id}`, {
        method: 'DELETE',
      })

      setMessage('Trajet supprimé avec succès.')
      await chargerDonnees()
    } catch (error) {
      setErreur(error.message || 'Impossible de supprimer ce trajet.')
    }
  }

  const trajetsFiltres = trajets.filter((trajet) => {
    const terme = recherche.trim().toLowerCase()

    if (!terme) return true

    return [
      trajet.code,
      trajet.nom,
      trajet.bus_code,
      trajet.chauffeur_nom,
      trajet.receveur_nom,
      trajet.depart,
      trajet.destination,
    ].some((valeur) =>
      String(valeur || '').toLowerCase().includes(terme)
    )
  })

  const statistiques = [
    {
      label: 'Total trajets',
      valeur: trajets.length,
      couleur: 'text-slate-800',
    },
    {
      label: 'Planifiés',
      valeur: trajets.filter((t) => t.statut === 'planifie').length,
      couleur: 'text-amber-700',
    },
    {
      label: 'En cours',
      valeur: trajets.filter((t) => t.statut === 'en_cours').length,
      couleur: 'text-emerald-700',
    },
    {
      label: 'Suspendus',
      valeur: trajets.filter((t) => t.statut === 'suspendu').length,
      couleur: 'text-red-700',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Gestion des trajets
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Organisez les circuits, les horaires et les affectations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={chargerDonnees}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Actualiser
          </button>

          <button
            type="button"
            onClick={ouvrirCreation}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-500"
          >
            <Plus size={17} />
            Nouveau trajet
          </button>
        </div>
      </div>

      {erreur && !modalOuvert && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} />
          {erreur}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statistiques.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className={`mt-2 text-2xl font-bold ${stat.couleur}`}>
              {stat.valeur}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-slate-800">
              Liste des trajets
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {trajetsFiltres.length} trajet(s) affiché(s)
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={recherche}
              onChange={(event) => setRecherche(event.target.value)}
              placeholder="Rechercher un trajet..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Trajet</th>
                <th className="px-4 py-3">Circuit</th>
                <th className="px-4 py-3">Bus</th>
                <th className="px-4 py-3">Chauffeur</th>
                <th className="px-4 py-3">Horaire</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {chargement ? (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-500">
                    Chargement des trajets...
                  </td>
                </tr>
              ) : trajetsFiltres.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-500">
                    Aucun trajet trouvé.
                  </td>
                </tr>
              ) : (
                trajetsFiltres.map((trajet) => (
                  <tr key={trajet.id} className="hover:bg-amber-50/30">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-800">
                        {trajet.nom}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {trajet.code}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="text-slate-700">
                        {trajet.depart || 'Départ non défini'}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        → {trajet.destination || 'Destination non définie'}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Bus size={16} className="text-slate-400" />
                        <span>{trajet.bus_code || 'Non affecté'}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {trajet.chauffeur_nom
                        ? `${trajet.chauffeur_nom} ${trajet.chauffeur_prenom || ''}`
                        : 'Chauffeur non associé'}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-slate-700">
                        <Clock size={15} className="text-slate-400" />
                        {trajet.heure_depart || '--:--'}
                        {' - '}
                        {trajet.heure_arrivee || '--:--'}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {STATUTS[trajet.statut] || trajet.statut}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => ouvrirEdition(trajet)}
                          title="Modifier"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-amber-50 hover:text-amber-700"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => supprimerTrajet(trajet)}
                          title="Supprimer"
                          className="rounded-lg border border-slate-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOuvert && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {editionId ? 'Modifier le trajet' : 'Créer un trajet'}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Informations et affectations du circuit
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOuvert(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Fermer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={enregistrerTrajet} className="space-y-5 p-5">
              {erreur && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {erreur}
                </div>
              )}

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Nom du trajet *
                </label>
                <input
                  required
                  maxLength={120}
                  value={form.nom}
                  onChange={(e) => modifierChamp('nom', e.target.value)}
                  placeholder="Ex. Circuit du matin 1"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Sens du trajet *
                  </label>
                  <select
                    value={form.sens}
                    onChange={(e) => modifierChamp('sens', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    <option value="aller">Aller</option>
                    <option value="retour">Retour</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Statut *
                  </label>
                  <select
                    value={form.statut}
                    onChange={(e) => modifierChamp('statut', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    {Object.entries(STATUTS).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Bus *
                  </label>
                  <select
                    required
                    value={form.bus_id}
                    onChange={(e) => modifierChamp('bus_id', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    <option value="">Sélectionner un bus</option>
                    {bus.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.code} — {item.immatriculation}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Chauffeur *
                  </label>
                  <select
                    required
                    value={form.chauffeur_id}
                    onChange={(e) => modifierChamp('chauffeur_id', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    <option value="">Sélectionner un chauffeur</option>
                    {chauffeurs.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.nom} {item.prenom || ''} — {item.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Receveur
                </label>
                <select
                  value={form.receveur_id}
                  onChange={(e) => modifierChamp('receveur_id', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                >
                  <option value="">Aucun receveur</option>
                  {receveurs.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nom} {item.prenom || ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Heure de départ *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.heure_depart}
                    onChange={(e) => modifierChamp('heure_depart', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Heure d'arrivée *
                  </label>
                  <input
                    type="time"
                    required
                    value={form.heure_arrivee}
                    onChange={(e) => modifierChamp('heure_arrivee', e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Jours de circulation *
                </label>

                <div className="flex flex-wrap gap-2">
                  {JOURS.map(([value, label]) => (
                    <label
                      key={value}
                      className={`cursor-pointer rounded-lg border px-3 py-2 text-xs font-medium ${
                        form.jours.includes(value)
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={form.jours.includes(value)}
                        onChange={() => changerJour(value)}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-slate-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setModalOuvert(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={enregistrement}
                  className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-500 disabled:opacity-60"
                >
                  {enregistrement
                    ? 'Enregistrement...'
                    : editionId
                      ? 'Enregistrer les modifications'
                      : 'Créer le trajet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
