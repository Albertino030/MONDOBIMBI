
export default function ProfilResponsable({ user }) {
  const nom = [user?.prenom, user?.nom].filter(Boolean).join(' ')

  return (
    <section className="resp-panel resp-profile">
      <div>
        <h1>Mon profil</h1>
        <p>Informations du compte actuellement connecté.</p>
      </div>

      <dl>
        <div>
          <dt>Nom complet</dt>
          <dd>{nom || 'Non renseigné'}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user?.email || 'Non renseigné'}</dd>
        </div>
        <div>
          <dt>Rôle</dt>
          <dd>{user?.role || 'responsable_bus'}</dd>
        </div>
      </dl>

      <p className="resp-profile-note">
        Les informations affichées viennent de la session transmise par
        l’application. La modification du profil sera ajoutée après la
        vérification des routes PHP.
      </p>
    </section>
  )
}
