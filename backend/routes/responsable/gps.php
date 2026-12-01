<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_gps(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $stmt = $pdo->query(
        "SELECT p.id, p.bus_id, p.latitude, p.longitude,
                p.vitesse, p.horodatage,
                b.code, b.immatriculation
         FROM positions_bus p
         INNER JOIN (
             SELECT bus_id, MAX(id) AS dernier_id
             FROM positions_bus
             WHERE bus_id IN $in
             GROUP BY bus_id
         ) derniere ON derniere.dernier_id = p.id
         INNER JOIN bus b ON b.id = p.bus_id
         ORDER BY p.horodatage DESC"
    );

    resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
