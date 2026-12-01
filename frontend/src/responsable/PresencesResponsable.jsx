
import ResponsableListe from './ResponsableListe'

export default function PresencesResponsable() {
  return (
    <ResponsableListe
      titre="Présences"
      description="Consulter les montées et les descentes des élèves."
      endpoint="/presences"
      cle="presences"
    />
  )
}
