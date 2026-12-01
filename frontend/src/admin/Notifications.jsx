
import { useEffect, useState } from 'react'
import { api } from '../api'

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [erreur, setErreur] = useState('')

  async function charger() {
    try {
      const data = await api('/notifications')
      setNotifications(data.items ?? data.notifications ?? [])
      setErreur('')
    } catch (error) {
      setErreur(error.message)
    }
  }

  useEffect(() => {
    charger()
  }, [])

  async function marquerCommeLue(id) {
    try {
      await api(`/notifications/${id}/lu`, { method: 'POST' })
      await charger()
    } catch (error) {
      setErreur(error.message)
    }
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">Notifications</h2>

      {erreur && <p className="text-red-700">{erreur}</p>}

      {notifications.length === 0 && !erreur && (
        <p className="rounded-lg bg-white p-5 text-gray-500">
          Aucune notification disponible.
        </p>
      )}

      {notifications.map((notification) => {
        const lue = Boolean(
          notification.lu ??
          notification.est_lue ??
          notification.date_lecture
        )

        return (
          <article
            key={notification.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white p-4"
          >
            <div>
              <h3 className="font-semibold">
                {notification.titre ?? notification.type ?? 'Notification'}
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                {notification.message ?? notification.description ?? ''}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {notification.date_creation ?? ''}
              </p>
            </div>

            {!lue && (
              <button
                type="button"
                onClick={() => marquerCommeLue(notification.id)}
                className="rounded bg-encre px-3 py-2 text-sm text-white"
              >
                Marquer comme lue
              </button>
            )}

            {lue && (
              <span className="text-sm text-green-700">Lue</span>
            )}
          </article>
        )
      })}
    </section>
  )
}
