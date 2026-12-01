<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_bus(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $stmt = $pdo->query(
        "SELECT id, code, immatriculation, capacite, etat,
                chauffeur_id, responsable_id
         FROM bus
         WHERE id IN $in
         ORDER BY code"
    );

    resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
