
<?php
if (PHP_SAPI !== 'cli') {
    exit("Utilisation reservee au terminal.\n");
}

require_once __DIR__ . '/bootstrap.php';

$nom = trim($argv[1] ?? '');
$email = strtolower(trim($argv[2] ?? ''));
$pw = $argv[3] ?? '';

if (
    $nom === '' ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($pw) < 10
) {
    exit("Usage : php .\\backend\\create_admin.php \"Nom\" email MotDePasse(10+ caracteres)\n");
}

try {
    $existant = q(
        'SELECT id FROM utilisateurs WHERE email = ? LIMIT 1',
        [$email]
    )->fetch(PDO::FETCH_ASSOC);

    if ($existant !== false) {
        exit("Un utilisateur existe deja avec cet email.\n");
    }

    $hash = password_hash($pw, PASSWORD_DEFAULT);

    if ($hash === false) {
        throw new RuntimeException("Impossible de securiser le mot de passe.");
    }

    q(
        "INSERT INTO utilisateurs
            (nom, email, mot_de_passe_hash, role, statut)
         VALUES (?, ?, ?, 'administrateur', 'actif')",
        [$nom, $email, $hash]
    );

    echo "Administrateur cree avec succes.\n";
    echo "Email : " . $email . "\n";
    echo "Role : administrateur\n";

} catch (Throwable $e) {
    error_log('Creation administrateur MONDOBIMBI : ' . $e->getMessage());
    exit("Erreur pendant la creation de l'administrateur. Consulte le journal PHP.\n");
}
