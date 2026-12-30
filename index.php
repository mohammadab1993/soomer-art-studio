<?php
/* Soomer front controller.
   Serves the single-page app (index.html) for every page URL with a head written for that URL —
   title, description, Open Graph, canonical, hreflang, robots and structured data — plus a short
   crawlable summary for clients that do not run JavaScript. Also answers /sitemap.xml. */
declare(strict_types=1);
define('SOOMER_ADMIN', 1);
require __DIR__ . '/admin/lib.php';

const SITE = 'https://soomer.art';

$seo = read_json(__DIR__ . '/data/seo.json', []);
$c = content();
$lang = (($_GET['lang'] ?? '') === 'en') ? 'en' : 'fa';
$EN = $lang === 'en';

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = rtrim(rawurldecode($uri), '/') ?: '/';
if (in_array($path, ['/index.php', '/index.html'], true)) $path = '/';

/* ---------- data ---------- */
$cats = $c['cats'] ?? [];
$products = array_values(array_filter($c['products'] ?? [], fn($p) => !empty($p['id']) && !empty($p['img']) && empty($p['hidden']) && isset($cats[$p['cat'] ?? ''])));
$byId = []; foreach ($products as $p) $byId[$p['id']] = $p;
usort($products, fn($a, $b) => ($b['pop'] ?? 0) <=> ($a['pop'] ?? 0));
$spaces = $seo['spaces'] ?? [];
$tg = $c['settings']['telegram'] ?? 'm_banihosseini';
$updated = max((int)($c['updated'] ?? 0), (int)@filemtime(__DIR__ . '/data/default.json'));

function e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function tr(?string $fa): string { global $seo, $EN; $fa = (string)$fa; return $EN && isset($seo['en'][$fa]) ? $seo['en'][$fa] : $fa; }
function num($n): string { global $EN; $s = number_format((float)$n, 0, '.', ','); return $EN ? $s : strtr($s, ['0'=>'۰','1'=>'۱','2'=>'۲','3'=>'۳','4'=>'۴','5'=>'۵','6'=>'۶','7'=>'۷','8'=>'۸','9'=>'۹', ','=>'٬']); }
function absu(string $u): string { return preg_match('~^https?://~', $u) ? $u : SITE . '/' . ltrim($u, '/'); }
function url(string $p): string { global $EN; return SITE . ($p === '/' ? '/' : $p) . ($EN ? '?lang=en' : ''); }
function clip(string $s, int $max = 155): string {
  $s = trim(preg_replace('/\s+/u', ' ', strip_tags($s)));
  if (mb_strlen($s) <= $max) return $s;
  $cut = mb_substr($s, 0, $max - 1); $sp = mb_strrpos($cut, ' ');
  return rtrim($sp > $max * .6 ? mb_substr($cut, 0, $sp) : $cut, " ،,.؛") . '…';
}
function brand(): string { return tr('استودیو هنر سومر'); }
function dims(array $p): string { global $EN; return !empty($p['w']) && !empty($p['h']) ? num($p['w']) . ' × ' . num($p['h']) . ' ' . ($EN ? 'cm' : 'سانتی‌متر') : ''; }
function price(array $p): string { global $EN; return empty($p['price']) ? '' : ($EN ? num($p['price']) . ' Toman' : num($p['price']) . ' تومان'); }
function plink(array $p): string { return '/p/' . rawurlencode($p['id']); }

/* ---------- sitemap ---------- */
if ($path === '/sitemap.xml') {
  header('Content-Type: application/xml; charset=utf-8');
  header('Cache-Control: public, max-age=3600');
  $mod = gmdate('Y-m-d', $updated ?: time());
  $urls = ['/' => 1.0, '/shop' => .9, '/custom' => .8, '/consult' => .7, '/projects' => .7, '/about' => .5, '/faq' => .5, '/collab' => .4];
  foreach (array_keys($cats) as $k) $urls['/c/' . $k] = .8;
  foreach (array_keys($spaces) as $k) $urls['/space/' . $k] = .6;
  echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";
  $row = function (string $p, float $pr, array $imgs = []) use ($mod) {
    $fa = SITE . ($p === '/' ? '/' : $p); $en = $fa . '?lang=en';
    echo "<url><loc>" . e($fa) . "</loc><lastmod>$mod</lastmod><priority>" . number_format($pr, 1) . "</priority>"
      . '<xhtml:link rel="alternate" hreflang="fa" href="' . e($fa) . '"/><xhtml:link rel="alternate" hreflang="en" href="' . e($en) . '"/><xhtml:link rel="alternate" hreflang="x-default" href="' . e($fa) . '"/>';
    foreach ($imgs as [$src, $cap]) echo '<image:image><image:loc>' . e(absu($src)) . '</image:loc><image:title>' . e($cap) . '</image:title></image:image>';
    echo "</url>\n";
  };
  foreach ($urls as $p => $pr) $row($p, $pr);
  foreach ($products as $p) {
    $imgs = [[$p['img'], $p['t']]];
    foreach (array_unique(array_values($p['mocks'] ?? [])) as $m) $imgs[] = [$m, $p['t']];
    $row(plink($p), .7, array_slice($imgs, 0, 5));
  }
  echo '</urlset>';
  exit;
}

/* ---------- route → page description ---------- */
$P = $seo['pages'] ?? [];
$page = null; $status = 200;
$org = ['@type' => 'Organization', '@id' => SITE . '/#org', 'name' => 'استودیو هنر سومر', 'alternateName' => 'Art Studio Soomer',
  'url' => SITE . '/', 'logo' => SITE . '/img/icon-180.png', 'image' => SITE . '/img/og.jpg', 'sameAs' => ['https://t.me/' . $tg]];
$site = ['@type' => 'WebSite', '@id' => SITE . '/#website', 'url' => SITE . '/', 'name' => 'استودیو هنر سومر', 'alternateName' => 'Art Studio Soomer', 'inLanguage' => ['fa', 'en'], 'publisher' => ['@id' => SITE . '/#org']];
$ld = [$org, $site];
$crumbs = function (array $items) {
  $list = []; foreach ($items as $i => [$name, $p]) $list[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => url($p)];
  return ['@type' => 'BreadcrumbList', 'itemListElement' => $list];
};
$faqLd = function (array $items) {
  return ['@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => tr($f['q']), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => tr(strip_tags($f['a']))]], $items)];
};
$pageMeta = function (string $key) use ($P, $EN) {
  $m = $P[$key] ?? null; if (!$m) return null;
  return $EN ? ['t' => $m['en']['t'], 'h' => $m['en']['h'], 'd' => $m['en']['d']] : ['t' => $m['t'], 'h' => $m['h'], 'd' => $m['d']];
};
$cardList = function (array $list, int $max = 40) {
  $h = '<ul>'; foreach (array_slice($list, 0, $max) as $p)
    $h .= '<li><a href="' . e(plink($p)) . '"><img src="' . e($p['imgS'] ?? $p['img']) . '" alt="' . e(tr($p['t'])) . '" width="160" loading="lazy"> ' . e(tr($p['t'])) . '</a> — ' . e(dims($p)) . (price($p) ? ' — ' . e(price($p)) : '') . '</li>';
  return $h . '</ul>';
};
$itemList = function (array $list) {
  $items = []; foreach (array_slice($list, 0, 30) as $i => $p) $items[] = ['@type' => 'ListItem', 'position' => $i + 1, 'url' => url(plink($p)), 'name' => tr($p['t'])];
  return ['@type' => 'ItemList', 'itemListElement' => $items];
};
$home = tr('خانه'); $shop = tr('فروشگاه');
$noindexPrefixes = $seo['noindex'] ?? [];

if ($path === '/') {
  $m = $pageMeta('/');
  $faq = array_map(fn($i) => $seo['faq'][$i], $seo['homeFaq'] ?? []);
  $body = '<p>' . e(tr($seo['homeAbout'] ?? '')) . '</p><h2>' . e($EN ? 'Categories' : 'دسته‌بندی آثار') . '</h2><ul>';
  foreach ($cats as $k => $ct) $body .= '<li><a href="/c/' . e($k) . '">' . e(tr($ct['t'])) . '</a> — ' . e(tr($ct['sub'] ?? '')) . '</li>';
  $body .= '</ul><h2>' . e($EN ? 'Selected works' : 'آثار منتخب') . '</h2>' . $cardList($products, 16) . '<h2>' . e($EN ? 'Questions' : 'پرسش‌های پرتکرار') . '</h2>';
  foreach ($faq as $f) $body .= '<h3>' . e(tr($f['q'])) . '</h3><p>' . e(tr(strip_tags($f['a']))) . '</p>';
  $page = ['title' => brand() . ' | ' . $m['t'], 'h1' => $m['h'], 'desc' => $m['d'], 'body' => $body];
  $ld[] = $faqLd($faq);
} elseif ($path === '/shop') {
  $m = $pageMeta('/shop');
  $page = ['title' => $m['t'] . ' | ' . brand(), 'h1' => $m['h'], 'desc' => $m['d'], 'body' => $cardList($products, 80)];
  $ld[] = $crumbs([[$home, '/'], [$shop, '/shop']]); $ld[] = $itemList($products);
} elseif (preg_match('~^/c/(\w+)$~', $path, $mm) && isset($cats[$mm[1]])) {
  $k = $mm[1]; $ct = $cats[$k]; $list = array_values(array_filter($products, fn($p) => $p['cat'] === $k));
  $intro = $ct['intro'] ?? ($seo['cats'][$k]['intro'] ?? ($ct['sub'] ?? ''));
  $name = tr($ct['t']);
  $title = $EN ? "$name art" : "تابلو و آثار $name";
  $desc = $EN ? clip(tr($intro) ?: "Buy handmade $name artworks from Art Studio Soomer.") : clip(($intro ? $intro . ' ' : '') . "خرید آثار $name دست‌ساز از استودیو هنر سومر.");
  $faq = $seo['catFaq'][$k] ?? [];
  $body = '<p>' . e(tr($intro)) . '</p>' . $cardList($list, 80);
  foreach ($faq as $f) $body .= '<h3>' . e(tr($f['q'])) . '</h3><p>' . e(tr(strip_tags($f['a']))) . '</p>';
  $page = ['title' => $title . ' | ' . brand(), 'h1' => $name, 'desc' => $desc, 'body' => $body, 'image' => $list[0]['room'] ?? null, 'nodesc' => 1];
  $ld[] = $crumbs([[$home, '/'], [$shop, '/shop'], [$name, $path]]); $ld[] = $itemList($list);
  if ($faq) $ld[] = $faqLd($faq);
} elseif (preg_match('~^/space/(\w+)$~', $path, $mm) && isset($spaces[$mm[1]])) {
  $k = $mm[1]; $sp = $spaces[$k]; $list = array_values(array_filter($products, fn($p) => in_array($k, $p['spaces'] ?? [], true)));
  $name = tr($sp['t']);
  $title = $EN ? "Art for $name" : "تابلو و اثر هنری مناسب $name";
  $page = ['title' => $title . ' | ' . brand(), 'h1' => $title, 'desc' => clip(tr($sp['intro'] ?? $sp['sub'] ?? '')), 'body' => '<p>' . e(tr($sp['intro'] ?? '')) . '</p>' . $cardList($list, 80), 'nodesc' => 1];
  $ld[] = $crumbs([[$home, '/'], [tr('انتخاب براساس فضا'), '/space/home'], [$name, $path]]); $ld[] = $itemList($list);
} elseif (preg_match('~^/p/(\w+)$~', $path, $mm) && isset($byId[$mm[1]])) {
  $p = $byId[$mm[1]]; $t = tr($p['t']); $ct = $cats[$p['cat']]; $cname = tr($ct['t']);
  $bits = array_filter([rtrim(tr($p['desc'] ?? ''), '.؛ '), trim($cname . ' ' . dims($p)), price($p) ? ($EN ? 'Price: ' : 'قیمت: ') . price($p) : '']);
  $desc = clip(implode('. ', $bits) . '.');
  $imgs = array_values(array_unique(array_filter(array_merge([$p['room'] ?? null, $p['img']], array_values($p['mocks'] ?? [])))));
  $body = '<p><img src="' . e($p['img']) . '" alt="' . e($t . '، ' . $cname . '، ' . dims($p)) . '" width="480"></p><p>' . e(tr($p['desc'] ?? '')) . '</p><ul>'
    . '<li>' . e($EN ? 'Category' : 'دسته') . ': <a href="/c/' . e($p['cat']) . '">' . e($cname) . '</a></li>'
    . (!empty($p['tech']) ? '<li>' . e($EN ? 'Technique' : 'تکنیک') . ': ' . e(tr($p['tech'])) . '</li>' : '')
    . (!empty($p['mat']) ? '<li>' . e($EN ? 'Material' : 'جنس') . ': ' . e(tr($p['mat'])) . '</li>' : '')
    . (dims($p) ? '<li>' . e($EN ? 'Size' : 'ابعاد') . ': ' . e(dims($p)) . '</li>' : '')
    . (price($p) ? '<li>' . e($EN ? 'Price' : 'قیمت') . ': ' . e(price($p)) . '</li>' : '') . '</ul>';
  $rel = array_values(array_filter($products, fn($x) => $x['cat'] === $p['cat'] && $x['id'] !== $p['id']));
  if ($rel) $body .= '<h2>' . e($EN ? 'More ' . $cname : 'آثار بیشتر ' . $cname) . '</h2>' . $cardList($rel, 8);
  $page = ['title' => $t . ' | ' . brand(), 'h1' => $t, 'desc' => $desc, 'body' => $body, 'image' => $p['room'] ?? $p['img'], 'type' => 'product'];
  $prod = ['@type' => 'Product', 'name' => $t, 'sku' => $p['id'], 'image' => array_map('absu', $imgs), 'description' => tr($p['desc'] ?? ''),
    'category' => $cname, 'brand' => ['@type' => 'Brand', 'name' => 'استودیو هنر سومر'], 'url' => url(plink($p))];
  if (!empty($p['w'])) $prod['width'] = ['@type' => 'QuantitativeValue', 'value' => $p['w'], 'unitCode' => 'CMT'];
  if (!empty($p['h'])) $prod['height'] = ['@type' => 'QuantitativeValue', 'value' => $p['h'], 'unitCode' => 'CMT'];
  if (!empty($p['mat'])) $prod['material'] = tr($p['mat']);
  if (!empty($p['price'])) $prod['offers'] = ['@type' => 'Offer', 'url' => url(plink($p)), 'priceCurrency' => 'IRR', 'price' => (int)$p['price'] * 10,
    'availability' => ((int)($p['stock'] ?? 1)) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    'itemCondition' => 'https://schema.org/NewCondition', 'seller' => ['@id' => SITE . '/#org']];
  $ld[] = $prod; $ld[] = $crumbs([[$home, '/'], [$shop, '/shop'], [$cname, '/c/' . $p['cat']], [$t, plink($p)]]);
} elseif (isset($P[$path])) {
  $m = $pageMeta($path);
  $body = '';
  if ($path === '/faq') { foreach ($seo['faq'] ?? [] as $f) $body .= '<h3>' . e(tr($f['q'])) . '</h3><p>' . e(tr(strip_tags($f['a']))) . '</p>'; $ld[] = $faqLd($seo['faq'] ?? []); }
  $page = ['title' => $m['t'] . ' | ' . brand(), 'h1' => $m['h'], 'desc' => $m['d'], 'body' => $body];
  $ld[] = $crumbs([[$home, '/'], [$m['t'], $path]]);
} else {
  $noindex = false; foreach ($noindexPrefixes as $pre) if ($path === $pre || str_starts_with($path, $pre . '/')) $noindex = true;
  if ($noindex) $page = ['title' => brand(), 'h1' => brand(), 'desc' => '', 'body' => '', 'robots' => 'noindex,follow'];
  else { $status = 404; $page = ['title' => ($EN ? 'Page not found' : 'صفحه پیدا نشد') . ' | ' . brand(), 'h1' => $EN ? 'Page not found' : 'صفحه پیدا نشد', 'desc' => '', 'body' => '<p><a href="/">' . e($home) . '</a></p>', 'robots' => 'noindex,follow']; }
}

/* ---------- head ---------- */
$canon = SITE . ($path === '/' ? '/' : $path);
$self = url($path);
$img = absu($page['image'] ?? 'img/og.jpg');
$robots = $page['robots'] ?? 'index,follow,max-image-preview:large';
$head = '<base href="/">' . "\n"
  . '<script>document.documentElement.classList.add("js")</script>' . "\n"
  . '<title>' . e($page['title']) . "</title>\n"
  . ($page['desc'] ? '<meta name="description" content="' . e($page['desc']) . '">' . "\n" : '')
  . '<meta name="robots" content="' . e($robots) . '">' . "\n";
if ($status === 200 && !isset($page['robots'])) {
  $head .= '<link rel="canonical" href="' . e($self) . '">' . "\n"
    . '<link rel="alternate" hreflang="fa" href="' . e($canon) . '">' . "\n"
    . '<link rel="alternate" hreflang="en" href="' . e($canon . '?lang=en') . '">' . "\n"
    . '<link rel="alternate" hreflang="x-default" href="' . e($canon) . '">' . "\n";
}
$head .= '<meta property="og:site_name" content="' . e(brand()) . '">' . "\n"
  . '<meta property="og:type" content="' . (($page['type'] ?? '') === 'product' ? 'product' : 'website') . '">' . "\n"
  . '<meta property="og:title" content="' . e($page['title']) . '">' . "\n"
  . ($page['desc'] ? '<meta property="og:description" content="' . e($page['desc']) . '">' . "\n" : '')
  . '<meta property="og:url" content="' . e($self) . '">' . "\n"
  . '<meta property="og:image" content="' . e($img) . '">' . "\n"
  . '<meta property="og:locale" content="' . ($EN ? 'en_US' : 'fa_IR') . '">' . "\n"
  . '<meta property="og:locale:alternate" content="' . ($EN ? 'fa_IR' : 'en_US') . '">' . "\n"
  . '<meta name="twitter:card" content="summary_large_image">' . "\n"
  . '<script type="application/ld+json">' . json_encode(['@context' => 'https://schema.org', '@graph' => $ld], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . "</script>\n";

/* ---------- crawlable summary (hidden once the app starts) ---------- */
$nav = [['/', $home], ['/shop', $shop], ['/custom', $EN ? 'Custom commission' : 'سفارش اختصاصی'], ['/consult', $EN ? 'Free advice' : 'مشاوره'], ['/projects', $EN ? 'Projects' : 'پروژه‌ها'], ['/about', $EN ? 'About' : 'درباره'], ['/faq', $EN ? 'FAQ' : 'پرسش‌ها']];
$ssr = '<div id="ssr"><style>.js #ssr{display:none}#ssr{max-width:960px;margin:32px auto;padding:0 20px;font:15px/1.9 Tahoma,sans-serif}#ssr img{height:auto;max-width:100%}</style><header><a href="/">' . e(brand()) . '</a><nav>';
foreach ($nav as [$u, $t]) $ssr .= ' <a href="' . e($u) . '">' . e($t) . '</a>';
$ssr .= '</nav></header><main><h1>' . e($page['h1']) . '</h1>' . ($page['desc'] ? '<p>' . e($page['desc']) . '</p>' : '') . ($page['body'] ?? '') . '</main></div>';

/* ---------- output ---------- */
$html = @file_get_contents(__DIR__ . '/index.html');
if ($html === false) { http_response_code(503); exit('Service unavailable'); }
$html = preg_replace('~<!--SEO-->.*?<!--/SEO-->~s', strtr($head, ['\\' => '\\\\', '$' => '\\$']), $html, 1);
$html = str_replace('<!--SSR-->', $ssr, $html);
if ($EN) $html = preg_replace('~<html lang="fa" dir="rtl">~', '<html lang="en" dir="ltr">', $html, 1);
http_response_code($status);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
echo $html;
