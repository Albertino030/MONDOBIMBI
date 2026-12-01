<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_rapports(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $stmt = $pdo->query(
        "SELECT COUNT(*) AS total_trajets
         FROM trajets
         WHERE bus_id IN $in"
    );
    $totalTrajets = (int) $stmt->fetchColumn();

    $stmt = $pdo->query(
        "SELECT COUNT(*) AS total_presences
         FROM presences
         WHERE bus_id IN $in"
    );
    $totalPresences = (int) $stmt->fetchColumn();

    $stmt = $pdo->query(
        "SELECT COUNT(*) AS total_incidents
         FROM incidents
         WHERE bus_id IN $in"
    );
    $totalIncidents = (int) $stmt->fetchColumn();

    $stmt = $pdo->query(
        "SELECT type, COUNT(*) AS total
         FROM presences
         WHERE bus_id IN $in
         GROUP BY type
         ORDER BY type"
    );

    resp_json([
        'total_trajets' => $totalTrajets,
        'total_presences' => $totalPresences,
        'total_incidents' => $totalIncidents,
        'presences_par_type' => $stmt->fetchAll(PDO::FETCH_ASSOC)
    ]);
}
