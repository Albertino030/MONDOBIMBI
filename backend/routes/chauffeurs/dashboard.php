<?php
declare(strict_types=1);

/**
 * MONDOBIMBI - Tableau de bord chauffeur
 * Route : GET /api/chauffeur/dashboard
 */

function chauffeur_dashboard(PDO $pdo, array $u): never
{
    if (chauffeur_method() !== 'GET') {
        fail('Méthode non autorisée.', 405);
    }

    $chauffeurId = (int) ($u['id'] ?? 0);

    if ($chauffeurId <= 0) {
        fail('Chauffeur non identifié.', 401);
    }

    $stmt = $pdo->prepare(
        "SELECT
            t.id,
            t.code,
            t.nom,
            t.sens,
            t.heure_depart,
            t.heure_arrivee,
            t.jours,
            t.statut,
            t.bus_id,
            b.code AS bus_code,
            b.immatriculation,
            b.modele,
            b.capacite,
            b.etat AS bus_etat
         FROM trajets t
         LEFT JOIN bus b ON b.id = t.bus_id
         WHERE t.chauffeur_id = ?
         ORDER BY t.heure_depart ASC"
    );

    $stmt->execute([$chauffeurId]);
    $trajets = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $bus = $trajets[0] ?? null;

    out([
        'ok' => true,
        'chauffeur' => [
            'id' => $chauffeurId,
            'nom' => $u['nom'] ?? '',
            'email' => $u['email'] ?? '',
        ],
        'bus' => $bus ? [
            'id' => $bus['bus_id'],
            'code' => $bus['bus_code'],
            'immatriculation' => $bus['immatriculation'],
            'modele' => $bus['modele'],
            'capacite' => $bus['capacite'],
            'etat' => $bus['bus_etat'],
        ] : null,
        'statistiques' => [
            'total_trajets' => count($trajets),
        ],
        'trajets' => $trajets,
    ]);
}
