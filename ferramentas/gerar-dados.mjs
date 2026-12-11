// Gera dados/indice.js e dados/livros/*.js a partir dos arquivos USFM em fontes/usfm.
// Uso: node ferramentas/gerar-dados.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dirFonte = join(raiz, 'fontes', 'usfm');
const dirSaida = join(raiz, 'dados', 'livros');
mkdirSync(dirSaida, { recursive: true });

// Cânon católico (73 livros), na ordem das Bíblias católicas brasileiras.
// [id, arquivo-fonte, nome, abreviatura]
// Ester e Daniel usam o texto grego (ESG/DAG), que inclui os trechos deuterocanônicos.
const CANON = [
  { testamento: 'Antigo Testamento', grupos: [
    { nome: 'Pentateuco', livros: [
      ['GEN', 'GEN', 'Gênesis', 'Gn'], ['EXO', 'EXO', 'Êxodo', 'Ex'], ['LEV', 'LEV', 'Levítico', 'Lv'],
      ['NUM', 'NUM', 'Números', 'Nm'], ['DEU', 'DEU', 'Deuteronômio', 'Dt'] ] },
    { nome: 'Livros Históricos', livros: [
      ['JOS', 'JOS', 'Josué', 'Js'], ['JDG', 'JDG', 'Juízes', 'Jz'], ['RUT', 'RUT', 'Rute', 'Rt'],
      ['1SA', '1SA', '1 Samuel', '1Sm'], ['2SA', '2SA', '2 Samuel', '2Sm'],
      ['1KI', '1KI', '1 Reis', '1Rs'], ['2KI', '2KI', '2 Reis', '2Rs'],
      ['1CH', '1CH', '1 Crônicas', '1Cr'], ['2CH', '2CH', '2 Crônicas', '2Cr'],
      ['EZR', 'EZR', 'Esdras', 'Esd'], ['NEH', 'NEH', 'Neemias', 'Ne'],
      ['TOB', 'TOB', 'Tobias', 'Tb'], ['JDT', 'JDT', 'Judite', 'Jt'], ['EST', 'ESG', 'Ester', 'Est'],
      ['1MA', '1MA', '1 Macabeus', '1Mc'], ['2MA', '2MA', '2 Macabeus', '2Mc'] ] },
    { nome: 'Livros Sapienciais', livros: [
      ['JOB', 'JOB', 'Jó', 'Jó'], ['PSA', 'PSA', 'Salmos', 'Sl'], ['PRO', 'PRO', 'Provérbios', 'Pr'],
      ['ECC', 'ECC', 'Eclesiastes', 'Ecl'], ['SNG', 'SNG', 'Cântico dos Cânticos', 'Ct'],
      ['WIS', 'WIS', 'Sabedoria', 'Sb'], ['SIR', 'SIR', 'Eclesiástico', 'Eclo'] ] },
    { nome: 'Livros Proféticos', livros: [
      ['ISA', 'ISA', 'Isaías', 'Is'], ['JER', 'JER', 'Jeremias', 'Jr'], ['LAM', 'LAM', 'Lamentações', 'Lm'],
      ['BAR', 'BAR', 'Baruc', 'Br'], ['EZK', 'EZK', 'Ezequiel', 'Ez'], ['DAN', 'DAG', 'Daniel', 'Dn'],
      ['HOS', 'HOS', 'Oseias', 'Os'], ['JOL', 'JOL', 'Joel', 'Jl'], ['AMO', 'AMO', 'Amós', 'Am'],
      ['OBA', 'OBA', 'Abdias', 'Ab'], ['JON', 'JON', 'Jonas', 'Jn'], ['MIC', 'MIC', 'Miqueias', 'Mq'],
      ['NAM', 'NAM', 'Naum', 'Na'], ['HAB', 'HAB', 'Habacuc', 'Hab'], ['ZEP', 'ZEP', 'Sofonias', 'Sf'],
      ['HAG', 'HAG', 'Ageu', 'Ag'], ['ZEC', 'ZEC', 'Zacarias', 'Zc'], ['MAL', 'MAL', 'Malaquias', 'Ml'] ] },
  ] },
  { testamento: 'Novo Testamento', grupos: [
    { nome: 'Evangelhos', livros: [
      ['MAT', 'MAT', 'Mateus', 'Mt'], ['MRK', 'MRK', 'Marcos', 'Mc'], ['LUK', 'LUK', 'Lucas', 'Lc'], ['JHN', 'JHN', 'João', 'Jo'] ] },
    { nome: 'Atos', livros: [ ['ACT', 'ACT', 'Atos dos Apóstolos', 'At'] ] },
    { nome: 'Cartas de São Paulo', livros: [
      ['ROM', 'ROM', 'Romanos', 'Rm'], ['1CO', '1CO', '1 Coríntios', '1Cor'], ['2CO', '2CO', '2 Coríntios', '2Cor'],
      ['GAL', 'GAL', 'Gálatas', 'Gl'], ['EPH', 'EPH', 'Efésios', 'Ef'], ['PHP', 'PHP', 'Filipenses', 'Fl'],
      ['COL', 'COL', 'Colossenses', 'Cl'], ['1TH', '1TH', '1 Tessalonicenses', '1Ts'], ['2TH', '2TH', '2 Tessalonicenses', '2Ts'],
      ['1TI', '1TI', '1 Timóteo', '1Tm'], ['2TI', '2TI', '2 Timóteo', '2Tm'], ['TIT', 'TIT', 'Tito', 'Tt'],
      ['PHM', 'PHM', 'Filêmon', 'Fm'], ['HEB', 'HEB', 'Hebreus', 'Hb'] ] },
    { nome: 'Cartas Católicas', livros: [
      ['JAS', 'JAS', 'Tiago', 'Tg'], ['1PE', '1PE', '1 Pedro', '1Pd'], ['2PE', '2PE', '2 Pedro', '2Pd'],
      ['1JN', '1JN', '1 João', '1Jo'], ['2JN', '2JN', '2 João', '2Jo'], ['3JN', '3JN', '3 João', '3Jo'], ['JUD', 'JUD', 'Judas', 'Jd'] ] },
    { nome: 'Apocalipse', livros: [ ['REV', 'REV', 'Apocalipse', 'Ap'] ] },
  ] },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const BLOCOS = { p: 'p', m: 'm', nb: 'm', pi1: 'pi', mi: 'pi', li1: 'li', pc: 'pc', q1: 'q1', q2: 'q2', q3: 'q3', d: 'd', sp: 'sp' };
const TITULOS = { s1: 's', ms1: 'ms' };
const IGNORAR_LINHA = new Set(['id', 'ide', 'h', 'toc1', 'toc2', 'toc3', 'mt1', 'mt2', 'mt3', 'cl', 'cp']);

function converter(usfm) {
  const tokens = [];
  const re = /\\(\+?)([a-z]+[0-9]*)(\*?)/g;
  let pos = 0, m;
  while ((m = re.exec(usfm))) {
    if (m.index > pos) tokens.push({ texto: usfm.slice(pos, m.index) });
    tokens.push({ marca: m[2], fecha: m[3] === '*' });
    pos = re.lastIndex;
    if (!m[3] && usfm[pos] === ' ') pos++; // espaço separador após marcador de abertura
  }
  if (pos < usfm.length) tokens.push({ texto: usfm.slice(pos) });

  const capitulos = [];
  let intro = '';
  let cap = null;          // { html, notas }
  let bloco = null;        // classe do bloco aberto
  let versiculo = null;    // número do versículo corrente
  let spanAberto = false;
  let wj = false;
  let pulaLinha = false;   // descarta texto até o fim da linha (cabeçalhos)
  let modoIntro = null;    // 'h' | 'p' enquanto fora dos capítulos
  let nota = null;         // { html, pular, it }
  let aguardaNum = null;   // 'c' | 'v'
  let limpo = true;        // início de bloco/versículo: remove espaço inicial

  const out = (s) => { if (cap) cap.html += s; };
  const fechaSpan = () => { if (spanAberto) { out('</span>'); spanAberto = false; } };
  const fechaBloco = () => {
    fechaSpan();
    if (bloco) { out(bloco.startsWith('h') ? '</h3>' : '</p>'); bloco = null; }
  };
  const abreBloco = (cls, titulo) => {
    fechaBloco();
    if (!cap) return;
    out(titulo ? `<h3 class="${cls}">` : `<p class="${cls}">`);
    bloco = titulo ? 'h' + cls : cls;
    limpo = true;
    if (titulo || cls === 'd' || cls === 'sp') return;
    if (versiculo !== null) { out(`<span class="v" data-v="${versiculo}">`); spanAberto = true; }
  };
  const texto = (t) => {
    t = t.replace(/\s+/g, ' ');
    if (nota) { if (!nota.pular) nota.html += nota.it ? `<i>${esc(t)}</i>` : esc(t); return; }
    if (!cap) {
      if (modoIntro && t.trim()) intro += esc(t);
      return;
    }
    if (limpo) t = t.replace(/^ /, '');
    if (!t) return;
    if (!bloco) { if (!t.trim()) return; abreBloco('p'); t = t.replace(/^ /, ''); }
    limpo = false;
    out(wj ? `<span class="wj">${esc(t)}</span>` : esc(t));
  };

  for (const tk of tokens) {
    if (tk.texto !== undefined) {
      let t = tk.texto;
      if (aguardaNum) {
        const mm = /^\s*(\d+)[ \t]?/.exec(t);
        const n = mm ? Number(mm[1]) : null;
        t = mm ? t.slice(mm[0].length) : t;
        if (aguardaNum === 'c') {
          fechaBloco();
          modoIntro = null;
          cap = { n, html: '', notas: [] };
          capitulos.push(cap);
          versiculo = null;
        } else {
          fechaSpan();
          versiculo = n;
          if (!bloco || bloco.startsWith('h') || bloco === 'd' || bloco === 'sp') { versiculo = null; abreBloco('p'); versiculo = n; }
          else if (!limpo) out(' ');
          out(`<span class="v" data-v="${n}" id="v${n}"><b class="vn">${n}</b>`);
          spanAberto = true;
          limpo = true;
        }
        aguardaNum = null;
      }
      if (pulaLinha) {
        const i = t.indexOf('\n');
        if (i < 0) continue;
        t = t.slice(i + 1); pulaLinha = false;
      }
      texto(t);
      continue;
    }
    const k = tk.marca;
    if (nota) {
      if ((k === 'f' || k === 'x') && tk.fecha) {
        const h = nota.html.replace(/^\s*\+\s*/, '').trim();
        if (cap && h) {
          cap.notas.push({ v: versiculo, h });
          const i = cap.notas.length;
          out(`<a class="fn" href="#nota${i}" id="ref${i}" aria-label="Nota ${i}">${i}</a>`);
        }
        nota = null;
      } else if (tk.fecha) { nota.it = false; }
      else if (k === 'fr' || k === 'xo') { nota.pular = true; }
      else if (k === 'ft' || k === 'xt' || k === 'fl') { nota.pular = false; nota.it = false; }
      else if (k === 'fq' || k === 'fqa') { nota.pular = false; nota.it = true; }
      else if (k === 'bk') { nota.it = true; }
      continue;
    }
    if (k === 'f' || k === 'x') { nota = { html: '', pular: false, it: false }; continue; }
    if (k === 'wj') { wj = !tk.fecha; continue; }
    if (k === 'qs') { out(tk.fecha ? '</i>' : ' <i class="qs">'); continue; }
    if (k === 'bk') { out(tk.fecha ? '</cite>' : '<cite>'); continue; }
    if (k === 'wh') continue;
    if (k === 'c') { aguardaNum = 'c'; pulaLinha = false; continue; }
    if (k === 'v') { aguardaNum = 'v'; continue; }
    if (IGNORAR_LINHA.has(k)) { pulaLinha = true; continue; }
    if (k === 'is1') { intro += fechaIntroDepois + '<h3>'; modoIntro = 'h'; pulaLinha = false; fechaIntroDepois = '</h3>'; continue; }
    if (k === 'ip') { if (fechaIntroDepois) { intro += fechaIntroDepois; } intro += '<p>'; fechaIntroDepois = '</p>'; modoIntro = 'p'; continue; }
    if (k === 'b') { fechaBloco(); out('<div class="b"></div>'); continue; }
    if (TITULOS[k]) { abreBloco(TITULOS[k], true); continue; }
    if (BLOCOS[k]) { abreBloco(BLOCOS[k]); continue; }
    throw new Error('Marcador USFM não tratado: \\' + k);
  }
  fechaBloco();
  if (fechaIntroDepois) { intro += fechaIntroDepois; fechaIntroDepois = ''; }

  return {
    intro: intro.trim(),
    capitulos: capitulos.map((c) => ({
      html: c.html.replace(/<span class="v" data-v="\d+">\s*<\/span>/g, '').replace(/<p class="[a-z0-9]+">\s*<\/p>/g, '').replace(/ +<\/span>/g, '</span>'),
      notas: c.notas,
    })),
  };
}
let fechaIntroDepois = '';

const indice = [];
let total = 0;
for (const t of CANON) {
  const grupos = [];
  for (const g of t.grupos) {
    const livros = [];
    for (const [id, arq, nome, abrev] of g.livros) {
      const usfm = readFileSync(join(dirFonte, arq + '.usfm'), 'utf8').replace(/^﻿/, '').replace(/\r/g, '');
      const livro = converter(usfm);
      writeFileSync(join(dirSaida, id + '.js'), `BIBLIA.registrar(${JSON.stringify(id)},${JSON.stringify(livro)});\n`);
      livros.push({ id, nome, abrev, caps: livro.capitulos.length });
      total++;
    }
    grupos.push({ nome: g.nome, livros });
  }
  indice.push({ testamento: t.testamento, grupos });
}
writeFileSync(join(raiz, 'dados', 'indice.js'), `window.BIBLIA_INDICE=${JSON.stringify(indice)};\n`);
console.log(`${total} livros gerados.`);
