<?php
// Dados ficam fora da pasta pública, para o deploy não apagar e ninguém baixar.
declare(strict_types=1);

date_default_timezone_set('America/Sao_Paulo');

const TIPOS = ['visita', 'whatsapp'];
const ORIGENS = [
    'google' => 'Google',
    'instagram' => 'Instagram',
    'whatsapp' => 'WhatsApp (link marcado)',
    'facebook' => 'Facebook',
    'outros' => 'WhatsApp ou link direto',
];

function pasta_dados(): string
{
    $pasta = getenv('STRIKE_DADOS') ?: dirname(__DIR__, 2) . '/strike-dados';
    if (!is_dir($pasta) && !mkdir($pasta, 0700, true) && !is_dir($pasta)) {
        error_log('contador: não consegui criar ' . $pasta);
        http_response_code(500);
        exit('Contador indisponível.');
    }
    return $pasta;
}

function ler_json(string $nome): array
{
    $arquivo = pasta_dados() . '/' . $nome;
    $dados = is_file($arquivo) ? json_decode((string) file_get_contents($arquivo), true) : null;
    return is_array($dados) ? $dados : [];
}

function somar(string $tipo, string $origem): void
{
    $trava = fopen(pasta_dados() . '/trava', 'c');
    if ($trava === false || !flock($trava, LOCK_EX)) {
        error_log('contador: não consegui travar o arquivo');
        return;
    }
    $dados = ler_json('contagem.json');
    $dia = date('Y-m-d');
    $dados[$dia][$tipo] = ($dados[$dia][$tipo] ?? 0) + 1;
    if ($tipo === 'visita') {
        $dados[$dia]['origem'][$origem] = ($dados[$dia]['origem'][$origem] ?? 0) + 1;
    }
    file_put_contents(pasta_dados() . '/contagem.json', json_encode($dados));
    flock($trava, LOCK_UN);
    fclose($trava);
}

function total_origem(array $dados, string $origem, int $dias): int
{
    $soma = 0;
    for ($i = 0; $i < $dias; $i++) {
        $soma += $dados[date('Y-m-d', strtotime("-$i days"))]['origem'][$origem] ?? 0;
    }
    return $soma;
}

function total(array $dados, string $tipo, int $dias): int
{
    $soma = 0;
    for ($i = 0; $i < $dias; $i++) {
        $soma += $dados[date('Y-m-d', strtotime("-$i days"))][$tipo] ?? 0;
    }
    return $soma;
}
