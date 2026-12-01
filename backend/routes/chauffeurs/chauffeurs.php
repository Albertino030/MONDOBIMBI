<?php
declare(strict_types=1);

/**
 * MONDOBIMBI ODV
 * Routeur des fonctionnalités chauffeur
 *
 * GET /api/chauffeur/dashboard
 * GET /api/chauffeur/trajet
 */

if (($res ?? '') !== 'chauffeur') {
    return;
}

$routes = [
    'dashboard' => [
        'fichier' => 'dashboard.php',
        'fonction' => 'chauffeur_dashboard',
    ],
    'trajet' => [
        'fichier' => 'trajet.php',
        'fonction' => 'chauffeur_trajet',
    ],
    'gps' => [
        'fichier' => 'gps.php',
        'fonction' => 'chauffeur_gps',
    ],
];

$module = (string) ($id ?? '');

if (!isset($routes[$module])) {
    fail('Module chauffeur introuvable : ' . $module, 404);
}

/* Chargement des fonctions communes */
require_once __DIR__ . '/_commun.php';

/* Chargement du module demandé */
require_once __DIR__ . '/' . $routes[$module]['fichier'];

/* Vérification du chauffeur connecté */
$u = chauffeur_user();

/* Connexion à la base de données */
$pdo = db();

/* Exécution du module */
$fonction = $routes[$module]['fonction'];
$fonction($pdo, $u);

fail('Impossible de terminer le traitement du module chauffeur.', 500);