// Sobe um túnel público (cloudflared) para a API local (porta 3000) e grava a
// URL gerada em frontend/.env automaticamente. Assim o app no celular acessa a
// API de qualquer rede (inclusive 4G), sem depender de firewall/roteador.
//
// Uso:  npm run tunnel:api    (deixe este terminal aberto enquanto testa)
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ENV_PATH = join(__dirname, 'frontend', '.env');
const PORT = 3000;

console.log(`Iniciando túnel cloudflared para http://localhost:${PORT} ...`);
console.log('(na primeira vez baixa o cloudflared; depois é rápido)\n');

const cf = spawn(
  'npx',
  ['--yes', 'cloudflared', 'tunnel', '--url', `http://localhost:${PORT}`],
  { shell: true },
);

let urlGravada = null;

function processar(texto) {
  process.stdout.write(texto);
  const m = texto.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
  if (m && m[0] !== urlGravada) {
    urlGravada = m[0];
    const conteudo =
      `# Gerado automaticamente por tunnel-api.mjs (cloudflared).\n` +
      `EXPO_PUBLIC_API_URL=${urlGravada}\n` +
      `# Alternativas: http://192.168.1.242:3000 (mesma rede) | http://localhost:3000 (web no PC)\n`;
    writeFileSync(ENV_PATH, conteudo);
    console.log('\n==================================================');
    console.log(' API pública: ' + urlGravada);
    console.log(' frontend/.env atualizado com essa URL.');
    console.log(' Agora, em OUTRO terminal:');
    console.log('   cd frontend && npx expo start --tunnel -c');
    console.log(' Mantenha ESTE terminal aberto enquanto testa.');
    console.log('==================================================\n');
  }
}

cf.stdout.on('data', (d) => processar(d.toString()));
cf.stderr.on('data', (d) => processar(d.toString()));
cf.on('exit', (code) => {
  console.log(`\ncloudflared encerrou (código ${code}). Rode "npm run tunnel:api" de novo.`);
  process.exit(code ?? 0);
});
