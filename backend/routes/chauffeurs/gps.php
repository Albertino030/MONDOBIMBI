<?php
declare(strict_types=1);

/**
 * MONDOBIMBI ODV
 * Enregistrement de la position GPS du chauffeur.
 *
 * POST /api/chauffeur/gps
 */

function chauffeur_gps(PDO $pdo, array $u): never
{
    if (chauffeur_method() !== 'POST') {
        fail('Méthode non autorisée.', 405);
    }

    $input = chauffeur_input();

    $trajetId = filter_var(
        $input['trajet_id'] ?? null,
        FILTER_VALIDATE_INT
    );

    if (!$trajetId || $trajetId <= 0) {
        fail('Veuillez sélectionner un trajet valide.', 422);
    }

    // Vérifier que le trajet appartient au chauffeur connecté.
    $trajet = chauffeur_check_trajet(
        $pdo,
        (int) $trajetId,
        $u
    );

    $busId = (int) ($trajet['bus_id'] ?? 0);

    if ($busId <= 0) {
        fail('Aucun bus n’est associé à ce trajet.', 422);
    }

    $latitude = filter_var(
        $input['latitude'] ?? null,
        FILTER_VALIDATE_FLOAT
    );

    $longitude = filter_var(
        $input['longitude'] ?? null,
        FILTER_VALIDATE_FLOAT
    );

    if (
        $latitude === false ||
        $longitude === false ||
        $latitude < -90 ||
        $latitude > 90 ||
        $longitude < -180 ||
        $longitude > 180
    ) {
        fail('Coordonnées GPS invalides.', 422);
    }

    $precision = $input['precision_m'] ?? null;
    $vitesse = $input['vitesse'] ?? null;

    if ($precision !== null && $precision !== '') {
        if (!is_numeric($precision) || (float) $precision < 0) {
            fail('Précision GPS invalide.', 422);
        }
        $precision = (float) $precision;
    } else {
        $precision = null;
    }

    if ($vitesse !== null && $vitesse !== '') {
        if (!is_numeric($vitesse) || (float) $vitesse < 0) {
            fail('Vitesse GPS invalide.', 422);
        }
        $vitesse = (float) $vitesse;
    } else {
        $vitesse = null;
    }

    $stmt = $pdo->prepare(
        'INSERT INTO positions_bus
            (bus_id, trajet_id, latitude, longitude,
             precision_m, vitesse, horodatage)
         VALUES (?, ?, ?, ?, ?, ?, NOW())'
    );

    $stmt->execute([
        $busId,
        (int) $trajetId,
        (float) $latitude,
        (float) $longitude,
        $precision,
        $vitesse
    ]);

    chauffeur_json([
        'ok' => true,
        'message' => 'Position GPS enregistrée.',
        'position' => [
            'bus_id' => $busId,
            'trajet_id' => (int) $trajetId,
            'latitude' => (float) $latitude,
            'longitude' => (float) $longitude
        ]
    ], 201);
}