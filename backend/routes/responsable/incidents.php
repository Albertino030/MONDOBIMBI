<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_incidents(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    if (resp_method() === 'GET') {
        $stmt = $pdo->query(
            "SELECT i.id, i.type, i.bus_id, i.trajet_id, i.eleve_id,
                    i.utilisateur_id, i.description, i.priorite,
                    i.statut, i.cree_le, i.resolu_le
             FROM incidents i
             WHERE i.bus_id IN $in
             ORDER BY i.cree_le DESC
             LIMIT 500"
        );

        resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    if (resp_method() === 'POST') {
        $data = resp_input();

        $busId = (int) ($data['bus_id'] ?? 0);
        $type = trim((string) ($data['type'] ?? ''));
        $description = trim((string) ($data['description'] ?? ''));
        $priorite = trim((string) ($data['priorite'] ?? 'normale'));
        $trajetId = isset($data['trajet_id']) ? (int) $data['trajet_id'] : null;
        $eleveId = isset($data['eleve_id']) ? (int) $data['eleve_id'] : null;

        resp_check_bus($pdo, $busId, $ids);

        if ($type === '' || $description === '') {
            fail('Le type et la description sont obligatoires.', 422);
        }

        if (mb_strlen($description) > 5000) {
            fail('La description est trop longue.', 422);
        }

        $stmt = $pdo->prepare(
            "INSERT INTO incidents
             (type, bus_id, trajet_id, eleve_id, utilisateur_id,
              description, priorite, statut, cree_le)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'ouvert', NOW())"
        );

        $stmt->execute([
            $type,
            $busId,
            $trajetId ?: null,
            $eleveId ?: null,
            (int) ($u['id'] ?? 0),
            $description,
            $priorite
        ]);

        resp_json([
            'message' => 'Incident enregistré.',
            'id' => (int) $pdo->lastInsertId()
        ], 201);
    }

    fail('Méthode non autorisée.', 405);
}
