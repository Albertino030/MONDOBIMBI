<?php
declare(strict_types=1);

/**
 * MONDOBIMBI - Gestion des trajets du chauffeur
 * Route : GET /api/chauffeur/trajet
 */

function chauffeur_trajet(PDO $pdo, array $u): never
{
    if (chauffeur_method() !== 'GET') {
        fail('Méthode non autorisée.', 405);
    }

    $chauffeurId = (int) ($u['id'] ?? 0);

    if ($chauffeurId <= 0) {
        fail('Chauffeur non identifié.', 401);
    }

    /*
     * Récupération des trajets affectés au chauffeur.
     */
    $stmt = $pdo->prepare(
        "SELECT
            t.id,
            t.code,
            t.nom,
            t.sens,
            t.bus_id,
            t.chauffeur_id,
            t.heure_depart,
            t.heure_arrivee,
            t.jours,
            t.statut,
            t.depart_reel,
            t.arrivee_reelle,
            b.code AS bus_code,
            b.immatriculation,
            b.modele,
            b.capacite,
            b.etat AS bus_etat
         FROM trajets t
         LEFT JOIN bus b ON b.id = t.bus_id
         WHERE t.chauffeur_id = ?
         ORDER BY t.heure_depart ASC, t.id ASC"
    );

    $stmt->execute([$chauffeurId]);
    $trajets = $stmt->fetchAll(PDO::FETCH_ASSOC);

    /*
     * Récupération des arrêts de chaque trajet.
     * Les noms proviennent de la table arrets.
     */
    $stmtArrets = $pdo->prepare(
        "SELECT
            tp.id,
            tp.arret_id,
            tp.ordre,
            tp.heure_estimee,
            a.nom AS arret_nom
         FROM trajet_points tp
         INNER JOIN arrets a ON a.id = tp.arret_id
         WHERE tp.trajet_id = ?
         ORDER BY tp.ordre ASC"
    );

    foreach ($trajets as &$trajet) {
        $stmtArrets->execute([(int) $trajet['id']]);

        $trajet['arrets'] = $stmtArrets->fetchAll(PDO::FETCH_ASSOC);

        $trajet['depart'] = $trajet['arrets'][0]['arret_nom'] ?? null;

        $dernierArret = $trajet['arrets']
            ? end($trajet['arrets'])
            : null;

        $trajet['destination'] = $dernierArret['arret_nom'] ?? null;
    }

    unset($trajet);

    out([
        'ok' => true,
        'chauffeur' => [
            'id' => $chauffeurId,
            'nom' => $u['nom'] ?? '',
            'email' => $u['email'] ?? '',
        ],
        'total' => count($trajets),
        'trajets' => $trajets,
    ]);
}
