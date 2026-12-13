// Baixa o RSS em português do Vatican News e grava dados/noticias.json (lido pela tela Início).
// O navegador não consegue ler o RSS direto (o site do Vaticano não libera acesso entre domínios),
// por isso este script roda de hora em hora no GitHub Actions (.github/workflows/noticias.yml).
// Uso manual: node ferramentas/atualizar-noticias.mjs
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const FEED = 'https://www.vaticannews.va/pt.rss.xml';
const DESTINO = fileURLToPath(new URL('../dados/noticias.json', import.meta.url));
const MAXIMO = 8;
const SITE = /^https:\/\/www\.vaticannews\.va\//;

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', ndash: '–', mdash: '—', hellip: '…' };
const decodificar = (s) => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (tudo, e) => {
  if (e[0] === '#') { const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return Number.isFinite(n) ? String.fromCodePoint(n) : tudo; }
  return ENTIDADES[e.toLowerCase()] ?? tudo;
});
const campo = (xml, nome) => {
  const m = new RegExp(`<${nome}[^>]*>([\\s\\S]*?)</${nome}>`).exec(xml);
  return m ? m[1].replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1').trim() : '';
};
const texto = (html) => decodificar(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const cortar = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)).replace(/[\s,;:.–—-]+$/, '') + '…');

const resp = await fetch(FEED, { headers: { 'User-Agent': 'Mozilla/5.0 (leitor de RSS)' } });
if (!resp.ok) throw new Error(`Feed respondeu HTTP ${resp.status}`);
const xml = await resp.text();

const itens = [];
for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
  const bloco = m[1];
  const link = campo(bloco, 'link');
  const titulo = texto(campo(bloco, 'title'));
  const data = new Date(campo(bloco, 'pubDate'));
  if (!SITE.test(link) || !titulo || Number.isNaN(data.getTime())) continue;
  // O resumo é o primeiro parágrafo da descrição (o segundo é só o link "Leia tudo").
  const primeiro = /<p>([\s\S]*?)<\/p>/.exec(campo(bloco, 'description'));
  const imagem = (/<media:content[^>]*\burl="([^"]+)"/.exec(bloco) || [])[1] || '';
  itens.push({ titulo, link, data: data.toISOString(), resumo: cortar(texto(primeiro ? primeiro[1] : ''), 180), imagem: SITE.test(imagem) ? imagem : '' });
  if (itens.length === MAXIMO) break;
}
if (!itens.length) throw new Error('Nenhuma notícia encontrada no feed; dados/noticias.json não foi alterado.');

let anterior = null;
try { anterior = JSON.parse(await readFile(DESTINO, 'utf8')); } catch { /* primeira vez */ }
if (anterior && JSON.stringify(anterior.itens) === JSON.stringify(itens)) {
  console.log('Sem notícias novas.');
} else {
  await writeFile(DESTINO, JSON.stringify({ atualizado: new Date().toISOString(), fonte: 'Vatican News', itens }, null, 1) + '\n');
  console.log(`dados/noticias.json atualizado com ${itens.length} notícias.`);
}
