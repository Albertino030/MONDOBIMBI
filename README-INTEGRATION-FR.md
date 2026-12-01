# Espace Receveur / Animateur MONDOBIMBI — intégration

Cette archive fournit un squelette fonctionnel de frontend et une route PHP à adapter. Elle ne remplace aucun fichier existant.

## 1. Copier les composants frontend
Copier `frontend/src/receveur/` dans `C:\wamp64\www\mondobimbi-complet-prisma\frontend\src\receveur\`.

Le composant `ReceveurLayout` attend les props :
- `utilisateur` : utilisateur connecté
- `onLogout` : fonction de déconnexion existante

## 2. Brancher dans App.jsx
Dans le composant racine existant, afficher `ReceveurLayout` seulement si le rôle connecté est `receveur` (et éventuellement `animateur` si ce rôle existe réellement). Exemple d'intégration à adapter à la structure réelle de App.jsx :

```jsx
import ReceveurLayout from "./receveur/ReceveurLayout";

// Dans le rendu, après récupération de l'utilisateur connecté :
if (utilisateur?.role === "receveur") {
  return <ReceveurLayout utilisateur={utilisateur} onLogout={handleLogout} />;
}
```

Ne remplacez pas App.jsx entièrement sans examiner sa logique d'authentification existante.

## 3. Brancher la route PHP
Copier `backend/routes/receveur.php` dans le backend. Cette route déclare `receveur_route(PDO $pdo, string $method, string $path)`, mais elle doit être appelée par le routeur existant dans `backend/index.php`.

Le routeur doit fournir :
- `$pdo = db()`
- `$method = $_SERVER['REQUEST_METHOD']`
- `$path` normalisé à partir du chemin après `/api/receveur`

Ne pas ajouter un second routeur ni modifier les règles CORS/session déjà présentes. Le routeur actuel doit conserver son contrôle CSRF pour les requêtes POST.

## 4. Vérifications obligatoires avant activation
1. Confirmer comment le backend stocke l'utilisateur connecté en session (`$_SESSION['utilisateur']` ou autre).
2. Confirmer le nom exact de la colonne matricule dans `eleves` (le code d'exemple suppose `matricule`).
3. Confirmer le schéma réel de `bus`, `trajets`, et la façon dont les receveurs sont affectés à un bus/ trajet.
4. Vérifier si une table incidents existe. L'endpoint incidents est volontairement désactivé (HTTP 501) tant que son schéma n'est pas confirmé.
5. Vérifier que le code de scan utilise des transactions et une règle robuste de doublon avant mise en production. Le code actuel est un squelette de départ, pas un système de transport validé en production.
6. Ne pas créer de compte utilisateur automatiquement lors de la création d'une fiche receveur.

## 5. Test
Lancer backend et frontend comme d'habitude. Tester d'abord avec un compte receveur non productif. Les appels API attendent des réponses JSON et `credentials: include`.
