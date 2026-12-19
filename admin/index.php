<?php
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
$v = @filemtime(__DIR__ . '/app.js') ?: time();
?><!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F6F1EA">
<title>پنل مدیریت · استودیو هنر سومر</title>
<link rel="icon" href="../img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="app.css?v=<?= $v ?>">
</head>
<body>
<div id="root"><div class="boot"><img src="../img/favicon.svg" alt=""><span></span></div></div>
<div id="toasts" aria-live="polite"></div>
<script src="app.js?v=<?= $v ?>"></script>
</body>
</html>
