<?php
declare(strict_types=1);

// Gestion des comptes de connexion de MONDOBIMBI.
// La table utilisée est : utilisateurs.
// Cette route utilise les variables préparées par backend/index.php.

if (($res ?? '') !== 'utilisateurs') {
    return;
}

$rolesAdmin = ['administrateur'];
$admin = require_role(...$rolesAdmin);

// GET /api/utilisateurs
// Liste des comptes sans jamais renvoyer les mots de passe.
if ($m === 'GET' && $id === null) {
    $items = q(
        'SELECT id, nom, email, role, statut, fiche_id
         FROM utilisateurs
         ORDER BY nom'
    )->fetchAll();

    out(['items' => $items]);
}

// POST /api/utilisateurs
// Crée un compte de connexion, pas une fiche chauffeur/receveur.
if ($m === 'POST' && $id === null) {
    $b = body();

    $c = clean($b, [
        'nom' => '!str:120',
        'email' => '!str:190',
        'role' => '!enum:administrateur|responsable_bus|receveur|chauffeur',
        'fiche_id' => 'int',
    ], true);

    $email = strtolower(trim((string)$c['email']));
    $motDePasse = (string)($b['mot_de_passe'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('Adresse e-mail invalide.', 422);
    }

    if (strlen($motDePasse) < 10) {
        fail('Le mot de passe doit contenir au moins 10 caractères.', 422);
    }

    $existant = (int)q(
        'SELECT COUNT(*) FROM utilisateurs WHERE email = ?',
        [$email]
    )->fetchColumn();

    if ($existant > 0) {
        fail('Cette adresse e-mail est déjà utilisée.', 409);
    }

    q(
        'INSERT INTO utilisateurs
            (nom, email, mot_de_passe_hash, role, fiche_id)
         VALUES (?, ?, ?, ?, ?)',
        [
            trim((string)$c['nom']),
            $email,
            password_hash($motDePasse, PASSWORD_DEFAULT),
            $c['role'],
            $c['fiche_id'] ?? null,
        ]
    );

    $nouvelId = (int)db()->lastInsertId();

    audit($admin['id'], 'creation_compte', $email);

    out(['ok' => true, 'id' => $nouvelId], 201);
}

// PUT /api/utilisateurs/{id}
// Modifie le rôle et/ou le statut d'un compte.
if ($m === 'PUT' && $id !== null && ctype_digit((string)$id) && $act === null) {
    $compteId = (int)$id;

    $existant = q(
        'SELECT id, role, statut FROM utilisateurs WHERE id = ?',
        [$compteId]
    )->fetch();

    if (!$existant) {
        fail('Compte utilisateur introuvable.', 404);
    }

    $c = clean(body(), [
        'statut' => 'enum:actif|inactif|suspendu',
        'role' => 'enum:administrateur|responsable_bus|receveur|chauffeur',
        'fiche_id' => 'int',
    ], false);

    if (!$c) {
        fail('Aucune modification fournie.', 422);
    }

    if (
        $compteId === (int)$admin['id']
        && (
            (isset($c['statut']) && $c['statut'] !== 'actif')
            || (isset($c['role']) && $c['role'] !== 'administrateur')
        )
    ) {
        fail('Vous ne pouvez pas désactiver votre propre accès administrateur.', 409);
    }

    $champsAutorises = ['statut', 'role', 'fiche_id'];
    $sets = [];
    $valeurs = [];

    foreach ($c as $champ => $valeur) {
        if (!in_array($champ, $champsAutorises, true)) {
            continue;
        }

        $sets[] = "$champ = ?";
        $valeurs[] = $valeur;
    }

    if (!$sets) {
        fail('Aucune modification valide.', 422);
    }

    $valeurs[] = $compteId;

    q(
        'UPDATE utilisateurs SET ' . implode(', ', $sets) . ' WHERE id = ?',
        $valeurs
    );

    audit($admin['id'], 'modification_compte', (string)$compteId);

    out(['ok' => true]);
}

// POST /api/utilisateurs/{id}/reinitialiser
// Réinitialise le mot de passe du compte indiqué.
if (
    $m === 'POST'
    && $id !== null
    && ctype_digit((string)$id)
    && $act === 'reinitialiser'
) {
    $compteId = (int)$id;

    $existant = q(
        'SELECT id FROM utilisateurs WHERE id = ?',
        [$compteId]
    )->fetch();

    if (!$existant) {
        fail('Compte utilisateur introuvable.', 404);
    }

    $b = body();
    $motDePasse = (string)($b['mot_de_passe'] ?? '');

    if (strlen($motDePasse) < 10) {
        fail('Le mot de passe doit contenir au moins 10 caractères.', 422);
    }

    q(
        'UPDATE utilisateurs SET mot_de_passe_hash = ? WHERE id = ?',
        [password_hash($motDePasse, PASSWORD_DEFAULT), $compteId]
    );

    audit($admin['id'], 'reinitialisation_mdp', (string)$compteId);

    out(['ok' => true]);
}

fail('Méthode ou action non autorisée pour les comptes utilisateurs.', 405);