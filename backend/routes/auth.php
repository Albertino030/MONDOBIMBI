<?php

// Récupérer les colonnes réellement présentes dans la table.
$colonnes = q('SHOW COLUMNS FROM utilisateurs')
    ->fetchAll(PDO::FETCH_COLUMN);

$hasHash = in_array('mot_de_passe_hash', $colonnes, true);
$hasLegacy = in_array('mot_de_passe', $colonnes, true);
$hasPrenom = in_array('prenom', $colonnes, true);

if (!$hasHash && !$hasLegacy) {
    fail('Aucune colonne de mot de passe trouvée dans utilisateurs.', 500);
}

// LOGIN
if ($res === 'login' && $m === 'POST') {

    $b = body();
    $email = strtolower(trim((string)($b['email'] ?? '')));
    $pw = (string)($b['mot_de_passe'] ?? '');

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $pw === '') {
        fail('Identifiants invalides', 422);
    }

    $select = [
        'id',
        'nom',
        'email',
        'role',
        'statut'
    ];

    if ($hasPrenom) {
        $select[] = 'prenom';
    }

    if ($hasHash) {
        $select[] = 'mot_de_passe_hash AS mdp_hash';
    }

    if ($hasLegacy) {
        $select[] = 'mot_de_passe AS mdp_legacy';
    }

    $sql = 'SELECT ' . implode(', ', $select) .
           ' FROM utilisateurs WHERE email = ? LIMIT 1';

    $u = q($sql, [$email])->fetch(PDO::FETCH_ASSOC);

    if (!$u) {
        fail('Email ou mot de passe incorrect', 401);
    }

    // Tester les mots de passe enregistrés sous les deux formats.
    $stockes = [];

    if (!empty($u['mdp_hash'])) {
        $stockes[] = [
            'valeur' => (string)$u['mdp_hash'],
            'colonne' => $hasHash ? 'mot_de_passe_hash' : null
        ];
    }

    if (!empty($u['mdp_legacy'])) {
        $stockes[] = [
            'valeur' => (string)$u['mdp_legacy'],
            'colonne' => 'mot_de_passe'
        ];
    }

    $valide = false;
    $ancienTexte = false;
    $colonneUtilisee = null;

    foreach ($stockes as $stocke) {
        $valeur = $stocke['valeur'];

        if (password_verify($pw, $valeur)) {
            $valide = true;
            $colonneUtilisee = $stocke['colonne'];
            break;
        }

        // Compatibilité avec les anciens mots de passe en texte brut.
        if (hash_equals($valeur, $pw)) {
            $valide = true;
            $ancienTexte = true;
            $colonneUtilisee = $stocke['colonne'];
            break;
        }
    }

    if (!$valide) {
        fail('Email ou mot de passe incorrect', 401);
    }

    if ($u['statut'] !== 'actif') {
        fail('Compte non actif', 403);
    }

    // Convertir les anciens mots de passe en hash sécurisé.
    if ($ancienTexte) {
        $nouveauHash = password_hash($pw, PASSWORD_DEFAULT);

        if ($hasHash) {
            q(
                'UPDATE utilisateurs SET mot_de_passe_hash = ? WHERE id = ?',
                [$nouveauHash, $u['id']]
            );
        } elseif ($hasLegacy) {
            q(
                'UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?',
                [$nouveauHash, $u['id']]
            );
        }
    }

    session_regenerate_id(true);

    $_SESSION['user'] = [
        'id' => (int)$u['id'],
        'nom' => $u['nom'],
        'prenom' => $u['prenom'] ?? '',
        'email' => $u['email'],
        'role' => $u['role']
    ];

    audit((int)$u['id'], 'connexion');

    out(['utilisateur' => $_SESSION['user']]);
}

// LOGOUT
if ($res === 'logout' && $m === 'POST') {

    $u = current_user();

    if ($u) {
        audit((int)$u['id'], 'deconnexion');
    }

    $_SESSION = [];
    session_destroy();

    out(['ok' => true]);
}

// UTILISATEUR CONNECTÉ
if ($res === 'me' && $m === 'GET') {
    out(['utilisateur' => require_role()]);
}

// CHANGEMENT DE MOT DE PASSE
if ($res === 'mot-de-passe' && $m === 'POST') {

    $u = require_role();
    $b = body();

    $ancien = (string)($b['ancien'] ?? '');
    $nouveau = (string)($b['nouveau'] ?? '');

    if (strlen($nouveau) < 10) {
        fail('Mot de passe de 10 caractères minimum', 422);
    }

    $select = [];

    if ($hasHash) {
        $select[] = 'mot_de_passe_hash AS mdp_hash';
    }

    if ($hasLegacy) {
        $select[] = 'mot_de_passe AS mdp_legacy';
    }

    $row = q(
        'SELECT ' . implode(', ', $select) .
        ' FROM utilisateurs WHERE id = ?',
        [$u['id']]
    )->fetch(PDO::FETCH_ASSOC);

    $ancienValide = false;

    foreach (['mdp_hash', 'mdp_legacy'] as $champ) {
        $valeur = $row[$champ] ?? '';

        if ($valeur !== '' && (
            password_verify($ancien, $valeur) ||
            hash_equals((string)$valeur, $ancien)
        )) {
            $ancienValide = true;
            break;
        }
    }

    if (!$ancienValide) {
        fail('Ancien mot de passe incorrect', 403);
    }

    $hash = password_hash($nouveau, PASSWORD_DEFAULT);

    if ($hasHash) {
        q(
            'UPDATE utilisateurs SET mot_de_passe_hash = ? WHERE id = ?',
            [$hash, $u['id']]
        );
    } else {
        q(
            'UPDATE utilisateurs SET mot_de_passe = ? WHERE id = ?',
            [$hash, $u['id']]
        );
    }

    audit((int)$u['id'], 'changement_mdp');

    out(['ok' => true]);
}
