<?php
// CRUD générique : liste, lecture, création, modification, suppression (admin). Noms de tables/colonnes viennent du code, jamais de l'utilisateur.
function handle_crud(string $table, array $cols, array $read, array $write, ?string $id, array $o = []): never {
  $m = $_SERVER['REQUEST_METHOD']; $sel = 'id,' . implode(',', array_keys($cols));
  if ($id !== null && !ctype_digit($id)) fail('Route introuvable', 404);
  if ($m === 'GET') {
    require_role(...$read);
    if ($id !== null) { $r = q("SELECT $sel FROM $table WHERE id=?", [(int)$id])->fetch(); $r ? out(['item' => $r]) : fail('Introuvable', 404); }
    $w = []; $p = [];
    foreach ($_GET as $k => $v) if (isset($cols[$k]) && is_scalar($v)) { $w[] = "$k=?"; $p[] = $v; }
    $s = trim((string)($_GET['q'] ?? ''));
    if ($s !== '' && !empty($o['search'])) {
      $w[] = '(' . implode(' OR ', array_map(fn($c) => "$c LIKE ?", $o['search'])) . ')';
      foreach ($o['search'] as $_) $p[] = "%$s%";
    }
    $sql = "SELECT $sel FROM $table" . ($w ? ' WHERE ' . implode(' AND ', $w) : '') . ' ORDER BY ' . ($o['order'] ?? 'id') . ' LIMIT 500';
    out(['items' => q($sql, $p)->fetchAll()]);
  }
  if ($m === 'POST' && $id === null) {
    $u = require_role(...$write); $r = clean(body(), $cols, true);
    if (isset($o['gen'])) $r += ($o['gen'])();
    if (isset($o['validate'])) ($o['validate'])($r, null);
    $ks = array_keys($r);
    q("INSERT INTO $table(" . implode(',', $ks) . ') VALUES(' . implode(',', array_fill(0, count($ks), '?')) . ')', array_values($r));
    $nid = (int)db()->lastInsertId(); audit($u['id'], "creation_$table", (string)$nid);
    out(['id' => $nid] + ($r['matricule'] ?? null ? ['matricule' => $r['matricule']] : []), 201);
  }
  if ($m === 'PUT' && $id !== null) {
    $u = require_role(...$write);
    $ex = q("SELECT * FROM $table WHERE id=?", [(int)$id])->fetch(); if (!$ex) fail('Introuvable', 404);
    $r = clean(body(), $cols, false); if (!$r) fail('Rien à modifier', 422);
    if (isset($o['validate'])) ($o['validate'])(array_merge($ex, $r), (int)$id);
    q("UPDATE $table SET " . implode(',', array_map(fn($k) => "$k=?", array_keys($r))) . ' WHERE id=?', [...array_values($r), (int)$id]);
    audit($u['id'], "modification_$table", $id); out(['ok' => true]);
  }
  if ($m === 'DELETE' && $id !== null) {
    $u = require_role('administrateur'); q("DELETE FROM $table WHERE id=?", [(int)$id]);
    audit($u['id'], "suppression_$table", $id); out(['ok' => true]);
  }
  fail('Méthode non autorisée', 405);
}
