<?php
declare(strict_types=1);

/*
 * MONDOBIMBI — Fonctions communes de l'espace chauffeur.
 * bootstrap.php est déjà chargé par index.php.
 */

/**
 * Vérifie que l'utilisateur connecté possède le rôle chauffeur.
 */
function chauffeur_user(): array
{
    return require_role('chauffeur');
}

/**
 * Récupère les identifiants des trajets attribués au chauffeur.
 */
function chauffeur_trajet_ids(array $user): array
{
    $rows = q(
        'SELECT id FROM trajets WHERE chauffeur_id = ?',
        [(int) $user['id']]
    )->fetchAll(PDO::FETCH_COLUMN);

    return array_values(array_unique(array_filter(
        array_map('intval', $rows),
        static fn(int $id): bool => $id > 0
    )));
}

/**
 * Réponse JSON.
 */
function chauffeur_json(array $data, int $status = 200): never
{
    out($data, $status);
}

/**
 * Méthode HTTP actuelle.
 */
function chauffeur_method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

/**
 * Lecture des données JSON.
 */
function chauffeur_input(): array
{
    $raw = file_get_contents('php://input');

    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        fail('Données JSON invalides.', 400);
    }

    return $data;
}

/**
 * Vérifie qu'un trajet appartient bien au chauffeur connecté.
 */
function chauffeur_check_trajet(
    PDO $pdo,
    int $trajetId,
    array $user
): array {
    if ($trajetId <= 0) {
        fail('Identifiant du trajet invalide.', 422);
    }

    $stmt = $pdo->prepare(
        'SELECT * FROM trajets
         WHERE id = ? AND chauffeur_id = ?
         LIMIT 1'
    );

    $stmt->execute([
        $trajetId,
        (int) $user['id']
    ]);

    $trajet = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$trajet) {
        fail('Trajet introuvable ou non autorisé.', 403);
    }

    return $trajet;
}

/**
 * Récupère le bus associé au chauffeur.
 */
function chauffeur_mon_bus(PDO $pdo, array $user): ?array
{
    $stmt = $pdo->prepare(
        'SELECT DISTINCT b.*
         FROM bus b
         INNER JOIN trajets t ON t.bus_id = b.id
         WHERE t.chauffeur_id = ?
         LIMIT 1'
    );

    $stmt->execute([(int) $user['id']]);

    $bus = $stmt->fetch(PDO::FETCH_ASSOC);

    return $bus ?: null;
}
