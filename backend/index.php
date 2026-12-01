<?php
declare(strict_types=1);

/*
 * MONDOBIMBI ODV
 * Routeur principal de l'API
 */

require_once __DIR__ . '/bootstrap.php';
require_once __DIR__ . '/lib/crud.php';

/* =========================
   IDENTIFICATION DE LA ROUTE
   ========================= */

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$uri = is_string($uri) ? $uri : '/';

$chemin = preg_replace('#^/api(?:/|$)#', '', $uri);
$chemin = trim((string)$chemin, '/');

$segments = $chemin === ''
    ? []
    : explode('/', $chemin);

$res = $segments[0] ?? '';
$id = $segments[1] ?? null;
$act = $segments[2] ?? null;

$m = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

/* =========================
   JETON CSRF
   ========================= */

if ($res === 'csrf' && $m === 'GET') {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    out([
        'ok' => true,
        'csrf_token' => $_SESSION['csrf_token'],
    ]);
}

/* =========================
   SÉCURITÉ DES MODIFICATIONS
   ========================= */

if (in_array($m, ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
    csrf_check();
}

/* =========================
   AUTHENTIFICATION
   ========================= */

require __DIR__ . '/routes/auth.php';

/* =========================
   COMPTES ADMINISTRATEUR
   ========================= */

require __DIR__ . '/routes/admin/inscriptions.php';

/* =========================
   MODULES DE L'APPLICATION
   ========================= */

$modules = [
    'referentiel',
    'transport',
    'exploitation',
    'responsable',
    'chauffeurs',
];

foreach ($modules as $module) {
    require __DIR__ . '/routes/' . $module . '.php';
}

/* =========================
   ROUTE INTROUVABLE
   ========================= */

fail('Route API introuvable : ' . $res, 404);