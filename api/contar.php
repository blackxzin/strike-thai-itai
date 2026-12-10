<?php
declare(strict_types=1);
require __DIR__ . '/../lib/contador.php';

const ROBOS = '/bot|crawl|spider|slurp|headless|lighthouse|curl|wget|python|preview|facebookexternalhit/i';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    exit;
}

// Só aceita chamada vinda do próprio site.
$origem = parse_url($_SERVER['HTTP_ORIGIN'] ?? '', PHP_URL_HOST);
$host = explode(':', $_SERVER['HTTP_HOST'] ?? '')[0];
$tipo = $_POST['tipo'] ?? '';
$origemVisita = $_POST['origem'] ?? '';
if (!is_string($origemVisita) || !array_key_exists($origemVisita, ORIGENS)) {
    $origemVisita = 'outros';
}
$agente = $_SERVER['HTTP_USER_AGENT'] ?? '';

if ($origem === $host && in_array($tipo, TIPOS, true) && $agente !== '' && !preg_match(ROBOS, $agente)) {
    somar($tipo, $origemVisita);
}
http_response_code(204);
