<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_dashboard(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $bus = count($ids);

    $stmt = $pdo->query(
        "SELECT COUNT(*) FROM trajets
         WHERE bus_id IN $in AND statut IN ('en_cours', 'en cours')"
    );
    $trajetsActifs = (int) $stmt->fetchColumn();

    $stmt = $pdo->query(
        "SELECT COUNT(*) FROM incidents
         WHERE bus_id IN $in
         AND statut NOT IN ('resolu', 'résolu', 'ferme', 'fermé')"
    );
    $incidents = (int) $stmt->fetchColumn();

    $stmt = $pdo->query(
        "SELECT COUNT(*) FROM maintenances
         WHERE bus_id IN $in
         AND statut NOT IN ('terminee', 'terminée', 'resolue', 'résolue')"
    );
    $maintenances = (int) $stmt->fetchColumn();

    resp_json([
        'bus' => $bus,
        'trajets_actifs' => $trajetsActifs,
        'incidents_ouverts' => $incidents,
        'maintenances_ouvertes' => $maintenances
    ]);
}
