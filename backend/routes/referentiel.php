
<?php

/*
 * MONDOBIMBI
 * Référentiel : quartiers, bus, chauffeurs, receveurs,
 * responsables, élèves, inscriptions, comptes et dashboard.
 */

$A  = ['administrateur'];
$AR = ['administrateur', 'responsable_bus'];
$A3 = ['administrateur', 'receveur', 'responsable_bus'];

$pers = [
    'nom'       => '!str:80',
    'prenom'    => '!str:80',
    'telephone' => 'str:30',
];

$defs = [
    'quartiers' => [
        'quartiers',
        ['nom' => '!str:120'],
        [],
        $A,
        ['order' => 'nom']
    ],

    'bus' => [
        'bus',
        [
            'code'            => '!str:20',
            'immatriculation' => '!str:20',
            'capacite'        => '!int',
            'etat'            => 'enum:disponible|en_service|maintenance|hors_service',
            'chauffeur_id'    => 'int',
            'responsable_id'  => 'int'
        ],
        [],
        $A,
        []
    ],

    'chauffeurs' => [
        'chauffeurs',
        $pers + [
            'numero_permis' => 'str:40',
            'statut'        => 'enum:actif|inactif'
        ],
        $AR,
        $A,
        ['order' => 'nom']
    ],

    'receveurs' => [
        'receveurs',
        $pers + [
            'statut' => 'enum:actif|inactif'
        ],
        $AR,
        $A,
        ['order' => 'nom']
    ],

    'responsables-bus' => [
        'responsables_bus',
        $pers + [
            'statut' => 'enum:actif|inactif'
        ],
        $AR,
        $A,
        ['order' => 'nom']
    ],

    'responsables' => [
        'responsables',
        $pers + [
            'email'   => 'str:190',
            'adresse' => 'str:255'
        ],
        $A,
        $A,
        ['order' => 'nom']
    ],

    'inscriptions' => [
        'inscriptions_transport',
        [
            'eleve_id'        => '!int',
            'annee_scolaire'  => '!str:9',
            'statut'          => 'enum:en_attente|validee|refusee',
            'date_inscription'=> 'date'
        ],
        $A,
        $A,
        []
    ],

    'eleves' => [
        'eleves',
        [
            'nom'           => '!str:80',
            'prenom'        => '!str:80',
            'quartier_id'   => 'int',
            'adresse'       => 'str:255',
            'trajet_id'     => 'int',
            'arret_id'      => 'int',
            'statut'        => 'enum:actif|inactif',
            'infos_securite'=> 'str:255'
        ],
        $A3,
        $A,
        [
            'search' => ['nom', 'prenom', 'matricule'],
            'order'  => 'nom',
            'gen'    => fn() => [
                'matricule' => 'ELV-' . strtoupper(bin2hex(random_bytes(4)))
            ]
        ]
    ],
];


/* =====================================================
   LISTE DES ÉLÈVES AVEC LEUR QUARTIER
   ===================================================== */

if ($res === 'eleves' && $m === 'GET' && $id === null) {
    require_role(...$A3);

    $s = '%' . trim((string)($_GET['q'] ?? '')) . '%';

    $w = [
        '(e.nom LIKE ? OR e.prenom LIKE ? OR e.matricule LIKE ?)'
    ];

    $p = [$s, $s, $s];

    foreach (['quartier_id', 'trajet_id', 'arret_id'] as $f) {
        if (!empty($_GET[$f])) {
            $w[] = "e.$f = ?";
            $p[] = (int) $_GET[$f];
        }
    }

    $sql = '
        SELECT
            e.id,
            e.matricule,
            e.nom,
            e.prenom,
            e.statut,
            e.trajet_id,
            e.arret_id,
            qu.nom AS quartier
        FROM eleves e
        LEFT JOIN quartiers qu ON qu.id = e.quartier_id
        WHERE ' . implode(' AND ', $w) . '
        ORDER BY e.nom
        LIMIT 300
    ';

    out([
        'eleves' => q($sql, $p)->fetchAll()
    ]);
}


/* =====================================================
   RESPONSABLES LÉGAUX D'UN ÉLÈVE
   ===================================================== */

if (
    $res === 'eleves'
    && $id
    && ctype_digit((string)$id)
    && $act === 'responsables'
) {
    if ($m === 'GET') {
        require_role(...$A3);

        out([
            'items' => q(
                'SELECT
                    r.id,
                    r.nom,
                    r.prenom,
                    r.telephone,
                    er.lien
                 FROM eleves_responsables er
                 JOIN responsables r
                   ON r.id = er.responsable_id
                 WHERE er.eleve_id = ?',
                [(int)$id]
            )->fetchAll()
        ]);
    }

    if ($m === 'POST') {
        $u = require_role(...$A);
        $b = body();

        q(
            'INSERT INTO eleves_responsables
                (eleve_id, responsable_id, lien)
             VALUES (?, ?, ?)',
            [
                (int)$id,
                (int)($b['responsable_id'] ?? 0),
                mb_substr(
                    (string)($b['lien'] ?? ''),
                    0,
                    40
                )
            ]
        );

        audit(
            $u['id'],
            'lien_eleve_responsable',
            (string)$id
        );

        out(['ok' => true], 201);
    }
}


/* =====================================================
   GESTION CRUD DES RÉFÉRENTIELS
   ===================================================== */

if (isset($defs[$res]) && $act === null) {
    [$table, $colonnes, $lecture, $ecriture, $options] = $defs[$res];

    handle_crud(
        $table,
        $colonnes,
        $lecture,
        $ecriture,
        $id,
        $options
    );
}


/* =====================================================
   COMPTES DE CONNEXION
   Les comptes restent séparés des fiches du personnel.
   ===================================================== */

if ($res === 'utilisateurs') {
    $u = require_role(...$A);

    /* Liste des comptes */
    if ($m === 'GET' && $id === null) {
        out([
            'items' => q(
                'SELECT id, nom, email, role, statut, fiche_id
                 FROM utilisateurs
                 ORDER BY nom'
            )->fetchAll()
        ]);
    }

    /* Création d'un compte */
    if ($m === 'POST' && $id === null) {
        $b = body();

        $c = clean(
            $b,
            [
                'nom' => '!str:120',
                'email' => '!str:190',
                'role' => '!enum:administrateur|responsable_bus|receveur|chauffeur',
                'fiche_id' => 'int'
            ],
            true
        );

        $pw = (string)($b['mot_de_passe'] ?? '');

        if (
            !filter_var($c['email'], FILTER_VALIDATE_EMAIL)
            || strlen($pw) < 10
        ) {
            fail(
                'Email valide et mot de passe de 10 caractères minimum requis.',
                422
            );
        }

        q(
            'INSERT INTO utilisateurs
                (nom, email, mot_de_passe_hash, role, fiche_id)
             VALUES (?, ?, ?, ?, ?)',
            [
                $c['nom'],
                strtolower($c['email']),
                password_hash($pw, PASSWORD_DEFAULT),
                $c['role'],
                $c['fiche_id'] ?? null
            ]
        );

        audit(
            $u['id'],
            'creation_compte',
            $c['email']
        );

        out([
            'id' => (int)db()->lastInsertId()
        ], 201);
    }

    /* Modification d'un compte */
    if ($m === 'PUT' && $id && ctype_digit((string)$id) && $act === null) {
        $c = clean(
            body(),
            [
                'statut' => 'enum:actif|inactif|suspendu',
                'role' => 'enum:administrateur|responsable_bus|receveur|chauffeur',
                'fiche_id' => 'int'
            ],
            false
        );

        if (!$c) {
            fail('Rien à modifier.', 422);
        }

        if (
            (int)$id === (int)$u['id']
            && (
                (isset($c['statut']) && $c['statut'] !== 'actif')
                || (
                    isset($c['role'])
                    && $c['role'] !== 'administrateur'
                )
            )
        ) {
            fail(
                'Vous ne pouvez pas modifier votre propre accès.',
                409
            );
        }

        $sets = implode(
            ', ',
            array_map(
                fn($k) => "$k = ?",
                array_keys($c)
            )
        );

        q(
            "UPDATE utilisateurs SET $sets WHERE id = ?",
            [...array_values($c), (int)$id]
        );

        audit(
            $u['id'],
            'modification_compte',
            (string)$id
        );

        out(['ok' => true]);
    }

    /* Réinitialisation du mot de passe */
    if (
        $m === 'POST'
        && $id
        && ctype_digit((string)$id)
        && $act === 'reinitialiser'
    ) {
        $b = body();
        $pw = (string)($b['mot_de_passe'] ?? '');

        if (strlen($pw) < 10) {
            fail(
                'Mot de passe de 10 caractères minimum requis.',
                422
            );
        }

        q(
            'UPDATE utilisateurs
             SET mot_de_passe_hash = ?
             WHERE id = ?',
            [
                password_hash($pw, PASSWORD_DEFAULT),
                (int)$id
            ]
        );

        audit(
            $u['id'],
            'reinitialisation_mdp',
            (string)$id
        );

        out(['ok' => true]);
    }
}


/* =====================================================
   TABLEAU DE BORD
   Accès selon le rôle de l'utilisateur connecté.
   ===================================================== */

if ($res === 'dashboard' && $m === 'GET') {
    require_role(
        'administrateur',
        'responsable_bus',
        'receveur',
        'chauffeur'
    );

    $d = date('Y-m-d');

    $n = static function (
        string $sql,
        array $params = []
    ): int {
        return (int) q($sql, $params)->fetchColumn();
    };

    $stats = [
        'eleves' => $n(
            "SELECT COUNT(*)
             FROM eleves
             WHERE statut = 'actif'"
        ),

        'bus' => $n(
            'SELECT COUNT(*) FROM bus'
        ),

        'chauffeurs' => $n(
            "SELECT COUNT(*)
             FROM chauffeurs
             WHERE statut = 'actif'"
        ),

        'receveurs' => $n(
            "SELECT COUNT(*)
             FROM receveurs
             WHERE statut = 'actif'"
        ),

        'responsables' => $n(
            "SELECT COUNT(*)
             FROM responsables_bus
             WHERE statut = 'actif'"
        ),

        'trajets_actifs' => $n(
            "SELECT COUNT(*)
             FROM trajets
             WHERE statut = 'actif'"
        ),

        'presences_jour' => $n(
            "SELECT COUNT(DISTINCT eleve_id)
             FROM presences
             WHERE date_scan = ?
               AND type = 'montee'
               AND resultat = 'ok'",
            [$d]
        ),

        'encaisse_jour' => (float) q(
            "SELECT COALESCE(SUM(montant), 0)
             FROM paiements
             WHERE date_service = ?
               AND statut <> 'annule'",
            [$d]
        )->fetchColumn(),

        'incidents_ouverts' => $n(
            "SELECT COUNT(*)
             FROM incidents
             WHERE statut <> 'resolu'"
        ),

        'maintenances_ouvertes' => $n(
            "SELECT COUNT(*)
             FROM maintenances
             WHERE statut <> 'terminee'"
        ),
    ];

    out([
        'stats' => $stats
    ]);
}
