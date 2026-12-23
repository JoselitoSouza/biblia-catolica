// Gera dados/busca.js: o texto puro de todos os versículos, para a busca por palavra.
// Lê os arquivos já gerados em dados/livros (rode antes ferramentas/gerar-dados.mjs).
// Uso: node ferramentas/gerar-busca.mjs
// Formato: window.BUSCA_BIBLIA = "ID cap:vers texto\n…", um versículo por linha, na ordem do cânon.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');

// Ordem dos livros: a mesma do índice usado pelo aplicativo.
const ctxIndice = { window: {} };
vm.runInNewContext(readFileSync(join(raiz, 'dados', 'indice.js'), 'utf8'), ctxIndice);
const indice = ctxIndice.window.BIBLIA_INDICE || ctxIndice.BIBLIA_INDICE;
const ids = [];
for (const t of indice) for (const g of t.grupos) for (const l of g.livros) ids.push(l.id);

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' };
const decodificar = (s) => s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, e) => ENT[e]);

// Percorre o HTML de um capítulo e junta o texto de cada versículo (um versículo pode ter vários <span>).
function versiculos(html) {
  const textos = new Map();
  const pilha = []; // por elemento aberto: { verso, pular }
  const re = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) {
      if (pilha.some((e) => e.pular)) continue;
      const v = [...pilha].reverse().find((e) => e.verso)?.verso;
      if (v) textos.set(v, (textos.get(v) || '') + decodificar(m[4]));
      continue;
    }
    const [, fecha, tag, attrs] = m;
    if (tag === 'br') continue;
    if (fecha) { pilha.pop(); continue; }
    const classe = /class="([^"]*)"/.exec(attrs)?.[1] || '';
    const dv = /data-v="(\d+)"/.exec(attrs)?.[1];
    if (dv && textos.has(Number(dv))) textos.set(Number(dv), textos.get(Number(dv)) + ' '); // outro trecho do mesmo versículo (outra linha)
    pilha.push({ verso: dv ? Number(dv) : null, pular: /\b(vn|fn)\b/.test(classe) || tag === 'h3' });
  }
  return textos;
}

const linhas = [];
for (const id of ids) {
  const ctx = { BIBLIA: { registrar: (i, d) => { ctx.dados = d; } } };
  vm.runInNewContext(readFileSync(join(raiz, 'dados', 'livros', `${id}.js`), 'utf8'), ctx);
  ctx.dados.capitulos.forEach((c, i) => {
    for (const [v, t] of versiculos(c.html)) {
      const limpo = t.replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1').trim();
      // Versículos omitidos nesta tradução trazem só “-16”: ficam de fora.
      if (/\p{L}/u.test(limpo)) linhas.push(`${id} ${i + 1}:${v} ${limpo}`);
    }
  });
}
const saida = `window.BUSCA_BIBLIA = ${JSON.stringify(linhas.join('\n'))};\n`;
writeFileSync(join(raiz, 'dados', 'busca.js'), saida);
console.log(`${linhas.length} versículos, ${(saida.length / 1048576).toFixed(1)} MB`);
