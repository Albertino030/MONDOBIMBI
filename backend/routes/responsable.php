<?php
declare(strict_types=1);

/*
 * MONDOBIMBI — Routeur du responsable de bus
 */

if (($res ?? '') === 'responsable') {
    $routes = [
        'dashboard' => 'dashboard.php',
        'bus' => 'bus.php',
        'trajets' => 'trajets.php',
        'eleves' => 'eleves.php',
        'presences' => 'presences.php',
        'gps' => 'gps.php',
        'incidents' => 'incidents.php',
        'maintenances' => 'maintenances.php',
        'notifications' => 'notifications.php',
        'rapports' => 'rapports.php',
    ];

    $module = (string) ($id ?? '');

    if (!isset($routes[$module])) {
        fail('Route responsable introuvable.', 404);
    }

    require_once __DIR__ . '/responsable/_commun.php';
    require_once __DIR__ . '/responsable/' . $routes[$module];

    $pdo = db();
    $u = resp_user();

    switch ($module) {
        case 'dashboard':
            responsable_dashboard($pdo, $u);
            break;
        case 'bus':
            responsable_bus($pdo, $u);
            break;
        case 'trajets':
            responsable_trajets($pdo, $u);
            break;
        case 'eleves':
            responsable_eleves($pdo, $u);
            break;
        case 'presences':
            responsable_presences($pdo, $u);
            break;
        case 'gps':
            responsable_gps($pdo, $u);
            break;
        case 'incidents':
            responsable_incidents($pdo, $u);
            break;
        case 'maintenances':
            responsable_maintenances($pdo, $u);
            break;
        case 'notifications':
            responsable_notifications($pdo, $u);
            break;
        case 'rapports':
            responsable_rapports($pdo, $u);
            break;
    }

    exit;
}