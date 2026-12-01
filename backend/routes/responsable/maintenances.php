<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_maintenances(PDO $pdo, array $u): void
{
    $ids = resp_bus_ids($u);
    $in = resp_in_clause($ids);

    if (resp_method() === 'GET') {
        $stmt = $pdo->query(
            "SELECT id, bus_id, description, statut, date_demande,
                    date_fin, responsable, commentaire
             FROM maintenances
             WHERE bus_id IN $in
             ORDER BY date_demande DESC
             LIMIT 500"
        );

        resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    if (resp_method() === 'POST') {
        $data = resp_input();

        $busId = (int) ($data['bus_id'] ?? 0);
        $description = trim((string) ($data['description'] ?? ''));

        resp_check_bus($pdo, $busId, $ids);

        if ($description === '') {
            fail('La description du problème est obligatoire.', 422);
        }

        if (mb_strlen($description) > 5000) {
            fail('La description est trop longue.', 422);
        }

        $stmt = $pdo->prepare(
            "INSERT INTO maintenances
             (bus_id, description, statut, date_demande, commentaire)
             VALUES (?, ?, 'en_attente', NOW(), ?)"
        );

        $stmt->execute([
            $busId,
            $description,
            trim((string) ($data['commentaire'] ?? '')) ?: null
        ]);

        resp_json([
            'message' => 'Demande de maintenance enregistrée.',
            'id' => (int) $pdo->lastInsertId()
        ], 201);
    }

    fail('Méthode non autorisée.', 405);
}
