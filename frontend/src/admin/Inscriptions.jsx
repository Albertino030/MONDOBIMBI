
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  RefreshCw,
  Users,
  X,
  Pencil,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  UserPlus,
} from 'lucide-react'
import { api } from '../api'

const ROLES = [
  { value: 'administrateur', label: 'Administrateur' },
  { value: 'responsable_bus', label: 'Responsable de bus' },
  { value: 'receveur', label: 'Receveur / Animateur' },
  { value: 'chauffeur', label: 'Chauffeur' },
]

const STATUTS = [
  { value: 'actif', label: 'Actif' },
  { value: 'inactif', label: 'Inactif' },
  { value: 'suspendu', label: 'Suspendu' },
]

const champ =
  'w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100'

const boutonPrincipal =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50'

const boutonSecondaire =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50'

const FORMULAIRE_VIDE = {
  nom: '',
  email: '',
  role: 'receveur',
  mot_de_passe: '',
}

function Modal({ titre, description, icone: Icon, fermer, enfants, pied }) {
  useEffect(() => {
    function gererClavier(event) {
      if (event.key === 'Escape') fermer()
    }

    document.addEventListener('keydown', gererClavier)
    return () => document.removeEventListener('keydown', gererClavier)
  }, [fermer])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) fermer()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titre"
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Icon size={21} />
            </div>
            <div>
              <h2 id="modal-titre" className="text-lg font-bold text-slate-800">
                {titre}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{description}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={fermer}
            aria-label="Fermer la fenêtre"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        </header>

        <div className="px-5 py-5 sm:px-6">{enfants}</div>

        {pied && (
          <footer className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
            {pied}
          </footer>
        )}
      </section>
    </div>
  )
}

function Champ({ label, children, obligatoire = false }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {obligatoire && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

export default function Inscriptions() {
  const [utilisateurs, setUtilisateurs] = useState([])
  const [chargement, setChargement] = useState(true)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState('')
  const [succes, setSucces] = useState('')
  const [recherche, setRecherche] = useState('')
  const [filtreRole, setFiltreRole] = useState('tous')
  const [modal, setModal] = useState(null)

  const [formulaire, setFormulaire] = useState({ ...FORMULAIRE_VIDE })
  const [edition, setEdition] = useState({
    id: null,
    nom: '',
    role: 'receveur',
    statut: 'actif',
  })
  const [nouveauMotDePasse, setNouveauMotDePasse] = useState('')

  const chargerUtilisateurs = useCallback(async () => {
    setChargement(true)
    setErreur('')

    try {
      const data = await api('/utilisateurs')
      setUtilisateurs(Array.isArray(data.items) ? data.items : [])
    } catch (error) {
      setErreur(error.message || 'Impossible de charger les utilisateurs.')
    } finally {
      setChargement(false)
    }
  }, [])

  useEffect(() => {
    chargerUtilisateurs()
  }, [chargerUtilisateurs])

  function afficherMessage(message) {
    setErreur('')
    setSucces(message)
  }

  function fermerModal() {
    if (envoi) return
    setModal(null)
    setFormulaire({ ...FORMULAIRE_VIDE })
    setNouveauMotDePasse('')
  }

  function ouvrirCreation() {
    setErreur('')
    setSucces('')
    setFormulaire({ ...FORMULAIRE_VIDE })
    setModal('creation')
  }

  function ouvrirEdition(utilisateur) {
    setErreur('')
    setSucces('')
    setEdition({
      id: utilisateur.id,
      nom: utilisateur.nom ?? '',
      role: utilisateur.role ?? 'receveur',
      statut: utilisateur.statut ?? 'actif',
    })
    setModal('edition')
  }

  function ouvrirReinitialisation(utilisateur) {
    setErreur('')
    setSucces('')
    setEdition({
      id: utilisateur.id,
      nom: utilisateur.nom ?? '',
      role: utilisateur.role ?? 'receveur',
      statut: utilisateur.statut ?? 'actif',
    })
    setNouveauMotDePasse('')
    setModal('motdepasse')
  }

  function modifierFormulaire(event) {
    const { name, value } = event.target
    setFormulaire((ancien) => ({ ...ancien, [name]: value }))
  }

  async function creerCompte(event) {
    event.preventDefault()
    setErreur('')
    setSucces('')

    if (formulaire.mot_de_passe.length < 10) {
      setErreur('Le mot de passe doit contenir au moins 10 caractères.')
      return
    }

    setEnvoi(true)

    try {
      await api('/utilisateurs', {
        method: 'POST',
        body: formulaire,
      })

      setModal(null)
      setFormulaire({ ...FORMULAIRE_VIDE })
      afficherMessage('Le compte utilisateur a été créé avec succès.')
      await chargerUtilisateurs()
    } catch (error) {
      setErreur(error.message || 'La création du compte a échoué.')
    } finally {
      setEnvoi(false)
    }
  }

  async function enregistrerEdition(event) {
    event.preventDefault()
    setErreur('')
    setSucces('')
    setEnvoi(true)

    try {
      await api(`/utilisateurs/${edition.id}`, {
        method: 'PUT',
        body: {
          role: edition.role,
          statut: edition.statut,
        },
      })

      setModal(null)
      afficherMessage('Le compte utilisateur a été modifié.')
      await chargerUtilisateurs()
    } catch (error) {
      setErreur(error.message || 'La modification du compte a échoué.')
    } finally {
      setEnvoi(false)
    }
  }

  async function enregistrerMotDePasse(event) {
    event.preventDefault()
    setErreur('')
    setSucces('')

    if (nouveauMotDePasse.length < 10) {
      setErreur('Le mot de passe doit contenir au moins 10 caractères.')
      return
    }

    setEnvoi(true)

    try {
      await api(`/utilisateurs/${edition.id}/reinitialiser`, {
        method: 'POST',
        body: { mot_de_passe: nouveauMotDePasse },
      })

      setModal(null)
      setNouveauMotDePasse('')
      afficherMessage(`Mot de passe réinitialisé pour ${edition.nom}.`)
    } catch (error) {
      setErreur(error.message || 'La réinitialisation a échoué.')
    } finally {
      setEnvoi(false)
    }
  }

  function libelleRole(role) {
    return ROLES.find((item) => item.value === role)?.label ?? role
  }

  function libelleStatut(statut) {
    return STATUTS.find((item) => item.value === statut)?.label ?? statut
  }

  const utilisateursFiltres = utilisateurs.filter((utilisateur) => {
    const texte = recherche.trim().toLowerCase()
    const correspondRecherche =
      !texte ||
      [utilisateur.nom, utilisateur.email, utilisateur.id]
        .some((valeur) => String(valeur ?? '').toLowerCase().includes(texte))

    const correspondRole =
      filtreRole === 'tous' || utilisateur.role === filtreRole

    return correspondRecherche && correspondRole
  })

  const nombreActifs = utilisateurs.filter(
    (utilisateur) => utilisateur.statut === 'actif',
  ).length

  return (
    <section className="space-y-6 text-slate-800">
      {/* En-tête */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">
            Gestion des comptes
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Gérez les accès des utilisateurs de MONDOBIMBI.
          </p>
        </div>

        <button
          type="button"
          onClick={ouvrirCreation}
          className={boutonPrincipal}
        >
          <Plus size={18} />
          Créer un compte
        </button>
      </div>

      {/* Messages */}
      {erreur && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <span>{erreur}</span>
          <button
            type="button"
            className="ml-auto text-red-700 underline"
            onClick={() => setErreur('')}
          >
            Fermer
          </button>
        </div>
      )}

      {succes && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <span>{succes}</span>
          <button
            type="button"
            className="ml-auto underline"
            onClick={() => setSucces('')}
          >
            Fermer
          </button>
        </div>
      )}

      {/* Indicateurs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Users size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total des comptes</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {chargement ? '…' : utilisateurs.length}
            </p>
          </div>
        </article>

        <article className="flex items-center gap-4 rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <ShieldCheck size={23} />
          </div>
          <div>
            <p className="text-sm text-slate-500">Comptes actifs</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">
              {chargement ? '…' : nombreActifs}
            </p>
          </div>
        </article>
      </div>

      {/* Tableau des comptes */}
      <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800">Comptes utilisateurs</h2>
              <p className="mt-1 text-sm text-slate-500">
                {utilisateursFiltres.length} compte(s) affiché(s)
              </p>
            </div>

            <button
              type="button"
              onClick={chargerUtilisateurs}
              disabled={chargement}
              className={boutonSecondaire}
            >
              <RefreshCw
                size={15}
                className={chargement ? 'animate-spin' : ''}
              />
              Actualiser
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
                placeholder="Rechercher un nom, un e-mail..."
                aria-label="Rechercher un compte"
                className={`${champ} pl-10`}
              />
            </div>

            <select
              value={filtreRole}
              onChange={(event) => setFiltreRole(event.target.value)}
              aria-label="Filtrer par rôle"
              className={champ}
            >
              <option value="tous">Tous les rôles</option>
              {ROLES.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {chargement ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Chargement des comptes...
          </div>
        ) : utilisateursFiltres.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <Users size={23} />
            </div>
            <p className="font-semibold text-slate-700">
              Aucun compte trouvé
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Modifiez votre recherche ou créez un nouveau compte.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Utilisateur</th>
                  <th className="px-4 py-4 font-semibold">Rôle</th>
                  <th className="px-4 py-4 font-semibold">Statut</th>
                  <th className="px-5 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {utilisateursFiltres.map((utilisateur) => (
                  <tr key={utilisateur.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 font-bold text-amber-900">
                          {(utilisateur.nom || '?').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {utilisateur.nom}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {utilisateur.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700">
                        {libelleRole(utilisateur.role)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                          utilisateur.statut === 'actif'
                            ? 'bg-emerald-50 text-emerald-700'
                            : utilisateur.statut === 'suspendu'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {libelleStatut(utilisateur.statut)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          title="Modifier le compte"
                          aria-label={`Modifier ${utilisateur.nom}`}
                          onClick={() => ouvrirEdition(utilisateur)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Réinitialiser le mot de passe"
                          aria-label={`Réinitialiser le mot de passe de ${utilisateur.nom}`}
                          onClick={() => ouvrirReinitialisation(utilisateur)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                        >
                          <KeyRound size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de création */}
      {modal === 'creation' && (
        <Modal
          titre="Créer un compte"
          description="Renseignez les informations de connexion."
          icone={UserPlus}
          fermer={fermerModal}
          pied={
            <>
              <button
                type="button"
                className={boutonSecondaire}
                onClick={fermerModal}
                disabled={envoi}
              >
                Annuler
              </button>
              <button
                type="submit"
                form="form-creation"
                className={boutonPrincipal}
                disabled={envoi}
              >
                {envoi ? 'Création...' : 'Créer le compte'}
              </button>
            </>
          }
          enfants={
            <form
              id="form-creation"
              onSubmit={creerCompte}
              className="space-y-4"
            >
              <Champ label="Nom complet" obligatoire>
                <input
                  name="nom"
                  value={formulaire.nom}
                  onChange={modifierFormulaire}
                  className={champ}
                  placeholder="Nom et prénom"
                  maxLength={120}
                  autoComplete="name"
                  required
                />
              </Champ>

              <Champ label="Adresse e-mail" obligatoire>
                <input
                  name="email"
                  type="email"
                  value={formulaire.email}
                  onChange={modifierFormulaire}
                  className={champ}
                  placeholder="utilisateur@exemple.com"
                  maxLength={190}
                  autoComplete="email"
                  required
                />
              </Champ>

              <Champ label="Rôle" obligatoire>
                <select
                  name="role"
                  value={formulaire.role}
                  onChange={modifierFormulaire}
                  className={champ}
                  required
                >
                  {ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </Champ>

              <Champ label="Mot de passe initial" obligatoire>
                <input
                  name="mot_de_passe"
                  type="password"
                  value={formulaire.mot_de_passe}
                  onChange={modifierFormulaire}
                  className={champ}
                  placeholder="10 caractères minimum"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </Champ>

              <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                La création d'un compte de connexion est indépendante de la
                création d'une fiche chauffeur, receveur ou responsable.
              </p>
            </form>
          }
        />
      )}

      {/* Modal de modification */}
      {modal === 'edition' && (
        <Modal
          titre="Modifier le compte"
          description={`Modification des accès de ${edition.nom}.`}
          icone={Pencil}
          fermer={fermerModal}
          pied={
            <>
              <button
                type="button"
                className={boutonSecondaire}
                onClick={fermerModal}
                disabled={envoi}
              >
                Annuler
              </button>
              <button
                type="submit"
                form="form-edition"
                className={boutonPrincipal}
                disabled={envoi}
              >
                {envoi ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </>
          }
          enfants={
            <form
              id="form-edition"
              onSubmit={enregistrerEdition}
              className="space-y-4"
            >
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Compte concerné</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {edition.nom}
                </p>
              </div>

              <Champ label="Rôle" obligatoire>
                <select
                  value={edition.role}
                  onChange={(event) =>
                    setEdition((ancien) => ({
                      ...ancien,
                      role: event.target.value,
                    }))
                  }
                  className={champ}
                  required
                >
                  {ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </Champ>

              <Champ label="Statut du compte" obligatoire>
                <select
                  value={edition.statut}
                  onChange={(event) =>
                    setEdition((ancien) => ({
                      ...ancien,
                      statut: event.target.value,
                    }))
                  }
                  className={champ}
                  required
                >
                  {STATUTS.map((statut) => (
                    <option key={statut.value} value={statut.value}>
                      {statut.label}
                    </option>
                  ))}
                </select>
              </Champ>
            </form>
          }
        />
      )}

      {/* Modal de réinitialisation */}
      {modal === 'motdepasse' && (
        <Modal
          titre="Réinitialiser le mot de passe"
          description={`Définissez un nouveau mot de passe pour ${edition.nom}.`}
          icone={KeyRound}
          fermer={fermerModal}
          pied={
            <>
              <button
                type="button"
                className={boutonSecondaire}
                onClick={fermerModal}
                disabled={envoi}
              >
                Annuler
              </button>
              <button
                type="submit"
                form="form-motdepasse"
                className={boutonPrincipal}
                disabled={envoi}
              >
                {envoi ? 'Réinitialisation...' : 'Confirmer'}
              </button>
            </>
          }
          enfants={
            <form
              id="form-motdepasse"
              onSubmit={enregistrerMotDePasse}
              className="space-y-4"
            >
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                Le nouveau mot de passe remplacera celui actuellement utilisé
                par ce compte.
              </div>

              <Champ label="Nouveau mot de passe" obligatoire>
                <input
                  type="password"
                  value={nouveauMotDePasse}
                  onChange={(event) =>
                    setNouveauMotDePasse(event.target.value)
                  }
                  className={champ}
                  placeholder="10 caractères minimum"
                  minLength={10}
                  autoComplete="new-password"
                  required
                />
              </Champ>
            </form>
          }
        />
      )}
    </section>
  )
}
