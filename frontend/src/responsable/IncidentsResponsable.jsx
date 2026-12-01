
import ResponsableListe from './ResponsableListe'

export default function IncidentsResponsable() {
  return (
    <ResponsableListe
      titre="Incidents"
      description="Consulter les problèmes signalés pendant le transport."
      endpoint="/incidents"
      cle="incidents"
    />
  )
}
