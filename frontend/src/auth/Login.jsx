
import { useState } from 'react'
import { api } from '../api'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [chargement, setChargement] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErreur('')
    setChargement(true)

    try {
      const data = await api('/login', {
        method: 'POST',
        body: {
          email,
          mot_de_passe: motDePasse,
        },
      })

      if (!data.utilisateur) {
        throw new Error('Informations de connexion invalides.')
      }

      onLogin(data.utilisateur)
    } catch (error) {
      setErreur(error.message || 'Connexion impossible.')
    } finally {
      setChargement(false)
    }
  }

  return (
    <main className="min-h-screen grid place-items-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-xl border-t-8 border-route bg-white p-7 shadow-lg"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold text-encre">
            MONDOBIMBI
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Gestion du transport scolaire
          </p>
        </div>

        <label className="block text-sm font-semibold">
          Adresse e-mail
          <input
            type="email"
            className="mt-2 w-full rounded-lg border p-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@mondobimbi.org"
            autoComplete="username"
            required
          />
        </label>

        <label className="block text-sm font-semibold">
          Mot de passe
          <input
            type="password"
            className="mt-2 w-full rounded-lg border p-3"
            value={motDePasse}
            onChange={(e) => setMotDePasse(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>

        {erreur && (
          <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={chargement}
          className="w-full rounded-lg bg-encre p-3 font-bold text-white disabled:opacity-60"
        >
          {chargement ? 'Connexion en cours...' : 'Se connecter'}
        </button>

        <p className="text-center text-xs text-gray-500">
          MONDOBIMBI ODV · Accès sécurisé
        </p>
      </form>
    </main>
  )
}
