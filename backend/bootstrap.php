<?php
declare(strict_types=1);

/*
 * MONDOBIMBI — Bootstrap principal
 * Configuration, sessions, réponses JSON,
 * base de données et contrôle des rôles.
 */

$cfg = require __DIR__ . '/config.local.php';

/* =========================
   EN-TÊTES HTTP ET CORS
   ========================= */

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

$originesAutorisees = $cfg['frontend_origins']
    ?? $cfg['frontend_origin']
    ?? [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ];

if (is_string($originesAutorisees)) {
    $originesAutorisees = [$originesAutorisees];
}

if (
    $origin !== ''
    && is_array($originesAutorisees)
    && in_array($origin, $originesAutorisees, true)
) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Credentials: true');
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

header(
    'Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, X-Requested-With'
);

header(
    'Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS'
);

/* Requêtes préliminaires du navigateur. */
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* =========================
   SESSION
   ========================= */

if (session_status() !== PHP_SESSION_ACTIVE) {
    $https = (
        !empty($_SERVER['HTTPS'])
        && $_SERVER['HTTPS'] !== 'off'
    );

    session_set_cookie_params([
        'httponly' => true,
        'secure' => $https,
        'samesite' => 'Lax',
        'path' => '/',
    ]);

    session_start();
}

/* =========================
   RÉPONSES JSON
   ========================= */

function out(array $data, int $code = 200): never
{
    http_response_code($code);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );

    exit;
}

function fail(string $message, int $code = 400): never
{
    out([
        'success' => false,
        'message' => $message,
    ], $code);
}

/* =========================
   LECTURE DU JSON ENTRANT
   ========================= */

function body(): array
{
    $raw = file_get_contents('php://input');

    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $data = json_decode($raw, true);

    if (!is_array($data)) {
        fail('Corps JSON invalide.', 400);
    }

    return $data;
}

/* =========================
   CONNEXION À LA BASE
   ========================= */

function db(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    global $cfg;

    try {
        $host = $cfg['db_host'] ?? '127.0.0.1';
        $name = $cfg['db_name'] ?? '';
        $user = $cfg['db_user'] ?? 'root';
        $pass = $cfg['db_pass'] ?? '';

        if ($name === '') {
            throw new RuntimeException(
                'Le nom de la base de données manque dans config.local.php.'
            );
        }

        $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";

        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);

        return $pdo;
    } catch (Throwable $e) {
        error_log('MONDOBIMBI DB: ' . $e->getMessage());

        fail('Base de données indisponible.', 500);
    }
}

/* =========================
   REQUÊTES SQL PRÉPARÉES
   ========================= */

function q(string $sql, array $params = []): PDOStatement
{
    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    return $stmt;
}

/* =========================
   NORMALISATION DES RÔLES
   ========================= */

function normaliser_role_backend(string $role): string
{
    $role = strtolower(trim($role));
    $role = str_replace([' ', '-'], '_', $role);

    $sansAccents = iconv(
        'UTF-8',
        'ASCII//TRANSLIT//IGNORE',
        $role
    );

    if ($sansAccents !== false) {
        $role = $sansAccents;
    }

    return match ($role) {
        'admin',
        'administrateur',
        'administratrice' => 'administrateur',

        'responsable',
        'responsable_de_bus',
        'responsable_bus' => 'responsable_bus',

        'receveur',
        'animateur',
        'animateur_bus' => 'receveur',

        'chauffeur' => 'chauffeur',

        default => $role,
    };
}

/* =========================
   UTILISATEUR CONNECTÉ
   ========================= */

function current_user(): ?array
{
    $user = $_SESSION['user'] ?? null;

    return is_array($user) ? $user : null;
}

/* =========================
   CONTRÔLE DES AUTORISATIONS
   ========================= */

function require_role(string ...$roles): array
{
    $user = current_user();

    if ($user === null) {
        fail('Non connecté.', 401);
    }

    $roleUtilisateur = normaliser_role_backend(
        (string) ($user['role'] ?? '')
    );

    $rolesAutorises = array_map(
        'normaliser_role_backend',
        $roles
    );

    if (
        $rolesAutorises !== []
        && !in_array($roleUtilisateur, $rolesAutorises, true)
    ) {
        fail('Accès interdit.', 403);
    }

    return $user;
}

/* =========================
   VÉRIFICATION DU JETON CSRF
   ========================= */

function csrf_check(): void
{
    $tokenSession = $_SESSION['csrf_token'] ?? '';
    $tokenRecu = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';

    if (
        !is_string($tokenSession)
        || $tokenSession === ''
        || !is_string($tokenRecu)
        || $tokenRecu === ''
        || !hash_equals($tokenSession, $tokenRecu)
    ) {
        fail('Jeton CSRF invalide.', 403);
    }
}

/* =========================
   IDENTIFIANTS DES BUS
   ========================= */

function my_bus_ids(array $user): array
{
    $role = normaliser_role_backend(
        (string) ($user['role'] ?? '')
    );

    /*
     * L'administrateur n'est pas limité à un bus.
     */
    if ($role === 'administrateur') {
        return [];
    }

    /*
     * RESPONSABLE DE BUS
     *
     * La colonne bus.responsable_id contient directement
     * l'identifiant de l'utilisateur connecté.
     *
     * Exemple :
     * utilisateurs.id = 3
     * bus.responsable_id = 3
     */
    if ($role === 'responsable_bus') {
        $userId = (int) ($user['id'] ?? 0);

        if ($userId <= 0) {
            return [0];
        }

        $ids = q(
            'SELECT id FROM bus WHERE responsable_id = ?',
            [$userId]
        )->fetchAll(PDO::FETCH_COLUMN);

        if (!$ids) {
            return [0];
        }

        return array_map('intval', $ids);
    }

    /*
     * RECEVEUR ET CHAUFFEUR
     *
     * Ces rôles continuent d'utiliser fiche_id.
     */
    $colonne = match ($role) {
        'receveur' => 'responsable_id',
        'chauffeur' => 'chauffeur_id',
        default => null,
    };

    if ($colonne === null || empty($user['fiche_id'])) {
        return [0];
    }

    $ids = q(
        "SELECT id FROM bus WHERE {$colonne} = ?",
        [(int) $user['fiche_id']]
    )->fetchAll(PDO::FETCH_COLUMN);

    if (!$ids) {
        return [0];
    }

    return array_map('intval', $ids);
}

/* =========================
   NOTIFICATIONS D'UN BUS
   ========================= */

function notify_bus(int $busId, string $message): void
{
    error_log(
        sprintf(
            'MONDOBIMBI — notification bus %d : %s',
            $busId,
            $message
        )
    );
}

/* =========================
   JOURNAL D'ACTIVITÉ
   ========================= */

function audit(int $userId, string $action): void
{
    error_log(
        sprintf(
            'MONDOBIMBI — utilisateur %d — action : %s',
            $userId,
            $action
        )
    );
}
