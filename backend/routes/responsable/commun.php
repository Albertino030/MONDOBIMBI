<?php
declare(strict_types=1);

/**
 * Fonctions communes aux routes du responsable de bus.
 * Nécessite backend/bootstrap.php déjà chargé.
 */

function resp_user(): array
{
    static $user = null;

    if ($user === null) {
        $user = require_role('responsable_bus');
    }

    return $user;
}

function resp_bus_ids(array $user): array
{
    $ids = my_bus_ids($user);

    if (!is_array($ids)) {
        return [];
    }

    $ids = array_values(array_unique(array_filter(
        array_map('intval', $ids),
        static fn (int $id): bool => $id > 0
    )));

    return $ids;
}

function resp_in_clause(array $ids): string
{
    if ($ids === []) {
        return '(0)';
    }

    return '(' . implode(',', array_map('intval', $ids)) . ')';
}

function resp_json(array $data, int $status = 200): never
{
    out($data, $status);
}

function resp_method(): string
{
    return strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
}

function resp_input(): array
{
    $raw = file_get_contents('php://input');

    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        fail('Corps JSON invalide.', 400);
    }

    return $data;
}

function resp_check_bus(PDO $pdo, int $busId, array $ids): void
{
    if ($busId <= 0 || !in_array($busId, $ids, true)) {
        fail('Bus introuvable ou non autorisé.', 403);
    }

    $stmt = $pdo->prepare('SELECT id FROM bus WHERE id = ? LIMIT 1');
    $stmt->execute([$busId]);

    if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
        fail('Bus introuvable.', 404);
    }
}
