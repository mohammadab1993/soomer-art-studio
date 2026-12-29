<?php
/* SOOMER admin — JSON API */
define('SOOMER_ADMIN', 1);
require __DIR__ . '/lib.php';
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
start_session();

$a = $_GET['a'] ?? '';
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
if ($post) check_csrf();

switch ($a) {

  /* ---------------- session ---------------- */
  case 'me':
    $u = me();
    out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => $u ? public_user($u) : null,
         'roles' => array_map(fn($r) => $r['t'], ROLES)]);

  case 'login':
    if (!$post) fail('روش نامعتبر', 405);
    $login = str_in('username', 120); $pass = (string)(input()['password'] ?? '');
    if ($login === '' || $pass === '') fail('نام کاربری و رمز را وارد کنید.');
    if ($wait = throttled($login)) fail('چند بار رمز اشتباه وارد شد؛ ' . ceil($wait / 60) . ' دقیقه‌ی دیگر دوباره امتحان کنید.', 429);
    $lc = mb_strtolower($login);
    $u = find_user(fn($x) => mb_strtolower($x['username']) === $lc || ($x['email'] && mb_strtolower($x['email']) === $lc));
    $ok = $u && !empty($u['active']) && password_verify($pass, $u['hash']);
    note_attempt($login, $ok);
    if (!$ok) { usleep(400000); fail('نام کاربری یا رمز درست نیست.', 401); }
    session_regenerate_id(true);
    $_SESSION['uid'] = $u['id']; $_SESSION['seen'] = time(); $_SESSION['csrf'] = bin2hex(random_bytes(24));
    $all = users();
    foreach ($all as &$x) if ($x['id'] === $u['id']) { $x['last'] = time(); if (password_needs_rehash($x['hash'], PASSWORD_DEFAULT)) $x['hash'] = password_hash($pass, PASSWORD_DEFAULT); }
    save_users($all);
    out(['ok' => true, 'csrf' => $_SESSION['csrf'], 'user' => public_user($u)]);

  case 'logout':
    $_SESSION = []; session_regenerate_id(true); $_SESSION['csrf'] = bin2hex(random_bytes(24));
    out(['ok' => true, 'csrf' => $_SESSION['csrf']]);

  case 'forgot':
    if (!$post) fail('روش نامعتبر', 405);
    $login = mb_strtolower(str_in('login', 160));
    $generic = ['ok' => true, 'msg' => 'اگر این حساب ایمیل ثبت‌شده داشته باشد، لینک تغییر رمز تا چند دقیقه‌ی دیگر به آن ایمیل می‌رسد. پوشه‌ی اسپم را هم نگاه کنید.'];
    if ($login === '' ) fail('نام کاربری یا ایمیل را وارد کنید.');
    if (throttled('forgot:' . $login)) out($generic);
    note_attempt('forgot:' . $login, false);
    $u = find_user(fn($x) => !empty($x['active']) && (mb_strtolower($x['username']) === $login || ($x['email'] && mb_strtolower($x['email']) === $login)));
    if ($u && filter_var($u['email'], FILTER_VALIDATE_EMAIL)) {
      $token = bin2hex(random_bytes(24));
      $f = private_dir() . '/resets.json'; $r = read_json($f, []);
      foreach ($r as $k => $v) if ($v['exp'] < time() || $v['uid'] === $u['id']) unset($r[$k]);
      $r[hash('sha256', $token)] = ['uid' => $u['id'], 'exp' => time() + 3600];
      write_json($f, $r);
      $link = site_url() . '/admin/?reset=' . $token;
      $name = htmlspecialchars($u['name'] ?: $u['username']);
      $html = '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.9;color:#1F1A17;max-width:520px">'
        . "<p>سلام $name،</p><p>برای حساب شما در پنل مدیریت استودیو هنر سومر درخواست تغییر رمز ثبت شد. برای انتخاب رمز تازه روی دکمه‌ی زیر بزنید؛ این لینک تا یک ساعت معتبر است.</p>"
        . '<p><a href="' . $link . '" style="display:inline-block;background:#1F1A17;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px">انتخاب رمز تازه</a></p>'
        . '<p style="color:#6B6158;font-size:13px">اگر این درخواست از طرف شما نبوده، این ایمیل را نادیده بگیرید؛ رمز فعلی‌تان تغییری نمی‌کند.</p></div>';
      if (!send_mail($u['email'], 'تغییر رمز پنل سومر', $html)) fail('ارسال ایمیل انجام نشد؛ کمی بعد دوباره امتحان کنید.', 500);
    }
    out($generic);

  case 'reset':
    if (!$post) fail('روش نامعتبر', 405);
    $token = str_in('token', 100); $pass = (string)(input()['password'] ?? '');
    $f = private_dir() . '/resets.json'; $r = read_json($f, []); $k = hash('sha256', $token);
    if (!$token || empty($r[$k]) || $r[$k]['exp'] < time()) fail('این لینک منقضی شده یا قبلاً استفاده شده است؛ دوباره درخواست بدهید.');
    if ($e = valid_password($pass)) fail($e);
    $all = users(); $found = false;
    foreach ($all as &$x) if ($x['id'] === $r[$k]['uid']) { $x['hash'] = password_hash($pass, PASSWORD_DEFAULT); $found = $x; }
    unset($r[$k]); write_json($f, $r);
    if (!$found) fail('حساب پیدا نشد.');
    save_users($all); log_event($found, 'رمز خود را با لینک ایمیل تغییر داد');
    out(['ok' => true, 'msg' => 'رمز تازه ذخیره شد؛ حالا وارد شوید.']);

  /* ---------------- content ---------------- */
  case 'content':
    require_user();
    out(['ok' => true, 'content' => content()]);

  case 'save':
    $section = str_in('section', 20);
    $map = ['products' => 'products', 'cats' => 'cats', 'text' => 'texts', 'settings' => 'settings'];
    if (!isset($map[$section])) fail('بخش نامعتبر');
    $u = require_user($map[$section]);
    $data = input()['data'] ?? null;
    $c = content();
    if ($section === 'products') {
      if (!is_array($data)) fail('داده‌ی نامعتبر');
      $clean = []; $ids = [];
      foreach ($data as $p) {
        if (!is_array($p) || empty($p['id']) || empty($p['t'])) continue;
        $id = preg_replace('/[^a-z0-9\-]/i', '', (string)$p['id']); if (!$id || isset($ids[$id])) continue; $ids[$id] = 1;
        $q = ['id' => $id];
        foreach (['t' => 160, 'cat' => 40, 'style' => 60, 'kind' => 20, 'tech' => 200, 'mat' => 200, 'year' => 20, 'badge' => 10, 'desc' => 2000, 'img' => 300, 'imgS' => 300, 'room' => 300, 'roomS' => 300] as $k => $max)
          if (isset($p[$k]) && is_string($p[$k]) && $p[$k] !== '') $q[$k] = mb_substr(trim($p[$k]), 0, $max);
        foreach (['w', 'h', 'd', 'ar', 'price', 'stock', 'pop'] as $k) if (isset($p[$k]) && is_numeric($p[$k])) $q[$k] = $p[$k] + 0;
        foreach (['obj', 'hidden', 'cut'] as $k) if (!empty($p[$k])) $q[$k] = 1;
        foreach (['colors', 'spaces'] as $k) $q[$k] = array_values(array_filter(array_map('strval', is_array($p[$k] ?? null) ? $p[$k] : []), fn($v) => preg_match('/^[a-z0-9]+$/', $v)));
        if (!empty($p['mocks']) && is_array($p['mocks'])) { $m = []; foreach ($p['mocks'] as $s => $url) if (preg_match('/^[a-z]+$/', $s) && is_string($url) && $url !== '') $m[$s] = mb_substr($url, 0, 300); if ($m) $q['mocks'] = $m; }
        foreach (['img', 'imgS', 'room', 'roomS'] as $k) if (isset($q[$k]) && !preg_match('#^(img|uploads)/[\w\-./]+$#', $q[$k])) unset($q[$k]);
        if (isset($q['mocks'])) foreach ($q['mocks'] as $s => $url) if (!preg_match('#^(img|uploads)/[\w\-./]+$#', $url)) unset($q['mocks'][$s]);
        if (!empty($p['spots']) && is_array($p['spots'])) { $sp = []; foreach ($p['spots'] as $s => $xy) if (preg_match('/^[a-z0-9]+$/', $s) && is_array($xy) && count($xy) === 2 && is_numeric($xy[0]) && is_numeric($xy[1])) $sp[$s] = [round($xy[0] + 0, 1), round($xy[1] + 0, 1)]; if ($sp) $q['spots'] = $sp; }
        if (empty($q['img'])) continue;
        $clean[] = $q;
      }
      $c['products'] = $clean;
      $c['removed'] = array_values(array_diff(default_ids()[0], array_keys($ids))); $what = 'آثار فروشگاه را به‌روز کرد (' . count($clean) . ' اثر)';
    } elseif ($section === 'cats') {
      if (!is_array($data)) fail('داده‌ی نامعتبر');
      $clean = [];
      foreach ($data as $k => $v) {
        if (!preg_match('/^[a-z][a-z0-9]{1,20}$/', (string)$k) || !is_array($v) || empty($v['t'])) continue;
        $clean[$k] = ['t' => mb_substr(trim($v['t']), 0, 60), 'sub' => mb_substr(trim($v['sub'] ?? ''), 0, 120),
                      'ez' => mb_substr(trim($v['ez'] ?? $v['t']), 0, 60), 'icon' => preg_replace('/[^a-z]/', '', $v['icon'] ?? 'grid') ?: 'grid'];
      }
      if (!$clean) fail('دست‌کم یک دسته لازم است.');
      $c['cats'] = $clean; $c['removedCats'] = array_values(array_diff(default_ids()[1], array_keys($clean))); $what = 'دسته‌بندی‌ها را به‌روز کرد';
    } elseif ($section === 'text') {
      $clean = ['fa' => [], 'en' => []];
      foreach (['fa', 'en'] as $l) foreach ((array)($data[$l] ?? []) as $k => $v)
        if (is_string($k) && is_string($v) && trim($k) !== '' && trim($v) !== '' && mb_strlen($k) < 2000) $clean[$l][trim($k)] = mb_substr($v, 0, 4000);
      $c['text'] = $clean; $what = 'متن‌های سایت را ویرایش کرد';
    } else {
      $s = is_array($data) ? $data : [];
      $c['settings'] = [
        'telegram' => preg_replace('/[^A-Za-z0-9_]/', '', ltrim((string)($s['telegram'] ?? ''), '@')),
        'phone' => preg_replace('/[^0-9+]/', '', (string)($s['phone'] ?? '')),
        'formKey' => preg_replace('/[^A-Za-z0-9\-]/', '', (string)($s['formKey'] ?? '')),
      ];
      $what = 'تنظیمات تماس را تغییر داد';
    }
    publish($c, $u, $what);
    out(['ok' => true, 'content' => content()]);

  /* ---------------- media ---------------- */
  case 'upload':
    $u = require_user('media');
    if (empty($_FILES['file'])) fail('فایلی انتخاب نشده است.');
    $r = save_image($_FILES['file']);
    log_event($u, 'تصویر تازه بارگذاری کرد');
    out(['ok' => true] + $r);

  case 'media':
    require_user('media');
    $base = site_root() . '/'; $list = [];
    foreach (['uploads', 'img/works'] as $root) {
      if (!is_dir($base . $root)) continue;
      $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base . $root, FilesystemIterator::SKIP_DOTS));
      foreach ($it as $f) {
        $n = $f->getFilename();
        if (!preg_match('/\.(webp|jpe?g|png)$/i', $n) || preg_match('/-s\.(webp|jpe?g|png)$/i', $n) || preg_match('/-room-s\./', $n)) continue;
        $rel = substr($f->getPathname(), strlen($base));
        $small = preg_replace('/\.(webp|jpe?g|png)$/i', '-s.$1', $rel);
        $list[] = ['url' => $rel, 'small' => is_file($base . $small) ? $small : $rel, 'size' => $f->getSize(), 't' => $f->getMTime(), 'studio' => $root === 'img/works'];
      }
    }
    usort($list, fn($x, $y) => $y['t'] <=> $x['t']);
    out(['ok' => true, 'media' => $list]);

  case 'media_delete':
    $u = require_user('media');
    $url = str_in('url', 300);
    if (!preg_match('#^uploads/[\w\-./]+\.(webp|jpe?g|png)$#i', $url) || strpos($url, '..') !== false) fail('فقط تصاویر بارگذاری‌شده در پنل قابل حذف‌اند.');
    $used = json_encode(content()['products'] ?? [], JSON_UNESCAPED_SLASHES);
    if (strpos($used, $url) !== false) fail('این تصویر در یکی از آثار استفاده شده؛ اول آن را از اثر بردارید.');
    $p = site_root() . '/' . $url; @unlink($p);
    @unlink(preg_replace('/\.(webp|jpe?g|png)$/i', '-s.$1', $p));
    log_event($u, 'یک تصویر را حذف کرد');
    out(['ok' => true]);

  /* ---------------- users ---------------- */
  case 'users':
    require_user('users');
    out(['ok' => true, 'users' => array_map('public_user', users())]);

  case 'user_save':
    $me = require_user('users');
    $in = input(); $id = str_in('id', 40);
    $username = str_in('username', 40); $name = str_in('name', 80); $email = str_in('email', 160); $role = str_in('role', 20);
    $active = !empty($in['active']); $pass = (string)($in['password'] ?? '');
    if (!preg_match('/^[A-Za-z0-9_.\-]{3,40}$/', $username)) fail('نام کاربری ۳ تا ۴۰ حرف انگلیسی، عدد، نقطه یا خط تیره باشد.');
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('ایمیل درست نیست.');
    if (!isset(ROLES[$role])) fail('سطح دسترسی را انتخاب کنید.');
    $all = users();
    foreach ($all as $x) {
      if ($x['id'] !== $id && mb_strtolower($x['username']) === mb_strtolower($username)) fail('این نام کاربری قبلاً ثبت شده است.');
      if ($email && $x['id'] !== $id && mb_strtolower($x['email'] ?? '') === mb_strtolower($email)) fail('این ایمیل برای کاربر دیگری ثبت شده است.');
    }
    if ($id) {
      $found = false;
      foreach ($all as &$x) if ($x['id'] === $id) {
        $found = true;
        if ($x['id'] === $me['id'] && ($role !== 'owner' || !$active)) fail('نمی‌توانید دسترسی مدیر کل خودتان را بردارید.');
        if ($pass !== '') { if ($e = valid_password($pass)) fail($e); $x['hash'] = password_hash($pass, PASSWORD_DEFAULT); }
        $x['username'] = $username; $x['name'] = $name; $x['email'] = $email; $x['role'] = $role; $x['active'] = $active;
      }
      unset($x);
      if (!$found) fail('کاربر پیدا نشد.', 404);
      $what = "اطلاعات کاربر $username را ویرایش کرد";
    } else {
      if ($e = valid_password($pass)) fail($e);
      $all[] = ['id' => 'u' . bin2hex(random_bytes(4)), 'username' => $username, 'name' => $name, 'email' => $email, 'role' => $role,
                'hash' => password_hash($pass, PASSWORD_DEFAULT), 'active' => $active, 'created' => time(), 'last' => 0];
      $what = "کاربر تازه $username را اضافه کرد";
    }
    $owners = array_filter($all, fn($x) => $x['role'] === 'owner' && !empty($x['active']));
    if (!$owners) fail('دست‌کم یک مدیر کل فعال لازم است.');
    save_users($all); log_event($me, $what);
    out(['ok' => true, 'users' => array_map('public_user', users())]);

  case 'user_delete':
    $me = require_user('users');
    $id = str_in('id', 40);
    if ($id === $me['id']) fail('حساب خودتان را نمی‌توانید حذف کنید.');
    $all = users(); $gone = null;
    $all = array_values(array_filter($all, function ($x) use ($id, &$gone) { if ($x['id'] === $id) { $gone = $x; return false; } return true; }));
    if (!$gone) fail('کاربر پیدا نشد.', 404);
    if (!array_filter($all, fn($x) => $x['role'] === 'owner' && !empty($x['active']))) fail('دست‌کم یک مدیر کل فعال لازم است.');
    save_users($all); log_event($me, 'کاربر ' . $gone['username'] . ' را حذف کرد');
    out(['ok' => true, 'users' => array_map('public_user', users())]);

  case 'profile':
    $me = require_user();
    $in = input(); $name = str_in('name', 80); $email = str_in('email', 160); $new = (string)($in['password'] ?? ''); $cur = (string)($in['current'] ?? '');
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('ایمیل درست نیست.');
    $all = users();
    foreach ($all as $x) if ($email && $x['id'] !== $me['id'] && mb_strtolower($x['email'] ?? '') === mb_strtolower($email)) fail('این ایمیل برای کاربر دیگری ثبت شده است.');
    foreach ($all as &$x) if ($x['id'] === $me['id']) {
      if ($new !== '') {
        if (!password_verify($cur, $x['hash'])) fail('رمز فعلی درست نیست.');
        if ($e = valid_password($new)) fail($e);
        $x['hash'] = password_hash($new, PASSWORD_DEFAULT);
      }
      $x['name'] = $name; $x['email'] = $email; $updated = $x;
    }
    unset($x);
    save_users($all); log_event($me, $new !== '' ? 'رمز و مشخصات خود را تغییر داد' : 'مشخصات خود را ویرایش کرد');
    out(['ok' => true, 'user' => public_user($updated)]);

  /* ---------------- history ---------------- */
  case 'activity':
    require_user();
    out(['ok' => true, 'items' => array_slice(read_json(private_dir() . '/activity.json', []), 0, 30)]);

  case 'backups':
    require_user('backups');
    $list = [];
    foreach (glob(private_dir() . '/backups/site-*.json') ?: [] as $f) {
      $d = read_json($f, []);
      $list[] = ['file' => basename($f), 't' => $d['updated'] ?? filemtime($f), 'by' => $d['updatedBy'] ?? '', 'products' => count($d['products'] ?? [])];
    }
    usort($list, fn($a, $b) => $b['t'] <=> $a['t']);
    out(['ok' => true, 'items' => $list]);

  case 'restore':
    $u = require_user('backups');
    $file = basename(str_in('file', 80));
    $p = private_dir() . '/backups/' . $file;
    if (!preg_match('/^site-[\w\-]+\.json$/', $file) || !is_file($p)) fail('نسخه پیدا نشد.', 404);
    $d = read_json($p, null); if (!$d) fail('این نسخه قابل خواندن نیست.');
    publish($d, $u, 'نسخه‌ی ' . date('Y-m-d H:i', $d['updated'] ?? filemtime($p)) . ' را بازگرداند');
    out(['ok' => true, 'content' => content()]);

  default:
    fail('درخواست نامعتبر', 404);
}
