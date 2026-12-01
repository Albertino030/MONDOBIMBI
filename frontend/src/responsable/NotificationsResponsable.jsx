
import ResponsableListe from './ResponsableListe'

export default function NotificationsResponsable() {
  return (
    <ResponsableListe
      titre="Notifications"
      description="Consulter les alertes et informations du système."
      endpoint="/notifications"
      cle="notifications"
    />
  )
}
