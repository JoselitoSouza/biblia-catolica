// Gera dados/planos.js: os planos de leitura, com a leitura de cada dia equilibrada pelo tamanho do texto.
// Lê dados/indice.js e dados/busca.js (rode antes ferramentas/gerar-busca.mjs).
// Uso: node ferramentas/gerar-planos.mjs
// Formato de cada trecho: "GEN 1-3" (capítulos inteiros), "MAT 5" ou "MAT 5:27-6:4" (versículos).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(raiz, 'dados', 'indice.js'), 'utf8'), ctx);
vm.runInNewContext(readFileSync(join(raiz, 'dados', 'busca.js'), 'utf8'), ctx);
const indice = ctx.window.BIBLIA_INDICE;
const versos = ctx.window.BUSCA_BIBLIA.split('\n').map((l) => {
  const a = l.indexOf(' '), b = l.indexOf(' ', a + 1);
  const [cap, v] = l.slice(a + 1, b).split(':').map(Number);
  const texto = l.slice(b + 1);
  return { id: l.slice(0, a), cap, v, len: texto.length, fimFrase: /[.!?][”’»)]*$/.test(texto) };
});
versos.forEach((x, i) => { const p = versos[i + 1]; x.fimCap = !p || p.id !== x.id || p.cap !== x.cap; });
const NT = new Set(indice[1].grupos.flatMap((g) => g.livros.map((l) => l.id)));

// Primeiro e último versículo presentes em cada capítulo (alguns versículos não existem nesta tradução).
const limites = {};
for (const x of versos) {
  const k = `${x.id} ${x.cap}`;
  limites[k] ??= [x.v, x.v];
  limites[k][1] = x.v;
}

// Divide a sequência em n dias de tamanho parecido. Com porCapitulo, só corta no fim de capítulos;
// sem ele, prefere o fim de um capítulo perto do ponto ideal e, depois, o fim de uma frase.
function dividir(lista, n, porCapitulo) {
  const acum = [];
  let s = 0;
  for (const x of lista) { s += x.len; acum.push(s); }
  const total = s, d = total / n;
  const cortes = [];
  let ant = -1;
  for (let k = 1; k < n; k++) {
    const alvo = k * d;
    const minimo = ant + 1, maximo = lista.length - 1 - (n - k); // deixa ao menos um versículo para cada dia restante
    const melhor = (filtro, folga) => {
      let b = -1, dist = Infinity;
      for (let i = minimo; i <= maximo; i++) {
        const di = Math.abs(acum[i] - alvo);
        if (acum[i] > alvo + folga) break;
        if (di <= folga && filtro(lista[i]) && di < dist) { b = i; dist = di; }
      }
      return b;
    };
    let b = porCapitulo ? melhor((x) => x.fimCap, Infinity) : -1;
    if (!porCapitulo) {
      b = melhor((x) => x.fimCap, 0.35 * d);
      if (b < 0) b = melhor((x) => x.fimFrase, 0.2 * d);
      if (b < 0) b = melhor(() => true, Infinity);
    }
    if (b < 0) b = minimo;
    cortes.push(b);
    ant = b;
  }
  cortes.push(lista.length - 1);
  const dias = [];
  let ini = 0;
  for (const c of cortes) { dias.push(lista.slice(ini, c + 1)); ini = c + 1; }
  return dias;
}

// Junta os versículos de um dia em trechos, um por livro.
function trechos(dia) {
  const saida = [];
  let i = 0;
  while (i < dia.length) {
    let j = i;
    while (j + 1 < dia.length && dia[j + 1].id === dia[i].id) j++;
    const a = dia[i], b = dia[j];
    const inteiro = a.v === limites[`${a.id} ${a.cap}`][0] && b.v === limites[`${b.id} ${b.cap}`][1];
    if (inteiro) saida.push(a.cap === b.cap ? `${a.id} ${a.cap}` : `${a.id} ${a.cap}-${b.cap}`);
    else if (a.cap === b.cap) saida.push(a.v === b.v ? `${a.id} ${a.cap}:${a.v}` : `${a.id} ${a.cap}:${a.v}-${b.v}`);
    else saida.push(`${a.id} ${a.cap}:${a.v}-${b.cap}:${b.v}`);
    i = j + 1;
  }
  return saida;
}

// Agrupa os versículos em capítulos (para dividir o Antigo Testamento só em capítulos inteiros).
function capitulos(lista) {
  const caps = [];
  for (const x of lista) {
    const u = caps[caps.length - 1];
    if (u && u.id === x.id && u.cap === x.cap) { u.len += x.len; u.versos.push(x); } else caps.push({ id: x.id, cap: x.cap, len: x.len, fimCap: true, versos: [x] });
  }
  return caps;
}

const at = dividir(capitulos(versos.filter((x) => !NT.has(x.id))), 365, true).map((d) => trechos(d.flatMap((c) => c.versos)));
const nt = dividir(versos.filter((x) => NT.has(x.id)), 365, false).map(trechos);
const EVANG = ['MAT', 'MRK', 'LUK', 'JHN'];
const ev = dividir(versos.filter((x) => EVANG.includes(x.id)), 90, false).map(trechos);

const PLANOS = {
  ano: {
    nome: 'Bíblia em um ano',
    desc: 'Os 73 livros em 365 dias: a cada dia, um trecho do Antigo Testamento e outro do Novo.',
    dias: at.map((t, i) => [...t, ...nt[i]]),
  },
  evangelhos: {
    nome: 'Evangelhos em 90 dias',
    desc: 'Mateus, Marcos, Lucas e João, em cerca de um capítulo por dia.',
    dias: ev,
  },
};
const saida = `window.PLANOS = ${JSON.stringify(PLANOS)};\n`;
writeFileSync(join(raiz, 'dados', 'planos.js'), saida);
for (const [k, p] of Object.entries(PLANOS)) console.log(k, p.dias.length, 'dias', p.dias.slice(0, 3).map((d) => d.join(' + ')).join(' | '), '…', p.dias.at(-1).join(' + '));
console.log((saida.length / 1024).toFixed(0), 'KB');
