<?php
$type = $_GET['type'] ?? 'png';
if ($type === 'html') {
	header('Content-Type: text/html; charset=utf-8');
	echo '<!doctype html><html><head><title>binary</title></head><body>Grüße</body></html>';
	exit();
}
header('Content-Type: image/png');
$bytes = '';
for ($i = 0; $i < 256; $i++) {
	$bytes .= chr($i);
}
header('Content-Length: ' . strlen($bytes));
echo $bytes;
