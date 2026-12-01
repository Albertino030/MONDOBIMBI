<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_presences(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    $stmt = $pdo->query(
        "SELECT p.id, p.eleve_id, p.matricule_lu, p.bus_id,
                p.trajet_id, p.type, p.date_scan, p.heure_scan,
                p.utilisateur_id, p.resultat,
                e.nom AS eleve_nom, e.prenom AS eleve_prenom
         FROM presences p
         LEFT JOIN eleves e ON e.id = p.eleve_id
         WHERE p.bus_id IN $in
         ORDER BY p.date_scan DESC, p.heure_scan DESC
         LIMIT 500"
    );

    resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
