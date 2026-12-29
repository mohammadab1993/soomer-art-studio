<?php
/* SOOMER admin — shared helpers (storage, auth, images). Not reachable directly. */
if (!defined('SOOMER_ADMIN')) { http_response_code(404); exit; }

const ROLES = [
  'owner'  => ['t' => 'مدیر کل',        'perms' => ['products','cats','texts','media','settings','users','backups']],
  'editor' => ['t' => 'ویرایشگر محتوا', 'perms' => ['products','cats','texts','media']],
  'shop'   => ['t' => 'مدیر فروشگاه',   'perms' => ['products','media']],
];
/* first sign-in: the owner account is created from this hash (bcrypt), then lives only in private storage */
const SEED_USER = 'admin';
const SEED_HASH = '__SEED_HASH__';
const MAX_UPLOAD = 12 * 1024 * 1024;

function docroot(): string { return rtrim(realpath($_SERVER['DOCUMENT_ROOT'] ?? dirname(__DIR__)) ?: dirname(__DIR__), '/'); }
function site_root(): string { return dirname(__DIR__); }
function private_dir(): string {
  static $dir = null; if ($dir) return $dir;
  $cands = [dirname(docroot()) . '/soomer_private', __DIR__ . '/_private'];
  foreach ($cands as $c) {
    if (is_dir($c) || @mkdir($c, 0750, true)) {
      if (is_writable($c)) { $dir = $c; break; }
    }
  }
  if (!$dir) fail('پوشه‌ی ذخیره‌سازی قابل نوشتن نیست.', 500);
  if (strpos($dir, docroot()) === 0 && !file_exists("$dir/.htaccess"))
    @file_put_contents("$dir/.htaccess", "Require all denied\nDeny from all\n");
  foreach (['backups'] as $s) if (!is_dir("$dir/$s")) @mkdir("$dir/$s", 0750, true);
  return $dir;
}
function read_json(string $file, $default) {
  if (!is_file($file)) return $default;
  $fp = fopen($file, 'r'); if (!$fp) return $default;
  flock($fp, LOCK_SH); $raw = stream_get_contents($fp); flock($fp, LOCK_UN); fclose($fp);
  $d = json_decode($raw, true); return $d === null ? $default : $d;
}
function write_json(string $file, $data): void {
  $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
  $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  if ($json === false || file_put_contents($tmp, $json, LOCK_EX) === false) fail('ذخیره انجام نشد.', 500);
  @chmod($tmp, 0644);
  if (!rename($tmp, $file)) { @unlink($tmp); fail('ذخیره انجام نشد.', 500); }
}

/* ---------- responses ---------- */
function out($data = [], int $code = 200): void {
  http_response_code($code);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit;
}
function fail(string $msg, int $code = 400, array $extra = []): void { out(['ok' => false, 'error' => $msg] + $extra, $code); }
function input(): array {
  static $in = null; if ($in !== null) return $in;
  $ct = $_SERVER['CONTENT_TYPE'] ?? '';
  if (stripos($ct, 'application/json') !== false) { $in = json_decode(file_get_contents('php://input'), true) ?: []; }
  else $in = $_POST;
  return $in;
}
function str_in(string $k, int $max = 500): string { $v = input()[$k] ?? ''; return is_string($v) ? mb_substr(trim($v), 0, $max) : ''; }

/* ---------- session & csrf ---------- */
function start_session(): void {
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  session_name('SOOMERADM');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
  ini_set('session.use_strict_mode', '1');
  $sd = private_dir() . '/sessions'; if (!is_dir($sd)) @mkdir($sd, 0700, true);
  if (is_writable($sd)) session_save_path($sd);
  session_start();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(24));
  if (!empty($_SESSION['uid']) && (time() - ($_SESSION['seen'] ?? 0)) > 8 * 3600) { $_SESSION = ['csrf' => bin2hex(random_bytes(24))]; }
  if (!empty($_SESSION['uid'])) $_SESSION['seen'] = time();
}
function check_csrf(): void {
  $t = $_SERVER['HTTP_X_CSRF'] ?? (input()['csrf'] ?? '');
  if (!is_string($t) || !hash_equals($_SESSION['csrf'] ?? '', $t)) fail('نشست منقضی شده؛ صفحه را تازه کنید.', 419);
}

/* ---------- users ---------- */
function users_file(): string { return private_dir() . '/users.json'; }
function users(): array {
  $u = read_json(users_file(), null);
  if ($u === null && strpos(SEED_HASH, '$2') !== 0) return [];   // owner password not configured yet
  if ($u === null) {
    $u = [[ 'id' => 'u' . bin2hex(random_bytes(4)), 'username' => SEED_USER, 'name' => 'مدیر سایت', 'email' => '',
            'role' => 'owner', 'hash' => SEED_HASH, 'active' => true, 'created' => time(), 'last' => 0 ]];
    write_json(users_file(), $u);
  }
  return $u;
}
function save_users(array $u): void { write_json(users_file(), array_values($u)); }
function find_user(callable $fn): ?array { foreach (users() as $u) if ($fn($u)) return $u; return null; }
function public_user(array $u): array {
  return ['id' => $u['id'], 'username' => $u['username'], 'name' => $u['name'] ?? '', 'email' => $u['email'] ?? '',
          'role' => $u['role'], 'roleT' => ROLES[$u['role']]['t'] ?? $u['role'], 'active' => !empty($u['active']),
          'perms' => ROLES[$u['role']]['perms'] ?? [], 'last' => $u['last'] ?? 0, 'created' => $u['created'] ?? 0];
}
function me(): ?array {
  if (empty($_SESSION['uid'])) return null;
  $u = find_user(fn($x) => $x['id'] === $_SESSION['uid']);
  if (!$u || empty($u['active'])) { unset($_SESSION['uid']); return null; }
  return $u;
}
function require_user(?string $perm = null): array {
  $u = me(); if (!$u) fail('ابتدا وارد شوید.', 401);
  if ($perm && !in_array($perm, ROLES[$u['role']]['perms'] ?? [], true)) fail('دسترسی به این بخش را ندارید.', 403);
  return $u;
}
function valid_password(string $p): ?string {
  if (mb_strlen($p) < 8) return 'رمز باید دست‌کم ۸ کاراکتر باشد.';
  if (mb_strlen($p) > 200) return 'رمز بیش از حد طولانی است.';
  return null;
}

/* ---------- login throttling ---------- */
function client_ip(): string { return $_SERVER['REMOTE_ADDR'] ?? '0'; }
function throttle_key(string $who): string { return hash('sha256', client_ip() . '|' . mb_strtolower($who)); }
function throttled(string $who): int {
  $a = read_json(private_dir() . '/attempts.json', []); $k = throttle_key($who); $r = $a[$k] ?? null;
  if ($r && $r['n'] >= 5 && time() - $r['t'] < 900) return 900 - (time() - $r['t']);
  return 0;
}
function note_attempt(string $who, bool $ok): void {
  $f = private_dir() . '/attempts.json'; $a = read_json($f, []); $k = throttle_key($who);
  foreach ($a as $kk => $r) if (time() - $r['t'] > 3600) unset($a[$kk]);
  if ($ok) unset($a[$k]); else { $r = $a[$k] ?? ['n' => 0, 't' => time()]; if (time() - $r['t'] > 900) $r = ['n' => 0, 't' => time()]; $r['n']++; $r['t'] = time(); $a[$k] = $r; }
  write_json($f, $a);
}

/* ---------- activity log ---------- */
function log_event(array $u, string $what): void {
  $f = private_dir() . '/activity.json'; $l = read_json($f, []);
  array_unshift($l, ['t' => time(), 'user' => $u['name'] ?: $u['username'], 'what' => $what]);
  write_json($f, array_slice($l, 0, 200));
}

/* ---------- site content ---------- */
function site_json(): string { return site_root() . '/data/site.json'; }
function default_json(): string { return site_root() . '/data/default.json'; }
function content(): array {
  $d = read_json(default_json(), ['settings' => [], 'cats' => [], 'products' => [], 'text' => ['fa' => [], 'en' => []]]);
  $s = read_json(site_json(), null);
  $meta = $d['meta'] ?? [];
  if (!$s) return $d + ['meta' => $meta];
  $defProducts = $d['products']; $defCats = $d['cats'];
  foreach (['settings', 'cats', 'products', 'text'] as $k) if (isset($s[$k])) $d[$k] = $s[$k];
  // works and categories added to the built-in catalogue after the last publish, unless an admin removed them
  $d['removed'] = array_values(array_filter((array)($s['removed'] ?? []), 'is_string'));
  $d['removedCats'] = array_values(array_filter((array)($s['removedCats'] ?? []), 'is_string'));
  if (isset($s['products'])) {
    $byId = []; foreach ($defProducts as $p) $byId[$p['id']] = $p;
    foreach ($d['products'] as &$p) if (empty($p['spots']) && !empty($byId[$p['id'] ?? '']['spots'])) $p['spots'] = $byId[$p['id']]['spots'];
    unset($p);
    $seen = array_flip(array_map(fn($p) => $p['id'] ?? '', $d['products']));
    foreach ($defProducts as $p) if (!isset($seen[$p['id']]) && !in_array($p['id'], $d['removed'], true)) $d['products'][] = $p;
  }
  if (isset($s['cats'])) foreach ($defCats as $k => $v) if (!isset($d['cats'][$k]) && !in_array($k, $d['removedCats'], true)) $d['cats'][$k] = $v;
  $d['meta'] = $meta; $d['updated'] = $s['updated'] ?? 0; $d['updatedBy'] = $s['updatedBy'] ?? '';
  return $d;
}
function default_ids(): array {
  $d = read_json(default_json(), ['products' => [], 'cats' => []]);
  return [array_map(fn($p) => $p['id'], $d['products'] ?? []), array_keys($d['cats'] ?? [])];
}
function publish(array $c, array $u, string $what): void {
  if (!is_dir(dirname(site_json()))) @mkdir(dirname(site_json()), 0755, true);
  if (is_file(site_json())) {
    $b = private_dir() . '/backups'; @copy(site_json(), "$b/site-" . date('Ymd-His') . '-' . bin2hex(random_bytes(2)) . '.json');
    $all = glob("$b/site-*.json") ?: []; rsort($all); foreach (array_slice($all, 40) as $old) @unlink($old);
  }
  unset($c['meta']);
  $c['version'] = 1; $c['updated'] = time(); $c['updatedBy'] = $u['name'] ?: $u['username'];
  write_json(site_json(), $c);
  log_event($u, $what);
}

/* ---------- uploads ---------- */
function uploads_dir(): string {
  $d = site_root() . '/uploads';
  if (!is_dir($d)) @mkdir($d, 0755, true);
  if (!file_exists("$d/.htaccess"))
    @file_put_contents("$d/.htaccess", "Options -Indexes\n<FilesMatch \"\\.(php\\d?|phtml|phar|pl|py|cgi|sh|html?|svg|js)$\">\n  Require all denied\n</FilesMatch>\n");
  return $d;
}
function save_image(array $f): array {
  if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) fail('فایل دریافت نشد؛ حجم آن کمتر از ۱۲ مگابایت باشد.');
  if ($f['size'] > MAX_UPLOAD) fail('حجم تصویر باید کمتر از ۱۲ مگابایت باشد.');
  $info = @getimagesize($f['tmp_name']);
  $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
  if (!$info || !isset($types[$info[2]])) fail('فقط تصویر JPG، PNG یا WebP قابل بارگذاری است.');
  $dir = uploads_dir() . '/' . date('Y/m'); if (!is_dir($dir)) @mkdir($dir, 0755, true);
  $base = date('d') . '-' . bin2hex(random_bytes(5));
  $rel = 'uploads/' . date('Y/m') . '/';
  $img = null;
  if (function_exists('imagecreatetruecolor')) {
    if ($info[2] === IMAGETYPE_JPEG) $img = @imagecreatefromjpeg($f['tmp_name']);
    elseif ($info[2] === IMAGETYPE_PNG) $img = @imagecreatefrompng($f['tmp_name']);
    elseif ($info[2] === IMAGETYPE_WEBP && function_exists('imagecreatefromwebp')) $img = @imagecreatefromwebp($f['tmp_name']);
    if ($img && $info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
      $ex = @exif_read_data($f['tmp_name']); $o = $ex['Orientation'] ?? 1;
      if ($o == 3) $img = imagerotate($img, 180, 0); elseif ($o == 6) $img = imagerotate($img, -90, 0); elseif ($o == 8) $img = imagerotate($img, 90, 0);
    }
  }
  if ($img) {
    $w = imagesx($img); $h = imagesy($img);
    $ext = function_exists('imagewebp') ? 'webp' : 'jpg';
    $write = function ($im, $path) use ($ext) { return $ext === 'webp' ? imagewebp($im, $path, 82) : imagejpeg($im, $path, 86); };
    $fit = function ($max) use ($img, $w, $h) {
      $s = min(1, $max / max($w, $h)); if ($s >= 1) return $img;
      $n = imagecreatetruecolor((int)round($w * $s), (int)round($h * $s));
      imagealphablending($n, false); imagesavealpha($n, true);
      imagecopyresampled($n, $img, 0, 0, 0, 0, imagesx($n), imagesy($n), $w, $h); return $n;
    };
    imagepalettetotruecolor($img);
    $big = $fit(1600); $small = $fit(600);
    if (!$write($big, "$dir/$base.$ext") || !$write($small, "$dir/$base-s.$ext")) fail('ذخیره‌ی تصویر انجام نشد.', 500);
    return ['url' => $rel . "$base.$ext", 'small' => $rel . "$base-s.$ext", 'w' => $w, 'h' => $h, 'ar' => round($w / max(1, $h), 3)];
  }
  $ext = $types[$info[2]];
  if (!move_uploaded_file($f['tmp_name'], "$dir/$base.$ext")) fail('ذخیره‌ی تصویر انجام نشد.', 500);
  return ['url' => $rel . "$base.$ext", 'small' => $rel . "$base.$ext", 'w' => $info[0], 'h' => $info[1], 'ar' => round($info[0] / max(1, $info[1]), 3)];
}

/* ---------- mail ---------- */
function site_url(): string {
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  $host = preg_replace('/[^a-z0-9.\-:]/i', '', $_SERVER['HTTP_HOST'] ?? 'soomer.art');
  return ($https ? 'https' : 'http') . '://' . $host;
}
function send_mail(string $to, string $subject, string $html): bool {
  $host = preg_replace('/^www\./', '', preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? 'soomer.art'));
  $from = 'no-reply@' . $host;
  $headers = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n"
    . 'From: =?UTF-8?B?' . base64_encode('استودیو هنر سومر') . "?= <$from>\r\nReply-To: $from\r\n";
  $sub = '=?UTF-8?B?' . base64_encode($subject) . '?=';
  if (getenv('SOOMER_MAIL_LOG')) { file_put_contents(getenv('SOOMER_MAIL_LOG'), "TO:$to\n$html\n", FILE_APPEND); return true; }
  return @mail($to, $sub, chunk_split(base64_encode($html)), $headers, '-f' . $from);
}
