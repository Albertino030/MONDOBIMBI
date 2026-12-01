<?php
declare(strict_types=1);

/**
 * MONDOBIMBI ODV
 * Gestion des trajets, arrêts et positions GPS.
 * Compatible avec le schéma réel de gestion_bus_scolaire.
 */

$A = ['administrateur'];
$AR = ['administrateur', 'responsable_bus'];

/* -------------------------------------------------------
   OUTILS INTERNES DU MODULE
------------------------------------------------------- */

function transport_jours($jours): string
{
    $autorises = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

    if (is_array($jours)) {
        $jours = implode(',', $jours);
    }

    $liste = array_filter(array_map('trim', explode(',', (string)$jours)));
    $liste = array_values(array_unique($liste));

    foreach ($liste as $jour) {
        if (!in_array($jour, $autorises, true)) {
            fail('Un ou plusieurs jours sont invalides.', 422);
        }
    }

    return implode(',', $liste);
}

function transport_heure($heure, string $champ): ?string
{
    if ($heure === null || $heure === '') {
        return null;
    }

    $heure = trim((string)$heure);

    if (!preg_match('/^(?:[01]\d|2[0-3]):[0-5]\d$/', $heure)) {
        fail("L'heure « $champ » est invalide. Format attendu : HH:MM.", 422);
    }

    return $heure;
}

function transport_code(): string
{
    return 'TRJ-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(3)));
}

function transport_verifier_references(array $data): void
{
    $busId = (int)($data['bus_id'] ?? 0);
    $chauffeurId = (int)($data['chauffeur_id'] ?? 0);
    $receveurId = (int)($data['receveur_id'] ?? 0);

    if ($busId <= 0 || !q('SELECT id FROM bus WHERE id=? AND bloque=0 LIMIT 1', [$busId])->fetchColumn()) {
        fail('Veuillez sélectionner un bus disponible.', 422);
    }

    if ($chauffeurId <= 0 || !q(
        "SELECT id FROM utilisateurs WHERE id=? AND role='chauffeur' AND statut='actif' LIMIT 1",
        [$chauffeurId]
    )->fetchColumn()) {
        fail('Le chauffeur sélectionné est introuvable ou inactif.', 422);
    }

    if ($receveurId > 0 && !q(
        "SELECT id FROM personnels WHERE id=? AND fonction='receveur' AND statut='actif' LIMIT 1",
        [$receveurId]
    )->fetchColumn()) {
        fail('Le receveur sélectionné est introuvable ou inactif.', 422);
    }
}

function transport_valider_conflit(array $data, ?int $id = null): void
{
    if (($data['statut'] ?? '') !== 'planifie' && ($data['statut'] ?? '') !== 'en_cours') {
        return;
    }

    $debut = $data['heure_depart'] ?? null;
    $fin = $data['heure_arrivee'] ?? null;

    if (!$debut || !$fin || $fin <= $debut) {
        fail('L’heure d’arrivée doit être postérieure à l’heure de départ.', 422);
    }

    $jours = array_filter(explode(',', (string)($data['jours'] ?? '')));

    $sql = "SELECT id, nom, bus_id, chauffeur_id, jours, heure_depart, heure_arrivee
            FROM trajets
            WHERE statut IN ('planifie','en_cours','actif')
              AND id <> ?";

    $autres = q($sql, [$id ?? 0])->fetchAll(PDO::FETCH_ASSOC);

    foreach ($autres as $autre) {
        $memeBus = (int)$autre['bus_id'] === (int)$data['bus_id'];
        $memeChauffeur = (int)$autre['chauffeur_id'] === (int)$data['chauffeur_id'];

        if (!$memeBus && !$memeChauffeur) {
            continue;
        }

        $joursAutre = array_filter(explode(',', (string)$autre['jours']));
        if ($jours && $joursAutre && !array_intersect($jours, $joursAutre)) {
            continue;
        }

        if (empty($autre['heure_depart']) || empty($autre['heure_arrivee'])) {
            continue;
        }

        $chevauchement =
            $debut < substr((string)$autre['heure_arrivee'], 0, 5)
            && substr((string)$autre['heure_depart'], 0, 5) < $fin;

        if ($chevauchement) {
            $element = $memeBus ? 'bus' : 'chauffeur';
            fail(
                'Conflit : ce ' . $element . ' est déjà affecté au trajet « ' . $autre['nom'] . ' » sur ce créneau.',
                409
            );
        }
    }
}

function transport_donnees_trajet(array $input, ?array $ancien = null): array
{
    $nom = trim((string)($input['nom'] ?? $ancien['nom'] ?? ''));
    if ($nom === '' || mb_strlen($nom) > 120) {
        fail('Le nom du trajet est obligatoire (120 caractères maximum).', 422);
    }

    $sens = (string)($input['sens'] ?? $ancien['sens'] ?? 'aller');
    if (!in_array($sens, ['aller', 'retour'], true)) {
        fail('Le sens du trajet doit être aller ou retour.', 422);
    }

    $statut = (string)($input['statut'] ?? $ancien['statut'] ?? 'planifie');
    if (!in_array($statut, ['planifie', 'en_cours', 'suspendu', 'termine'], true)) {
        fail('Le statut du trajet est invalide.', 422);
    }

    $data = [
        'nom' => $nom,
        'sens' => $sens,
        'bus_id' => (int)($input['bus_id'] ?? $ancien['bus_id'] ?? 0),
        'chauffeur_id' => (int)($input['chauffeur_id'] ?? $ancien['chauffeur_id'] ?? 0),
        'receveur_id' => (int)($input['receveur_id'] ?? $ancien['receveur_id'] ?? 0),
        'heure_depart' => transport_heure($input['heure_depart'] ?? $ancien['heure_depart'] ?? null, 'départ'),
        'heure_arrivee' => transport_heure($input['heure_arrivee'] ?? $ancien['heure_arrivee'] ?? null, 'arrivée'),
        'jours' => transport_jours($input['jours'] ?? $ancien['jours'] ?? 'lun,mar,mer,jeu,ven'),
        'statut' => $statut,
    ];

    if ($data['receveur_id'] <= 0) {
        $data['receveur_id'] = null;
    }

    transport_verifier_references($data);
    return $data;
}

function transport_select_trajets(string $condition = '', array $params = []): array
{
    $sql = "
        SELECT
            t.id, t.code, t.nom, t.sens, t.bus_id, t.chauffeur_id,
            t.receveur_id, t.heure_depart, t.heure_arrivee, t.jours,
            t.statut, t.depart_reel, t.arrivee_reelle, t.motif,
            b.code AS bus_code,
            b.immatriculation,
            b.modele AS bus_modele,
            u.nom AS chauffeur_nom,
            u.prenom AS chauffeur_prenom,
            u.email AS chauffeur_email,
            p.nom AS receveur_nom,
            p.prenom AS receveur_prenom,
            (
                SELECT a.nom
                FROM trajet_points tp
                JOIN arrets a ON a.id = tp.arret_id
                WHERE tp.trajet_id = t.id
                ORDER BY tp.ordre ASC
                LIMIT 1
            ) AS depart,
            (
                SELECT a.nom
                FROM trajet_points tp
                JOIN arrets a ON a.id = tp.arret_id
                WHERE tp.trajet_id = t.id
                ORDER BY tp.ordre DESC
                LIMIT 1
            ) AS destination,
            (
                SELECT COUNT(*)
                FROM trajet_points tp
                WHERE tp.trajet_id = t.id
            ) AS nombre_arrets
        FROM trajets t
        LEFT JOIN bus b ON b.id = t.bus_id
        LEFT JOIN utilisateurs u ON u.id = t.chauffeur_id AND u.role = 'chauffeur'
        LEFT JOIN personnels p ON p.id = t.receveur_id AND p.fonction = 'receveur'
        $condition
        ORDER BY t.heure_depart ASC, t.id DESC
    ";

    return q($sql, $params)->fetchAll(PDO::FETCH_ASSOC);
}

/* -------------------------------------------------------
   RÉFÉRENTIELS POUR LE FORMULAIRE ADMINISTRATEUR
   GET /api/trajets/referentiels
------------------------------------------------------- */

if ($res === 'trajets' && $id === 'referentiels' && $act === null && $m === 'GET') {
    require_role(...$A);

    out([
        'ok' => true,
        'bus' => q(
            "SELECT id, code, immatriculation, modele, capacite, etat
             FROM bus WHERE bloque=0 ORDER BY code"
        )->fetchAll(PDO::FETCH_ASSOC),

        'chauffeurs' => q(
            "SELECT id, nom, prenom, email
             FROM utilisateurs
             WHERE role='chauffeur' AND statut='actif'
             ORDER BY nom, prenom"
        )->fetchAll(PDO::FETCH_ASSOC),

        'receveurs' => q(
            "SELECT id, nom, prenom, telephone
             FROM personnels
             WHERE fonction='receveur' AND statut='actif'
             ORDER BY nom, prenom"
        )->fetchAll(PDO::FETCH_ASSOC),

        'arrets' => q(
            "SELECT id, nom, adresse, latitude, longitude, quartier_id
             FROM arrets ORDER BY nom"
        )->fetchAll(PDO::FETCH_ASSOC),
    ]);
}

/* -------------------------------------------------------
   LISTE DES TRAJETS
   GET /api/trajets
------------------------------------------------------- */

if ($res === 'trajets' && $id === null && $act === null && $m === 'GET') {
    require_role(...$A);
    out([
        'ok' => true,
        'items' => transport_select_trajets(),
    ]);
}

/* -------------------------------------------------------
   DÉTAIL D'UN TRAJET
   GET /api/trajets/{id}
------------------------------------------------------- */

if ($res === 'trajets' && $id !== null && ctype_digit((string)$id) && $act === null && $m === 'GET') {
    require_role(...$A);
    $items = transport_select_trajets('WHERE t.id=?', [(int)$id]);

    if (!$items) {
        fail('Trajet introuvable.', 404);
    }

    out(['ok' => true, 'item' => $items[0]]);
}

/* -------------------------------------------------------
   CRÉATION D'UN TRAJET
   POST /api/trajets
------------------------------------------------------- */

if ($res === 'trajets' && $id === null && $act === null && $m === 'POST') {
    $u = require_role(...$A);
    $input = body();
    $data = transport_donnees_trajet($input);

    transport_valider_conflit($data);

    $code = trim((string)($input['code'] ?? ''));
    if ($code === '') {
        $code = transport_code();
    }

    if (mb_strlen($code) > 30) {
        fail('Le code du trajet ne doit pas dépasser 30 caractères.', 422);
    }

    q(
        'INSERT INTO trajets
         (code, nom, sens, bus_id, chauffeur_id, receveur_id,
          heure_depart, heure_arrivee, jours, statut)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
            $code, $data['nom'], $data['sens'], $data['bus_id'],
            $data['chauffeur_id'], $data['receveur_id'],
            $data['heure_depart'], $data['heure_arrivee'],
            $data['jours'], $data['statut']
        ]
    );

    $nouvelId = (int)db()->lastInsertId();
    audit((int)$u['id'], 'creation_trajet');

    out([
        'ok' => true,
        'message' => 'Trajet créé avec succès.',
        'id' => $nouvelId,
        'code' => $code,
    ], 201);
}

/* -------------------------------------------------------
   MODIFICATION D'UN TRAJET
   PUT /api/trajets/{id}
------------------------------------------------------- */

if ($res === 'trajets' && $id !== null && ctype_digit((string)$id) && $act === null && $m === 'PUT') {
    $u = require_role(...$A);
    $trajetId = (int)$id;

    $ancien = q('SELECT * FROM trajets WHERE id=?', [$trajetId])->fetch(PDO::FETCH_ASSOC);
    if (!$ancien) {
        fail('Trajet introuvable.', 404);
    }

    $data = transport_donnees_trajet(body(), $ancien);
    transport_valider_conflit($data, $trajetId);

    q(
        'UPDATE trajets
         SET nom=?, sens=?, bus_id=?, chauffeur_id=?, receveur_id=?,
             heure_depart=?, heure_arrivee=?, jours=?, statut=?
         WHERE id=?',
        [
            $data['nom'], $data['sens'], $data['bus_id'],
            $data['chauffeur_id'], $data['receveur_id'],
            $data['heure_depart'], $data['heure_arrivee'],
            $data['jours'], $data['statut'], $trajetId
        ]
    );

    audit((int)$u['id'], 'modification_trajet');
    out(['ok' => true, 'message' => 'Trajet modifié avec succès.']);
}

/* -------------------------------------------------------
   SUPPRESSION D'UN TRAJET
   DELETE /api/trajets/{id}
------------------------------------------------------- */

if ($res === 'trajets' && $id !== null && ctype_digit((string)$id) && $act === null && $m === 'DELETE') {
    $u = require_role(...$A);
    $trajetId = (int)$id;

    if (!q('SELECT id FROM trajets WHERE id=?', [$trajetId])->fetchColumn()) {
        fail('Trajet introuvable.', 404);
    }

    db()->beginTransaction();

    try {
        q('DELETE FROM trajet_points WHERE trajet_id=?', [$trajetId]);
        q('DELETE FROM trajets WHERE id=?', [$trajetId]);
        db()->commit();
    } catch (Throwable $e) {
        db()->rollBack();
        throw $e;
    }

    audit((int)$u['id'], 'suppression_trajet');
    out(['ok' => true, 'message' => 'Trajet supprimé.']);
}

/* -------------------------------------------------------
   ARRÊTS D'UN TRAJET
   GET /api/trajets/{id}/arrets
   PUT /api/trajets/{id}/arrets
------------------------------------------------------- */

if ($res === 'trajets' && $id !== null && ctype_digit((string)$id) && $act === 'arrets') {
    $trajetId = (int)$id;

    if (!q('SELECT id FROM trajets WHERE id=?', [$trajetId])->fetchColumn()) {
        fail('Trajet introuvable.', 404);
    }

    if ($m === 'GET') {
        require_role(...$A);

        $items = q(
            'SELECT
                tp.id, tp.ordre, tp.heure_estimee,
                a.id AS arret_id, a.nom, a.adresse,
                a.latitude, a.longitude
             FROM trajet_points tp
             JOIN arrets a ON a.id = tp.arret_id
             WHERE tp.trajet_id=?
             ORDER BY tp.ordre ASC',
            [$trajetId]
        )->fetchAll(PDO::FETCH_ASSOC);

        out(['ok' => true, 'items' => $items]);
    }

    if ($m === 'PUT') {
        $u = require_role(...$A);
        $input = body();
        $liste = $input['arrets'] ?? null;

        if (!is_array($liste)) {
            fail('La liste des arrêts est invalide.', 422);
        }

        foreach ($liste as $arret) {
            $arretId = (int)($arret['arret_id'] ?? 0);

            if ($arretId <= 0 || !q('SELECT id FROM arrets WHERE id=?', [$arretId])->fetchColumn()) {
                fail('Un arrêt sélectionné est introuvable.', 422);
            }

            if (!empty($arret['heure_estimee'])) {
                transport_heure($arret['heure_estimee'], 'arrêt');
            }
        }

        db()->beginTransaction();

        try {
            q('DELETE FROM trajet_points WHERE trajet_id=?', [$trajetId]);

            foreach (array_values($liste) as $index => $arret) {
                $heure = $arret['heure_estimee'] ?? null;
                if ($heure === '') {
                    $heure = null;
                }

                q(
                    'INSERT INTO trajet_points (trajet_id, arret_id, ordre, heure_estimee)
                     VALUES (?, ?, ?, ?)',
                    [$trajetId, (int)$arret['arret_id'], $index + 1, $heure]
                );
            }

            db()->commit();
        } catch (Throwable $e) {
            db()->rollBack();
            throw $e;
        }

        audit((int)$u['id'], 'modification_arrets_trajet');
        out(['ok' => true, 'message' => 'Les arrêts du trajet ont été enregistrés.']);
    }

    fail('Méthode non autorisée.', 405);
}

/* -------------------------------------------------------
   LISTE DES ARRÊTS
   GET /api/arrets
------------------------------------------------------- */

if ($res === 'arrets' && $id === null && $m === 'GET') {
    require_role(...$A);

    out([
        'ok' => true,
        'items' => q(
            'SELECT id, nom, adresse, latitude, longitude, quartier_id
             FROM arrets ORDER BY nom'
        )->fetchAll(PDO::FETCH_ASSOC),
    ]);
}

/* -------------------------------------------------------
   JETON GPS D'UN BUS
   POST /api/bus/{id}/token
------------------------------------------------------- */

if ($res === 'bus' && $id !== null && ctype_digit((string)$id) && $act === 'token' && $m === 'POST') {
    $u = require_role(...$A);

    $colonne = q(
        "SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'bus'
           AND COLUMN_NAME = 'gps_token_hash'"
    )->fetchColumn();

    if (!(int)$colonne) {
        fail('La colonne gps_token_hash est absente de la table bus. Le jeton GPS ne peut pas encore être créé.', 500);
    }

    $token = bin2hex(random_bytes(24));

    q(
        'UPDATE bus SET gps_token_hash=? WHERE id=?',
        [hash('sha256', $token), (int)$id]
    );

    audit((int)$u['id'], 'nouveau_token_gps');

    out([
        'ok' => true,
        'token' => $token,
        'avertissement' => 'Notez ce jeton maintenant : il ne sera plus affiché.',
    ]);
}

/* -------------------------------------------------------
   RÉCEPTION DES POSITIONS GPS
   POST /api/positions
------------------------------------------------------- */

if ($res === 'positions' && $id === null && $m === 'POST') {
    $token = (string)($_SERVER['HTTP_X_BUS_TOKEN'] ?? '');

    if ($token === '') {
        fail('Jeton GPS manquant.', 401);
    }

    $colonne = q(
        "SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = 'bus'
           AND COLUMN_NAME = 'gps_token_hash'"
    )->fetchColumn();

    if (!(int)$colonne) {
        fail('La colonne gps_token_hash est absente de la table bus.', 500);
    }

    $busId = q(
        'SELECT id FROM bus WHERE gps_token_hash=? LIMIT 1',
        [hash('sha256', $token)]
    )->fetchColumn();

    if (!$busId) {
        fail('Jeton GPS invalide.', 401);
    }

    $input = body();
    $latitude = $input['latitude'] ?? null;
    $longitude = $input['longitude'] ?? null;
    $vitesse = $input['vitesse'] ?? null;

    if (!is_numeric($latitude) || !is_numeric($longitude)) {
        fail('Les coordonnées GPS sont invalides.', 422);
    }

    $latitude = (float)$latitude;
    $longitude = (float)$longitude;

    if (abs($latitude) > 90 || abs($longitude) > 180) {
        fail('Coordonnées GPS hors limites.', 422);
    }

    if ($vitesse !== null && $vitesse !== '' && !is_numeric($vitesse)) {
        fail('La vitesse GPS est invalide.', 422);
    }

    q(
        'INSERT INTO positions_bus (bus_id, latitude, longitude, vitesse)
         VALUES (?, ?, ?, ?)',
        [$busId, $latitude, $longitude, ($vitesse === '' ? null : $vitesse)]
    );

    out(['ok' => true], 201);
}

/* -------------------------------------------------------
   DERNIÈRES POSITIONS GPS
   GET /api/positions/dernieres
------------------------------------------------------- */

if ($res === 'positions' && $id === 'dernieres' && $m === 'GET') {
    $u = require_role(...$AR);
    $ids = my_bus_ids($u);

    $rows = q(
        'SELECT
            b.id AS bus_id,
            b.code,
            p.latitude,
            p.longitude,
            p.vitesse,
            p.recu_le,
            TIMESTAMPDIFF(SECOND, p.recu_le, NOW()) AS age
         FROM bus b
         LEFT JOIN positions_bus p
            ON p.id = (
                SELECT MAX(id)
                FROM positions_bus
                WHERE bus_id = b.id
            )'
    )->fetchAll(PDO::FETCH_ASSOC);

    $items = [];

    foreach ($rows as $row) {
        if ($ids && !in_array((int)$row['bus_id'], $ids, true)) {
            continue;
        }

        $age = $row['age'] === null ? null : (int)$row['age'];

        $row['etat'] = $age === null || $age > 300
            ? 'signal_perdu'
            : ((float)$row['vitesse'] > 3 ? 'en_mouvement' : 'a_l_arret');

        $items[] = $row;
    }

    out(['ok' => true, 'items' => $items]);
}
