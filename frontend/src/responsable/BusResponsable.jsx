
import ResponsableListe from './ResponsableListe'

export default function BusResponsable() {
  return (
    <ResponsableListe
      titre="Mes bus"
      description="Consulter les bus autorisés pour votre compte."
      endpoint="/bus"
      cle="bus"
    />
  )
}
