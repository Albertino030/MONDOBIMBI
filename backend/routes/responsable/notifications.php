<?php
declare(strict_types=1);

require_once __DIR__ . '/_commun.php';

function responsable_notifications(PDO $pdo, array $u): void
{
    $userId = (int) ($u['id'] ?? 0);

    if ($userId <= 0) {
        fail('Utilisateur non identifié.', 401);
    }

    $stmt = $pdo->prepare(
        "SELECT id, destinataire_id, titre, message, type, lu, cree_le
         FROM notifications
         WHERE destinataire_id = ?
         ORDER BY cree_le DESC
         LIMIT 500"
    );

    $stmt->execute([$userId]);

    resp_json(['data' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
