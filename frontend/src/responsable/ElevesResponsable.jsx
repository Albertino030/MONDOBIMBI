
import ResponsableListe from './ResponsableListe'

export default function ElevesResponsable() {
  return (
    <ResponsableListe
      titre="Élèves"
      description="Consulter la liste des élèves autorisés."
      endpoint="/eleves"
      cle="eleves"
    />
  )
}
