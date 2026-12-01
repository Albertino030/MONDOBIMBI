<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

/**
 * MONDOBIMBI ODV
 * Gestion des trajets de l'espace Responsable de bus.
 *
 * GET /api/responsable/trajets
 * PUT /api/responsable/trajets/{id}
 */

function responsable_trajets(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $methode = resp_method();

    if (empty($ids)) {
        resp_json([
            'ok' => true,
            'data' => [],
            'message' => 'Aucun bus ne vous est attribué.'
        ]);
        return;
    }

    $in = resp_in_clause($ids);

    /*
     * =====================================================
     * GET : LISTE DES TRAJETS ET DE LEURS ARRÊTS
     * =====================================================
     */
    if ($methode === 'GET') {

        $stmt = $pdo->query(
            "SELECT
                id,
                code,
                nom,
                sens,
                bus_id,
                chauffeur_id,
                receveur_id,
                heure_depart,
                heure_arrivee,
                jours,
                statut
             FROM trajets
             WHERE bus_id IN $in
             ORDER BY heure_depart ASC"
        );

        $trajets = $stmt->fetchAll(PDO::FETCH_ASSOC);

        $stmtPoints = $pdo->prepare(
            "SELECT
                tp.id,
                tp.arret_id,
                tp.ordre,
                tp.heure_estimee,
                a.nom AS nom_arret,
                a.adresse,
                a.latitude,
                a.longitude
             FROM trajet_points tp
             INNER JOIN arrets a ON a.id = tp.arret_id
             WHERE tp.trajet_id = ?
             ORDER BY tp.ordre ASC"
        );

        foreach ($trajets as &$trajet) {

            $stmtPoints->execute([(int)$trajet['id']]);

            $points = $stmtPoints->fetchAll(PDO::FETCH_ASSOC);

            $trajet['points'] = $points;

            // Premier arrêt : départ.
            $trajet['depart'] = !empty($points)
                ? $points[0]['nom_arret']
                : null;

            // Dernier arrêt : destination.
            $trajet['destination'] = !empty($points)
                ? $points[count($points) - 1]['nom_arret']
                : null;
        }

        unset($trajet);

        resp_json([
            'ok' => true,
            'total' => count($trajets),
            'data' => $trajets
        ]);

        return;
    }

    /*
     * =====================================================
     * PUT : MODIFICATION D'UN TRAJET
     * =====================================================
     */
    if ($methode === 'PUT') {

        $id = filter_var(
            $_GET['id'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (!$id || $id <= 0) {
            resp_json([
                'ok' => false,
                'message' => 'Identifiant du trajet invalide.'
            ], 400);
            return;
        }

        // Vérifier que le trajet appartient à un bus autorisé.
        $verification = $pdo->prepare(
            "SELECT id, bus_id
             FROM trajets
             WHERE id = ?
             AND bus_id IN $in
             LIMIT 1"
        );

        $verification->execute([(int)$id]);

        $ancien = $verification->fetch(PDO::FETCH_ASSOC);

        if (!$ancien) {
            resp_json([
                'ok' => false,
                'message' => 'Trajet introuvable ou accès non autorisé.'
            ], 404);
            return;
        }

        $input = resp_input();

        if (!is_array($input) || empty($input)) {
            resp_json([
                'ok' => false,
                'message' => 'Données de modification invalides.'
            ], 400);
            return;
        }

        // Seules les colonnes existantes sont modifiables.
        $champsAutorises = [
            'nom',
            'sens',
            'bus_id',
            'chauffeur_id',
            'receveur_id',
            'heure_depart',
            'heure_arrivee',
            'jours',
            'statut'
        ];

        $sets = [];
        $valeurs = [];

        foreach ($champsAutorises as $champ) {

            if (!array_key_exists($champ, $input)) {
                continue;
            }

            $valeur = $input[$champ];

            if (in_array($champ, ['bus_id', 'chauffeur_id', 'receveur_id'], true)) {

                if ($valeur === null || $valeur === '') {

                    if ($champ === 'bus_id') {
                        resp_json([
                            'ok' => false,
                            'message' => 'Le bus est obligatoire.'
                        ], 400);
                        return;
                    }

                    $valeur = null;

                } else {

                    $nombre = filter_var(
                        $valeur,
                        FILTER_VALIDATE_INT
                    );

                    if ($nombre === false || $nombre <= 0) {
                        resp_json([
                            'ok' => false,
                            'message' => "Valeur invalide pour {$champ}."
                        ], 400);
                        return;
                    }

                    $valeur = (int)$nombre;
                }
            }

            if ($champ === 'sens') {
                if (!in_array($valeur, ['aller', 'retour'], true)) {
                    resp_json([
                        'ok' => false,
                        'message' => 'Le sens doit être aller ou retour.'
                    ], 400);
                    return;
                }
            }

            if ($champ === 'nom' && trim((string)$valeur) === '') {
                resp_json([
                    'ok' => false,
                    'message' => 'Le nom du trajet est obligatoire.'
                ], 400);
                return;
            }

            if ($champ === 'bus_id' && !in_array((int)$valeur, array_map('intval', $ids), true)) {
                resp_json([
                    'ok' => false,
                    'message' => 'Vous ne pouvez pas affecter ce trajet à ce bus.'
                ], 403);
                return;
            }

            $sets[] = "`{$champ}` = ?";
            $valeurs[] = $valeur;
        }

        if (empty($sets)) {
            resp_json([
                'ok' => false,
                'message' => 'Aucune donnée autorisée à modifier.'
            ], 400);
            return;
        }

        $valeurs[] = (int)$id;

        $sql = "
            UPDATE trajets
            SET " . implode(', ', $sets) . "
            WHERE id = ?
        ";

        $update = $pdo->prepare($sql);
        $update->execute($valeurs);

        resp_json([
            'ok' => true,
            'message' => 'Trajet modifié avec succès.'
        ]);

        return;
    }

    /*
     * =====================================================
     * AUTRES MÉTHODES INTERDITES
     * =====================================================
     */
    resp_json([
        'ok' => false,
        'message' => 'Méthode non autorisée.'
    ], 405);
}
