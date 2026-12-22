<?php
require_once __DIR__ . '/../config.php';
init_api_headers();

$hex = $_GET['hex'] ?? null;
if (!$hex) {
    send_json(['success' => false, 'error' => 'Missing hex parameter'], 400);
}
$hex = strtoupper(ltrim($hex, '#'));
if (preg_match('/^[0-9A-F]{6}$/', $hex) !== 1) {
    send_json(['success' => false, 'error' => 'Invalid hex'], 400);
}

$lookupFileCandidates = [__DIR__ . '/../color_lookup.json', __DIR__ . '/../../color_lookup.json', __DIR__ . '/../data/color_lookup.json'];
$lookupFile = null;
foreach ($lookupFileCandidates as $c) if (file_exists($c)) { $lookupFile = $c; break; }

if (!$lookupFile) {
    send_json(['success' => false, 'error' => 'color_lookup.json not found on server'], 500);
}

$data = json_decode(file_get_contents($lookupFile), true);
if (!is_array($data)) send_json(['success' => false, 'error' => 'Invalid lookup file'], 500);

$search = '#' . $hex;
$matches = [];
foreach ($data as $entry) {
    if (!isset($entry['hex'])) continue;
    if (strtoupper($entry['hex']) === $search) {
        $matches[] = $entry;
    }
}

send_json(['success' => true, 'count' => count($matches), 'results' => $matches]);
