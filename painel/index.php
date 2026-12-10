<?php
declare(strict_types=1);
require __DIR__ . '/../lib/contador.php';

const SENHA_MINIMA = 8;
const TENTATIVAS_MAX = 5;
const BLOQUEIO_SEGUNDOS = 900;

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'");

session_set_cookie_params([
    'path' => '/painel/',
    'httponly' => true,
    'samesite' => 'Strict',
    'secure' => !empty($_SERVER['HTTPS']),
]);
session_start();
$_SESSION['token'] ??= bin2hex(random_bytes(16));

$arquivoSenha = pasta_dados() . '/senha.json';
$senha = ler_json('senha.json')['hash'] ?? null;
$erro = '';

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $digitada = (string) ($_POST['senha'] ?? '');
    $falhas = ler_json('falhas.json');
    $bloqueado = ($falhas['n'] ?? 0) >= TENTATIVAS_MAX && time() - ($falhas['em'] ?? 0) < BLOQUEIO_SEGUNDOS;

    if (!hash_equals($_SESSION['token'], (string) ($_POST['token'] ?? ''))) {
        $erro = 'A página expirou. Tente de novo.';
    } elseif (isset($_POST['sair'])) {
        $_SESSION = [];
        session_destroy();
        header('Location: /painel/');
        exit;
    } elseif ($senha === null) {
        if (strlen($digitada) < SENHA_MINIMA) {
            $erro = 'Use pelo menos ' . SENHA_MINIMA . ' caracteres.';
        } elseif ($digitada !== ($_POST['confirma'] ?? '')) {
            $erro = 'As duas senhas estão diferentes.';
        } else {
            // 'x' falha se o arquivo já existe: ninguém troca uma senha criada.
            $novo = @fopen($arquivoSenha, 'x');
            if ($novo !== false) {
                fwrite($novo, json_encode(['hash' => password_hash($digitada, PASSWORD_DEFAULT)]));
                fclose($novo);
                session_regenerate_id(true);
                $_SESSION['dentro'] = true;
            }
            header('Location: /painel/');
            exit;
        }
    } elseif ($bloqueado) {
        $erro = 'Muitas tentativas. Espere 15 minutos.';
    } elseif (password_verify($digitada, $senha)) {
        @unlink(pasta_dados() . '/falhas.json');
        session_regenerate_id(true);
        $_SESSION['dentro'] = true;
        header('Location: /painel/');
        exit;
    } else {
        $recente = time() - ($falhas['em'] ?? 0) < BLOQUEIO_SEGUNDOS;
        file_put_contents(pasta_dados() . '/falhas.json', json_encode(['n' => ($recente ? $falhas['n'] : 0) + 1, 'em' => time()]), LOCK_EX);
        $erro = 'Senha errada.';
    }
}

$dentro = !empty($_SESSION['dentro']) && $senha !== null;
$dados = $dentro ? ler_json('contagem.json') : [];
$token = htmlspecialchars($_SESSION['token'], ENT_QUOTES);
?>
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Painel | Strike Thai Itaí</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:#0b0b0b;color:#f5f3ee;font:16px/1.5 system-ui,sans-serif;padding:24px 16px}
main{max-width:520px;margin:0 auto}
h1{color:#ffe11a;font-size:1.6rem;text-transform:uppercase;margin-bottom:4px}
h2{font-size:1rem;margin:28px 0 10px}
p{color:#b3aea5}
label{display:block;margin:14px 0 6px}
input{width:100%;padding:12px;border-radius:8px;border:1px solid #2b2b2b;background:#1a1a1a;color:#f5f3ee;font:inherit}
button{margin-top:16px;padding:12px 20px;border:0;border-radius:8px;background:#ffe11a;color:#0a0a0a;font:bold 1rem system-ui;cursor:pointer}
.erro{color:#ff6b70;margin-top:12px}
table{width:100%;border-collapse:collapse;background:#1a1a1a;border-radius:10px;overflow:hidden}
th,td{padding:12px;text-align:right;border-bottom:1px solid #2b2b2b}
th:first-child,td:first-child{text-align:left}
th{color:#b3aea5;font-weight:500;font-size:.9rem}
td{font-size:1.2rem;font-variant-numeric:tabular-nums}
.sair{background:#2b2b2b;color:#f5f3ee}
</style>
</head>
<body>
<main>
<h1>Strike Thai Itaí</h1>
<?php if (!$dentro): ?>
  <p><?= $senha === null ? 'Primeiro acesso: crie a sua senha.' : 'Digite a sua senha para ver o movimento do site.' ?></p>
  <form method="post">
    <input type="hidden" name="token" value="<?= $token ?>">
    <label for="senha">Senha</label>
    <input id="senha" type="password" name="senha" required autocomplete="<?= $senha === null ? 'new-password' : 'current-password' ?>">
    <?php if ($senha === null): ?>
      <label for="confirma">Repita a senha</label>
      <input id="confirma" type="password" name="confirma" required autocomplete="new-password">
    <?php endif ?>
    <button><?= $senha === null ? 'Criar senha' : 'Entrar' ?></button>
    <?php if ($erro !== ''): ?><p class="erro"><?= htmlspecialchars($erro) ?></p><?php endif ?>
  </form>
<?php else: ?>
  <p>Movimento do seu site.</p>
  <h2>Resumo</h2>
  <table>
    <tr><th></th><th>Visitas</th><th>Chamaram no WhatsApp</th></tr>
    <?php foreach (['Hoje' => 1, 'Últimos 7 dias' => 7, 'Últimos 30 dias' => 30] as $nome => $dias): ?>
      <tr><td><?= $nome ?></td><td><?= total($dados, 'visita', $dias) ?></td><td><?= total($dados, 'whatsapp', $dias) ?></td></tr>
    <?php endforeach ?>
  </table>
  <h2>De onde vieram</h2>
  <table>
    <tr><th>Origem</th><th>7 dias</th><th>30 dias</th></tr>
    <?php foreach (ORIGENS as $chave => $nome): ?>
      <tr><td><?= $nome ?></td><td><?= total_origem($dados, $chave, 7) ?></td><td><?= total_origem($dados, $chave, 30) ?></td></tr>
    <?php endforeach ?>
  </table>
  <h2>Dia a dia</h2>
  <table>
    <tr><th>Dia</th><th>Visitas</th><th>WhatsApp</th></tr>
    <?php for ($i = 0; $i < 14; $i++): $t = strtotime("-$i days"); $d = $dados[date('Y-m-d', $t)] ?? []; ?>
      <tr><td><?= date('d/m', $t) ?></td><td><?= (int) ($d['visita'] ?? 0) ?></td><td><?= (int) ($d['whatsapp'] ?? 0) ?></td></tr>
    <?php endfor ?>
  </table>
  <p style="margin-top:14px;font-size:.9rem">Visita conta uma vez por aparelho por dia. A contagem começou quando o painel foi instalado.</p>
  <form method="post">
    <input type="hidden" name="token" value="<?= $token ?>">
    <button class="sair" name="sair" value="1">Sair</button>
  </form>
<?php endif ?>
</main>
</body>
</html>
