<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_eleves(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $stmt = $pdo->query(
        "SELECT DISTINCT e.id, e.matricule, e.nom, e.prenom,
                e.quartier_id, e.adresse, e.trajet_id,
                e.arret_id, e.statut, e.infos_securite
         FROM eleves e
         INNER JOIN trajets t ON t.id = e.trajet_id
         WHERE t.bus_id IN $in
         ORDER BY e.quartier_id, e.nom, e.prenom"
    );

    resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
