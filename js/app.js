(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const INDICE = window.BIBLIA_INDICE;
  const LIVROS = [];
  INDICE.forEach((t) => t.grupos.forEach((g) => g.livros.forEach((l) => LIVROS.push(l))));
  const POR_ID = Object.fromEntries(LIVROS.map((l, i) => [l.id, { ...l, pos: i }]));

  // ---------- Armazenamento ----------
  let aoGuardar = null; // avisa a sincronização da conta quando um dado do usuário muda
  const guardar = (chave, valor) => { guardarLocal(chave, valor); if (aoGuardar) aoGuardar(chave); };
  const guardarLocal = (chave, valor) => { try { localStorage.setItem('biblia.' + chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ } };
  const ler = (chave, padrao) => {
    try { const v = JSON.parse(localStorage.getItem('biblia.' + chave)); return v ?? padrao; } catch { return padrao; }
  };

  // ---------- Carga dos livros ----------
  const carregados = {};
  const pendentes = {};
  window.BIBLIA = { registrar(id, dados) { carregados[id] = dados; } };
  function carregarLivro(id) {
    if (carregados[id]) return Promise.resolve(carregados[id]);
    if (!pendentes[id]) {
      pendentes[id] = new Promise((ok, erro) => {
        const s = document.createElement('script');
        s.src = `dados/livros/${id}.js`;
        s.onload = () => (carregados[id] ? ok(carregados[id]) : erro(new Error('Livro vazio')));
        s.onerror = () => { delete pendentes[id]; erro(new Error('Falha ao carregar o livro')); };
        document.head.append(s);
      });
    }
    return pendentes[id];
  }

  // ---------- Ajustes ----------
  const PADRAO = {
    tema: 'auto', tam: 20, fonte: 'serifa', linha: '1.7', largura: '42',
    numeros: true, porLinha: false, justificar: false, notas: true, vermelho: true,
    voz: '', velocidade: 1,
  };
  let ajustes = { ...PADRAO, ...ler('ajustes', {}) };
  const elCap = $('#capitulo');
  const form = $('#form-ajustes');

  function aplicarAjustes() {
    const r = document.documentElement;
    if (ajustes.tema === 'auto') r.removeAttribute('data-tema'); else r.dataset.tema = ajustes.tema;
    r.dataset.fonte = ajustes.fonte;
    r.style.setProperty('--tam', ajustes.tam + 'px');
    r.style.setProperty('--linha', ajustes.linha);
    r.style.setProperty('--largura', ajustes.largura + 'rem');
    elCap.classList.toggle('sem-numeros', !ajustes.numeros);
    elCap.classList.toggle('por-linha', ajustes.porLinha);
    elCap.classList.toggle('justificar', ajustes.justificar);
    elCap.classList.toggle('sem-notas', !ajustes.notas);
    elCap.classList.toggle('vermelho', ajustes.vermelho);
  }
  function preencherForm() {
    for (const nome of ['tema', 'fonte', 'linha', 'largura']) {
      form.querySelectorAll(`[name="${nome}"]`).forEach((i) => { i.checked = i.value === String(ajustes[nome]); });
    }
    for (const nome of ['numeros', 'porLinha', 'justificar', 'notas', 'vermelho']) form.elements[nome].checked = ajustes[nome];
    $('#fonte-valor').textContent = ajustes.tam;
    $('#velocidade').value = ajustes.velocidade;
    $('#velocidade-valor').textContent = Number(ajustes.velocidade).toFixed(1);
    $('#voz').value = ajustes.voz;
  }
  function mudarAjuste(nome, valor) {
    ajustes[nome] = valor;
    guardar('ajustes', ajustes);
    aplicarAjustes();
    preencherForm();
  }
  form.addEventListener('change', (e) => {
    const i = e.target;
    if (!i.name) return;
    mudarAjuste(i.name, i.type === 'checkbox' ? i.checked : i.type === 'range' ? Number(i.value) : i.value);
  });
  $('#velocidade').addEventListener('input', (e) => { $('#velocidade-valor').textContent = Number(e.target.value).toFixed(1); });
  const mudarTam = (d) => mudarAjuste('tam', Math.min(44, Math.max(14, ajustes.tam + d)));
  $('#fonte-menor').addEventListener('click', () => mudarTam(-2));
  $('#fonte-maior').addEventListener('click', () => mudarTam(2));
  $('#ajustes-padrao').addEventListener('click', () => { ajustes = { ...PADRAO }; guardar('ajustes', ajustes); aplicarAjustes(); preencherForm(); });

  // ---------- Navegação ----------
  let atual = null; // { id, cap }
  let destaques = ler('destaques', {});
  const selecao = new Set();

  function lerHash() {
    const m = /^#\/([A-Z0-9]{3})\/(\d+)(?:\/(\d+))?$/.exec(location.hash);
    if (!m || !POR_ID[m[1]]) return null;
    const cap = Number(m[2]);
    if (cap < 1 || cap > POR_ID[m[1]].caps) return null;
    return { id: m[1], cap, v: m[3] ? Number(m[3]) : null };
  }
  function irPara(id, cap, v) {
    const h = `#/${id}/${cap}` + (v ? `/${v}` : '');
    if (location.hash === h) mostrar(); else location.hash = h;
  }
  function vizinho(delta) {
    if (!atual) return null;
    const l = POR_ID[atual.id];
    const cap = atual.cap + delta;
    if (cap >= 1 && cap <= l.caps) return { id: l.id, cap };
    const outro = LIVROS[l.pos + delta];
    if (!outro) return null;
    return { id: outro.id, cap: delta > 0 ? 1 : outro.caps };
  }
  const nomeCap = (id, cap) => `${POR_ID[id].nome} ${cap}`;

  let continuarAudio = false;
  let primeira = true;

  function alternarTela(tela) { // 'inicio' | 'biblia' | 'liturgia' | 'oracoes'
    const naBiblia = tela === 'biblia';
    const marcar = (el, sim) => { if (sim) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); };
    $('#inicio').hidden = tela !== 'inicio';
    $('#liturgia').hidden = tela !== 'liturgia';
    $('#biblia').hidden = !naBiblia;
    $('#btn-livros').hidden = !naBiblia;
    $('#topo-acoes').hidden = !naBiblia;
    $('#titulo-tela').hidden = naBiblia;
    $('#oracoes').hidden = tela !== 'oracoes';
    $('#pedidos').hidden = tela !== 'pedidos';
    $('#titulo-tela').textContent = { liturgia: 'Liturgia Diária', oracoes: 'Orações', pedidos: 'Pedidos de oração' }[tela] || 'Início';
    marcar($('#menu-pedidos'), tela === 'pedidos');
    marcar($('#menu-oracoes'), tela === 'oracoes');
    $('#pular').href = naBiblia ? '#texto' : '#' + tela;
    marcar($('#menu-inicio'), tela === 'inicio');
    marcar($('#menu-biblia'), naBiblia);
    marcar($('#menu-liturgia'), tela === 'liturgia');
  }
  // ---------- Liturgia Diária ----------
  const API_LITURGIA = 'https://liturgia.up.railway.app/v2/';
  const escHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const CORES_LITURGICAS = { roxo: '#6b3fa0', verde: '#2e7d32', branco: '#ffffff', vermelho: '#c62828', rosa: '#e991b0', preto: '#111111', dourado: '#c9a227' };
  let liturgiaExibida = null;

  // Os números de versículo vêm colados ao texto ("18Ah, se..."): viram sobrescrito.
  const textoLiturgico = (t) => escHtml(t).split(/\n+/).filter((p) => p.trim())
    .map((p) => `<p>${p.replace(/(^|[\s“‘(])(\d{1,3})(?=[A-Za-zÀ-ÿ“‘«])/g, '$1<sup class="lit-v">$2</sup>')}</p>`).join('');
  function blocoLeitura(rotulo, itens) {
    if (!Array.isArray(itens)) return '';
    const validos = itens.filter((l) => l && typeof l === 'object' && l.texto);
    return validos.map((l, i) => `<section class="lit-secao"><h2>${escHtml(rotulo)}${validos.length > 1 ? ` <span class="lit-opcao">(opção ${i + 1})</span>` : ''}</h2>`
      + (l.referencia ? `<p class="lit-ref">${escHtml(l.referencia)}</p>` : '')
      + (l.titulo ? `<p class="lit-titulo">${escHtml(l.titulo)}</p>` : '')
      + (l.refrao ? `<p class="lit-refrao"><strong>Refrão:</strong> ${escHtml(l.refrao)}</p>` : '')
      + `<div class="lit-texto">${textoLiturgico(l.texto)}</div></section>`).join('');
  }
  const blocoTexto = (rotulo, texto) => (texto && typeof texto === 'string'
    ? `<section class="lit-secao"><h2>${escHtml(rotulo)}</h2><div class="lit-texto">${textoLiturgico(texto)}</div></section>` : '');
  const blocosExtras = (itens, padrao) => (Array.isArray(itens) ? itens : []).map((x) => {
    if (!x || typeof x !== 'object') return '';
    const rotulo = x.tipo || x.titulo || padrao;
    return x.referencia || x.refrao ? blocoLeitura(rotulo, [{ ...x, titulo: x.tipo ? x.titulo : '' }]) : blocoTexto(rotulo, x.texto);
  }).join('');

  function renderizarLiturgia(d) {
    const l = d.leituras || {}, o = d.oracoes || {}, a = d.antifonas || {};
    const cor = String(d.cor || '').trim();
    const corCss = CORES_LITURGICAS[cor.toLowerCase()];
    let html = `<p class="lit-dia">${escHtml(d.liturgia || '')}</p>`;
    if (cor) html += `<p class="lit-cor">${corCss ? `<span class="lit-cor-amostra" style="background:${corCss}" aria-hidden="true"></span>` : ''}Cor litúrgica: <strong>${escHtml(cor)}</strong></p>`;
    html += blocoTexto('Antífona de entrada', a.entrada)
      + blocoTexto('Oração do dia', o.coleta)
      + blocoLeitura('Primeira leitura', l.primeiraLeitura)
      + blocoLeitura('Salmo responsorial', l.salmo)
      + blocoLeitura('Segunda leitura', l.segundaLeitura)
      + blocoLeitura('Evangelho', l.evangelho)
      + blocosExtras(l.extras, 'Leitura')
      + blocoTexto('Oração sobre as oferendas', o.oferendas)
      + blocoTexto('Antífona da comunhão', a.comunhao)
      + blocoTexto('Oração depois da comunhão', o.comunhao)
      + blocosExtras(o.extras, 'Oração');
    $('#lit-corpo').innerHTML = html;
  }
  const liturgias = {}; // liturgias já carregadas nesta sessão, por data (AAAA-MM-DD)
  let pedidoLiturgia = 0;
  const dataIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  async function obterLiturgia(iso) {
    if (liturgias[iso]) return liturgias[iso];
    const guardada = ler('liturgia', null);
    if (guardada && guardada.chave === iso && guardada.dados) return (liturgias[iso] = guardada.dados);
    const [ano, mes, dia] = iso.split('-').map(Number);
    const r = await fetch(`${API_LITURGIA}?dia=${dia}&mes=${mes}&ano=${ano}`);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json();
    if (!d || !d.leituras) throw new Error('Resposta inesperada');
    liturgias[iso] = d;
    if (iso === dataIso(new Date())) guardarLocal('liturgia', { chave: iso, dados: d }); // a de hoje fica disponível sem internet
    return d;
  }
  async function carregarLiturgia(iso) {
    const hojeIso = dataIso(new Date());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) iso = hojeIso;
    const [ano, mes, dia] = iso.split('-').map(Number);
    $('#lit-campo-data').value = iso;
    $('#lit-semana').textContent = new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', { weekday: 'long' }) + (iso === hojeIso ? ' (hoje)' : '');
    $('#lit-hoje').hidden = iso === hojeIso;
    if (liturgiaExibida === iso) return;
    const pedido = ++pedidoLiturgia;
    liturgiaExibida = null;
    if (!liturgias[iso]) $('#lit-corpo').innerHTML = '<p class="aviso">Carregando a liturgia…</p>';
    try {
      const d = await obterLiturgia(iso);
      if (pedido !== pedidoLiturgia) return; // a pessoa já escolheu outra data
      renderizarLiturgia(d);
      liturgiaExibida = iso;
      $('#anuncio').textContent = `Liturgia carregada: ${d.liturgia || ''}`;
    } catch {
      if (pedido !== pedidoLiturgia) return;
      $('#lit-corpo').innerHTML = '<p class="aviso" role="alert">Não foi possível carregar a liturgia desta data. Verifique a internet ou escolha outra data.</p><p class="aviso"><button type="button" id="lit-tentar" class="btn-secundario">Tentar de novo</button></p>';
    }
  }
  function mostrarLiturgia() {
    pararAudio();
    limparSelecao();
    alternarTela('liturgia');
    document.title = 'Liturgia Diária';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Liturgia Diária'; $('#liturgia').focus({ preventScroll: true }); }
    primeira = false;
    carregarLiturgia(dataIso(new Date())); // ao entrar, sempre a liturgia de hoje
  }
  $('#lit-corpo').addEventListener('click', (e) => { if (e.target.closest('#lit-tentar')) carregarLiturgia($('#lit-campo-data').value); });
  $('#lit-campo-data').addEventListener('change', (e) => { if (e.target.value) carregarLiturgia(e.target.value); });
  $('#lit-hoje').addEventListener('click', () => carregarLiturgia(dataIso(new Date())));

  // ---------- Orações ----------
  const ORACOES = window.ORACOES || [];
  const ORACAO_POR_ID = {};
  ORACOES.forEach((c) => c.itens.forEach((o, i) => { ORACAO_POR_ID[o.id] = { ...o, cat: c, pos: i }; }));
  const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  // {texto|destino} vira link interno; o restante é texto puro.
  const trechoOracao = (t) => escHtml(t).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<a href="#/$2">$1</a>');
  function htmlOracao(texto) {
    return String(texto).trim().split(/\n\s*\n/).map((bloco) => {
      const linhas = bloco.split('\n').map((l) => l.trim()).filter(Boolean);
      if (!linhas.length) return '';
      if (linhas[0].startsWith('# ')) return `<h2>${trechoOracao(linhas[0].slice(2))}</h2>`;
      if (linhas.every((l) => l.startsWith('- '))) return `<ul>${linhas.map((l) => `<li>${trechoOracao(l.slice(2))}</li>`).join('')}</ul>`;
      if (linhas[0].startsWith('> ')) return `<p class="ora-rubrica">${linhas.map((l) => trechoOracao(l.replace(/^> ?/, ''))).join('<br>')}</p>`;
      return `<p>${linhas.map((l) => trechoOracao(l).replace(/^([VR])\. /, '<b class="ora-vr">$1.</b> ')).join('<br>')}</p>`;
    }).join('');
  }
  // Mostra um dos painéis da tela Orações: a lista, uma oração, o terço interativo ou as novenas.
  const painelOracoes = (qual) => ['ora-indice', 'ora-leitura', 'ora-terco', 'ora-novenas'].forEach((id) => { $('#' + id).hidden = id !== qual; });
  const SETA_ORACAO = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function listarOracoes() {
    const filtro = semAcento($('#ora-filtro').value.trim());
    const html = ORACOES.map((c) => {
      const itens = c.itens.filter((o) => !filtro || semAcento(o.nome).includes(filtro) || semAcento(c.nome).includes(filtro));
      if (!itens.length) return '';
      return `<section class="ora-cat" aria-labelledby="ora-cat-${c.id}"><h2 id="ora-cat-${c.id}">${escHtml(c.nome)}</h2><p class="ora-desc">${escHtml(c.desc)}</p><ul>`
        + itens.map((o) => `<li><a href="#/oracoes/${o.id}"><span>${escHtml(o.nome)}</span>${SETA_ORACAO}</a></li>`).join('') + '</ul></section>';
    }).join('');
    $('#ora-lista').innerHTML = html || '<p class="aviso">Nenhuma oração encontrada.</p>';
  }
  $('#ora-filtro').addEventListener('input', listarOracoes);
  let rolagemOracoes = 0; // para voltar ao mesmo ponto da lista depois de ler uma oração
  function mostrarOracoes(id) {
    pararAudio();
    limparSelecao();
    const o = id ? ORACAO_POR_ID[id] : null;
    const vindoDaLista = !$('#oracoes').hidden && !$('#ora-indice').hidden;
    if (o && vindoDaLista) rolagemOracoes = window.scrollY;
    alternarTela('oracoes');
    painelOracoes(o ? 'ora-leitura' : 'ora-indice');
    if (o) {
      const ant = o.cat.itens[o.pos - 1], prox = o.cat.itens[o.pos + 1];
      const hoje = Array.isArray(o.hoje) ? o.hoje[new Date().getDay()] : '';
      $('#ora-leitura').innerHTML = '<a class="ora-voltar" href="#/oracoes">← Todas as orações</a>'
        + `<p class="sobrelinha">${escHtml(o.cat.nome)}</p><h1>${escHtml(o.nome)}</h1>`
        + (hoje ? `<p class="ora-hoje">${trechoOracao(hoje)}</p>` : '')
        + (o.id === 'santo-terco' && window.TERCO ? '<p><a class="btn-primario terco-rezar" href="#/terco">Rezar o terço interativo</a></p>' : '')
        + `<div class="ora-texto">${htmlOracao(o.texto)}</div>`
        + '<nav class="ora-nav" aria-label="Outras orações">'
        + (ant ? `<a href="#/oracoes/${ant.id}">← ${escHtml(ant.nome)}</a>` : '<span></span>')
        + (prox ? `<a href="#/oracoes/${prox.id}">${escHtml(prox.nome)} →</a>` : '<span></span>') + '</nav>';
      document.title = `${o.nome} — Orações`;
      window.scrollTo(0, 0);
    } else {
      listarOracoes();
      atualizarEntradaNovenas();
      document.title = 'Orações';
      window.scrollTo(0, id ? 0 : rolagemOracoes);
      rolagemOracoes = 0;
    }
    if (!primeira) { $('#anuncio').textContent = o ? o.nome : 'Orações'; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }

  // ---------- Terço interativo ----------
  const TERCO = window.TERCO || null;
  // Ordem em que as contas são percorridas: cruz, haste (p1 a p5), as 54 contas do laço e a medalha.
  const ORDEM_CONTAS = ['cruz', 'p1', 'p2', 'p3', 'p4', 'p5', ...Array.from({ length: 54 }, (_, i) => 'l' + (i + 1)), 'medalha'];
  const VIB_CONTA = 35, VIB_GRANDE = [70, 50, 70], VIB_GLORIA = 120, VIB_FIM = [120, 80, 120, 80, 250];
  let terco = null;        // { grupo, passo, dia }
  let passosTerco = [];
  let pontosTerco = null;  // posição de cada conta no desenho
  let travaTela = null;
  const textoDe = (id) => (ORACAO_POR_ID[id] ? ORACAO_POR_ID[id].texto.trim() : '');
  const grupoTerco = (id) => TERCO.misterios.find((g) => g.id === id) || TERCO.misterios[0];

  function montarPassos(g) {
    const P = [];
    const p = (conta, titulo, onde, texto, vib, misterio) => P.push({ conta, titulo, onde, texto, vib, misterio: !!misterio });
    p('cruz', 'Sinal da Cruz', 'Início · na cruz', textoDe('sinal-da-cruz'), VIB_GRANDE);
    p('cruz', 'Creio', 'Início · na cruz', textoDe('credo'), VIB_CONTA);
    p('p1', 'Pai-Nosso', 'Início · primeira conta', textoDe('pai-nosso'), VIB_GRANDE);
    ['da fé', 'da esperança', 'da caridade'].forEach((v, i) => p('p' + (i + 2), 'Ave-Maria', `Início · ${i + 1}ª Ave-Maria de 3`, `> Pedindo o aumento ${v}.\n\n${textoDe('ave-maria')}`, VIB_CONTA));
    p('p4', 'Glória ao Pai', 'Início', textoDe('gloria-ao-pai'), VIB_GLORIA);
    g.itens.forEach((m, d) => {
      const n = d + 1;
      p(d ? 'l' + 11 * d : 'p5', m.titulo.replace(/\.$/, ''), `${n}º mistério ${g.singular}`,
        (m.destino ? `> Leitura: {${m.ref}|${m.destino}}\n\n` : '') + `# Pai-Nosso\n\n${textoDe('pai-nosso')}`, VIB_GRANDE, true);
      for (let a = 1; a <= 10; a++) p('l' + (11 * d + a), 'Ave-Maria', `${n}º mistério · ${a}ª Ave-Maria de 10`, textoDe('ave-maria'), VIB_CONTA);
      p('l' + (11 * d + 10), 'Glória ao Pai', `${n}º mistério · fim da dezena`, `${textoDe('gloria-ao-pai')}\n\n# Jaculatória\n\n${TERCO.jaculatoria}`, VIB_GLORIA);
    });
    p('medalha', 'Salve-Rainha', 'Conclusão', textoDe('salve-rainha'), VIB_GRANDE);
    P.push({ conta: 'medalha', fim: true, titulo: 'Terço concluído', onde: g.nome, texto: TERCO.conclusao, vib: VIB_FIM });
    return P;
  }

  function desenharTerco() {
    const cx = 160, cy = 86, rx = 140, ry = 72, N = 55, base = cy + ry;
    // Contas a distâncias iguais ao longo da elipse, a partir da medalha (embaixo).
    const amostra = [];
    let total = 0, ant = null;
    for (let i = 0; i <= 2880; i++) {
      const t = (i / 2880) * 2 * Math.PI;
      const pt = { x: cx - rx * Math.sin(t), y: cy + ry * Math.cos(t) };
      if (ant) total += Math.hypot(pt.x - ant.x, pt.y - ant.y);
      amostra.push({ x: pt.x, y: pt.y, s: total });
      ant = pt;
    }
    pontosTerco = {};
    let j = 0;
    for (let k = 0; k < N; k++) {
      const alvo = (total * k) / N;
      while (amostra[j].s < alvo) j++;
      pontosTerco[k ? 'l' + k : 'medalha'] = { x: amostra[j].x, y: amostra[j].y, r: k === 0 ? 7.5 : k % 11 === 0 ? 6 : 4.2 };
    }
    [['p5', 19, 6], ['p4', 33, 4.2], ['p3', 45, 4.2], ['p2', 57, 4.2], ['p1', 71, 6]].forEach(([id, dy, r]) => { pontosTerco[id] = { x: cx, y: base + dy, r }; });
    pontosTerco.cruz = { x: cx, y: base + 97, r: 13 };
    const n = (v) => v.toFixed(1);
    const contas = ORDEM_CONTAS.filter((id) => id !== 'cruz').map((id) => {
      const c = pontosTerco[id];
      return `<circle class="terco-conta${c.r > 5 ? ' grande' : ''}" data-conta="${id}" cx="${n(c.x)}" cy="${n(c.y)}" r="${c.r}"/>`;
    }).join('');
    $('#terco-svg').innerHTML = `<ellipse class="terco-fio" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`
      + `<line class="terco-fio" x1="${cx}" y1="${base}" x2="${cx}" y2="${base + 84}"/>`
      + '<circle id="terco-halo" class="terco-halo" r="10"/>' + contas
      + `<path class="terco-conta grande" data-conta="cruz" d="M${cx - 3},${base + 82}h6v8h7v6h-7v16h-6v-16h-7v-6h7z"/>`;
  }

  function atualizarTerco() {
    const p = passosTerco[terco.passo], pos = ORDEM_CONTAS.indexOf(p.conta);
    $('#terco-svg').querySelectorAll('[data-conta]').forEach((el) => {
      const i = ORDEM_CONTAS.indexOf(el.dataset.conta);
      el.classList.toggle('feita', !!p.fim || i < pos);
      el.classList.toggle('atual', !p.fim && i === pos);
    });
    const halo = $('#terco-halo'), c = pontosTerco[p.conta];
    halo.style.display = p.fim ? 'none' : '';
    halo.setAttribute('cx', c.x.toFixed(1)); halo.setAttribute('cy', c.y.toFixed(1)); halo.setAttribute('r', (c.r + 6).toFixed(1));
    $('#terco-onde').textContent = p.onde;
    $('#terco-titulo').textContent = p.titulo;
    $('#terco-texto').innerHTML = htmlOracao(p.texto);
    $('#terco-cartao').classList.toggle('misterio', p.misterio);
    $('#terco-cartao').classList.toggle('fim', !!p.fim);
    $('#terco-voltar').disabled = terco.passo === 0;
    $('#terco-avancar').textContent = p.fim ? 'Rezar novamente' : 'Próxima conta';
    $('#terco-toque').disabled = !!p.fim;
    $('#terco-dica').hidden = terco.passo > 0;
    $('#terco-grupos').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.grupo === terco.grupo)));
    guardarLocal('terco', terco);
  }

  function moverTerco(delta) {
    const ultimo = passosTerco.length - 1;
    const novo = delta > 0 && terco.passo === ultimo ? 0 : Math.max(0, Math.min(terco.passo + delta, ultimo));
    if (novo === terco.passo) return;
    terco.passo = novo;
    atualizarTerco();
    if (navigator.vibrate && ler('tercoVibrar', true)) navigator.vibrate(delta > 0 ? passosTerco[novo].vib : 15);
    // Se a pessoa rolou a página para ler uma oração longa, volta ao início do cartão.
    const topo = $('#terco-cartao').getBoundingClientRect().top;
    if (topo < 0) window.scrollBy(0, topo - 70);
  }

  async function prenderTela() { // mantém a tela acesa enquanto se reza
    try {
      if (!navigator.wakeLock || travaTela) return;
      const trava = await navigator.wakeLock.request('screen');
      if ($('#ora-terco').hidden || $('#oracoes').hidden) { trava.release().catch(() => {}); return; }
      travaTela = trava;
      trava.addEventListener('release', () => { if (travaTela === trava) travaTela = null; });
    } catch { /* sem permissão ou sem suporte */ }
  }
  function soltarTela() { if (travaTela) { travaTela.release().catch(() => {}); travaTela = null; } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#oracoes').hidden && !$('#ora-terco').hidden) prenderTela(); });

  function mostrarTerco() {
    if (!TERCO) { mostrarOracoes(); return; }
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-terco');
    if (!pontosTerco) {
      desenharTerco();
      const doDia = TERCO.dias[new Date().getDay()];
      $('#terco-grupos').innerHTML = TERCO.misterios.map((g) => `<button type="button" data-grupo="${g.id}" aria-label="${escHtml(g.nome)}${g.id === doDia ? ' (de hoje)' : ''}">${escHtml(g.curto)}${g.id === doDia ? '<small>hoje</small>' : ''}</button>`).join('');
      $('#terco-vibrar').checked = ler('tercoVibrar', true);
      $('#terco-vibrar-rotulo').hidden = !navigator.vibrate;
      $('#terco-sem-vibrar').hidden = !!navigator.vibrate;
    }
    // Retoma o terço começado hoje; em outro dia, começa de novo com os mistérios do dia.
    const hoje = dataIso(new Date());
    if (!terco) { const s = ler('terco', null); if (s && s.dia === hoje && TERCO.misterios.some((g) => g.id === s.grupo)) terco = { grupo: s.grupo, passo: Number(s.passo) || 0, dia: hoje }; }
    if (!terco || terco.dia !== hoje) terco = { grupo: TERCO.dias[new Date().getDay()], passo: 0, dia: hoje };
    passosTerco = montarPassos(grupoTerco(terco.grupo));
    terco.passo = Math.max(0, Math.min(terco.passo, passosTerco.length - 1));
    atualizarTerco();
    prenderTela();
    document.title = 'Terço interativo — Orações';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Terço interativo'; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  $('#terco-toque').addEventListener('click', () => { if (!passosTerco[terco.passo].fim) moverTerco(1); });
  $('#terco-avancar').addEventListener('click', () => moverTerco(1));
  $('#terco-voltar').addEventListener('click', () => moverTerco(-1));
  $('#terco-reiniciar').addEventListener('click', () => {
    if (terco.passo > 0 && !passosTerco[terco.passo].fim && !window.confirm('Recomeçar o terço desde o início?')) return;
    terco.passo = 0; atualizarTerco(); window.scrollTo(0, 0);
  });
  $('#terco-grupos').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-grupo]');
    if (!b || b.dataset.grupo === terco.grupo) return;
    terco.grupo = b.dataset.grupo; // a posição é mantida: só mudam os mistérios
    passosTerco = montarPassos(grupoTerco(terco.grupo));
    atualizarTerco();
  });
  $('#terco-vibrar').addEventListener('change', (e) => { guardarLocal('tercoVibrar', e.target.checked); if (e.target.checked && navigator.vibrate) navigator.vibrate(VIB_CONTA); });
  document.addEventListener('keydown', (e) => {
    if ($('#oracoes').hidden || $('#ora-terco').hidden || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); if (!passosTerco[terco.passo].fim) moverTerco(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); moverTerco(-1); }
  });

  // ---------- Novenas ----------
  const NOVENAS = window.NOVENAS || [];
  const NOVENA_POR_ID = Object.fromEntries(NOVENAS.map((n) => [n.id, n]));
  const NOVE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  let novenas = ler('novenas', {}); // { idDaNovena: { dia: 'AAAA-MM-DD' em que foi rezado } }
  if (!novenas || typeof novenas !== 'object' || Array.isArray(novenas)) novenas = {};
  const marcasNovena = (id) => (novenas[id] && typeof novenas[id] === 'object' ? novenas[id] : {});
  const rezadosNovena = (id) => NOVE.filter((d) => marcasNovena(id)[d]).length;
  // Dia a abrir: o que foi rezado hoje (para não adiantar o de amanhã) ou o primeiro ainda não rezado.
  function diaDaNovena(id) {
    const m = marcasNovena(id), hoje = dataIso(new Date());
    return NOVE.filter((d) => m[d] === hoje).pop() || NOVE.find((d) => !m[d]) || 9;
  }
  const dataCurta = (iso) => { const [a, m, d] = String(iso).split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); };
  function situacaoNovena(n) {
    const r = rezadosNovena(n.id);
    return r === 9 ? 'Concluída' : r ? `Em andamento · ${r} de 9 dias` : n.quando;
  }
  function textoDiaNovena(n, d) {
    const dia = n.dias[d - 1];
    return ['# Início', 'Em nome do Pai e do Filho e do Espírito Santo. Amém.', '> Apresente a Deus, em silêncio, a intenção desta novena.',
      '# Palavra de Deus', `> Leia {${dia.ref}|${dia.destino}}.`, '# Meditação', dia.meditacao,
      n.rubrica ? `> ${n.rubrica}` : '',
      n.oracao ? `# Oração da novena\n\n${n.oracao.trim()}` : '',
      ...(n.oracoes || []).map((id) => (ORACAO_POR_ID[id] ? `# ${ORACAO_POR_ID[id].nome}\n\n${ORACAO_POR_ID[id].texto.trim()}` : '')),
    ].filter(Boolean).join('\n\n');
  }
  function atualizarEntradaNovenas() {
    const emCurso = NOVENAS.find((n) => { const r = rezadosNovena(n.id); return r > 0 && r < 9; });
    $('#nov-entrada').href = emCurso ? `#/novenas/${emCurso.id}` : '#/novenas';
    $('#nov-entrada-sub').textContent = emCurso ? `Continuar: ${emCurso.nome} · ${rezadosNovena(emCurso.id)} de 9 dias` : 'Nove dias de oração, com acompanhamento de cada dia';
  }
  function desenharNovena(n, d) {
    const m = marcasNovena(n.id), r = rezadosNovena(n.id), dia = n.dias[d - 1], hoje = dataIso(new Date());
    const proximo = NOVE.find((x) => !m[x]);
    const bolinhas = NOVE.map((x) => `<li><a href="#/novenas/${n.id}/${x}" class="${m[x] ? 'feito' : ''}"${x === d ? ' aria-current="true"' : ''} aria-label="Dia ${x}${m[x] ? ', rezado' : ''}">${m[x] ? '✓' : x}</a></li>`).join('');
    let rodape;
    if (m[d]) {
      rodape = `<p class="nov-feito"><b>✓ Dia ${d} rezado</b> em ${escHtml(dataCurta(m[d]))}.</p>`
        + (r === 9 ? '<p class="nov-fim"><b>Novena concluída.</b> Deus seja louvado pelos nove dias de oração! Continue confiando a ele a sua intenção.</p>'
          : m[d] === hoje ? `<p class="nov-aviso">Volte amanhã para rezar o dia ${proximo}.</p>` : '')
        + '<div class="nov-botoes">'
        + (r < 9 ? `<a class="btn-primario" href="#/novenas/${n.id}/${proximo}">Ir para o dia ${proximo}</a>` : '<button type="button" class="btn-primario" data-novena="recomecar">Rezar esta novena de novo</button>')
        + `<button type="button" class="btn-texto" data-novena="desmarcar">Desmarcar o dia ${d}</button></div>`;
    } else {
      rodape = `<div class="nov-botoes"><button type="button" class="btn-primario" data-novena="marcar">Marcar o dia ${d} como rezado</button>`
        + (r ? '<button type="button" class="btn-texto" data-novena="recomecar">Recomeçar a novena</button>' : '') + '</div>';
    }
    $('#ora-novenas').innerHTML = '<a class="ora-voltar" href="#/novenas">← Novenas</a>'
      + `<p class="sobrelinha">Novena</p><h1>${escHtml(n.nome)}</h1>`
      + `<p class="nov-desc">${escHtml(n.desc)} <span>${escHtml(n.quando)}.</span></p>`
      + `<nav aria-label="Dias da novena"><ol class="nov-dias">${bolinhas}</ol></nav>`
      + `<p class="nov-progresso" aria-live="polite">${r === 0 ? 'Nenhum dia rezado ainda' : r === 9 ? 'Os nove dias foram rezados' : `${r} de 9 dias rezados`}</p>`
      + `<section class="nov-dia" data-id="${n.id}" data-dia="${d}"><p class="sobrelinha">Dia ${d} de 9</p><h2 class="nov-tema">${escHtml(dia.tema)}</h2>`
      + `<div class="ora-texto">${htmlOracao(textoDiaNovena(n, d))}</div><div class="nov-rodape">${rodape}</div></section>`;
  }
  function mostrarNovenas(id, diaPedido) {
    const n = id ? NOVENA_POR_ID[id] : null;
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-novenas');
    if (n) {
      const d = Number(diaPedido) || diaDaNovena(n.id);
      desenharNovena(n, d);
      document.title = `${n.nome} — dia ${d}`;
    } else {
      const ordem = (x) => { const r = rezadosNovena(x.id); return r > 0 && r < 9 ? 0 : 1; };
      $('#ora-novenas').innerHTML = '<a class="ora-voltar" href="#/oracoes">← Todas as orações</a><h1>Novenas</h1>'
        + '<p class="nov-desc">Escolha uma novena e reze um dia por vez. O aplicativo guarda neste aparelho os dias já rezados e abre no dia em que você parou.</p>'
        + '<ul class="nov-lista">' + [...NOVENAS].sort((a, b) => ordem(a) - ordem(b)).map((x) => {
          const r = rezadosNovena(x.id);
          return `<li><a href="#/novenas/${x.id}"><span><b>${escHtml(x.nome)}</b><small class="${r ? 'ativa' : ''}">${escHtml(situacaoNovena(x))}</small></span>${SETA_ORACAO}</a></li>`;
        }).join('') + '</ul>';
      document.title = 'Novenas';
    }
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = n ? n.nome : 'Novenas'; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  $('#ora-novenas').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-novena]'), sec = $('#ora-novenas .nov-dia');
    if (!b || !sec) return;
    const n = NOVENA_POR_ID[sec.dataset.id], d = Number(sec.dataset.dia), acao = b.dataset.novena;
    if (acao === 'marcar') {
      novenas[n.id] = { ...marcasNovena(n.id), [d]: dataIso(new Date()) };
      if (navigator.vibrate) navigator.vibrate(rezadosNovena(n.id) === 9 ? [120, 80, 120, 80, 250] : 60);
      anunciar(rezadosNovena(n.id) === 9 ? 'Novena concluída' : `Dia ${d} marcado como rezado`);
    } else if (acao === 'desmarcar') {
      const m = { ...marcasNovena(n.id) };
      delete m[d];
      if (Object.keys(m).length) novenas[n.id] = m; else delete novenas[n.id];
    } else if (acao === 'recomecar') {
      if (!window.confirm(`Recomeçar a ${n.nome}? Os dias marcados serão apagados.`)) return;
      delete novenas[n.id];
      guardarLocal('novenas', novenas);
      if (location.hash === `#/novenas/${n.id}`) mostrarNovenas(n.id); else location.hash = `#/novenas/${n.id}`;
      return;
    } else return;
    guardarLocal('novenas', novenas);
    desenharNovena(n, d);
  });

  // ---------- Favoritos (capítulos) ----------
  // Os favoritos pertencem à conta: só existem para quem está autenticado.
  // (A cópia local serve apenas para exibir logo ao abrir, enquanto a sessão é confirmada.)
  let favoritos = ler('contaId', null) ? ler('favoritos', []).filter((f) => f && POR_ID[f.id]) : [];
  if (!ler('contaId', null)) guardarLocal('favoritos', []);
  function pedirLogin(texto) {
    telaConta();
    msgConta(texto);
    if (!dlgConta.open) dlgConta.showModal();
  }
  const ehFavorito = (id, cap) => favoritos.some((f) => f.id === id && f.cap === cap);
  function atualizarBotaoFavorito() {
    if (!atual) return;
    const sim = ehFavorito(atual.id, atual.cap);
    const b = $('#btn-favorito');
    b.setAttribute('aria-pressed', String(sim));
    b.setAttribute('aria-label', `Favoritar ${nomeCap(atual.id, atual.cap)}`);
    $('#rot-favorito').textContent = sim ? 'Favorito' : 'Favoritar';
  }
  function alternarFavorito(id, cap) {
    const sim = ehFavorito(id, cap);
    if (sim) favoritos = favoritos.filter((f) => !(f.id === id && f.cap === cap));
    else favoritos.push({ id, cap });
    favoritos.sort((a, b) => POR_ID[a.id].pos - POR_ID[b.id].pos || a.cap - b.cap);
    guardar('favoritos', favoritos);
    anunciar(`${nomeCap(id, cap)} ${sim ? 'removido dos' : 'adicionado aos'} favoritos`);
  }
  function listarFavoritos() {
    $('#fav-login').hidden = !!usuario;
    $('#fav-vazio').hidden = !usuario || favoritos.length > 0;
    $('#fav-qtd').textContent = favoritos.length;
    $('#btn-lateral').setAttribute('aria-label', `Favoritos (${favoritos.length})`);
    $('#fav-lista').innerHTML = favoritos.map((f) => {
      const n = nomeCap(f.id, f.cap);
      const cur = atual && atual.id === f.id && atual.cap === f.cap ? ' aria-current="page"' : '';
      return `<li><a href="#/${f.id}/${f.cap}"${cur}>${n}</a><button type="button" data-id="${f.id}" data-cap="${f.cap}" aria-label="Remover ${n} dos favoritos">✕</button></li>`;
    }).join('');
  }
  $('#fav-entrar').addEventListener('click', () => pedirLogin(''));
  $('#btn-favorito').addEventListener('click', () => {
    if (!usuario) { pedirLogin(sb ? 'Entre na sua conta para favoritar capítulos.' : ''); return; }
    if (atual) { alternarFavorito(atual.id, atual.cap); atualizarBotaoFavorito(); listarFavoritos(); }
   });
  $('#fav-lista').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b) return;
    alternarFavorito(b.dataset.id, Number(b.dataset.cap));
    atualizarBotaoFavorito();
    listarFavoritos();
    ($('#fav-lista a') || $('#btn-lateral')).focus();
  });
  function aplicarLateral(aberta) {
    $('#lateral').classList.toggle('fechada', !aberta);
    $('#lateral-conteudo').hidden = !aberta;
    $('#btn-lateral').setAttribute('aria-expanded', String(aberta));
  }
  let lateralAberta = ler('lateral', window.matchMedia('(min-width: 800px)').matches);
  aplicarLateral(lateralAberta);
  $('#btn-lateral').addEventListener('click', () => { lateralAberta = !lateralAberta; guardar('lateral', lateralAberta); aplicarLateral(lateralAberta); });

  // ---------- Notícias do Vaticano (banner da tela Início) ----------
  // dados/noticias.json é gerado por ferramentas/atualizar-noticias.mjs a partir do RSS em português do Vatican News.
  let noticiasPedidas = false;
  const SITE_NOTICIAS = /^https:\/\/www\.vaticannews\.va\//;
  async function carregarNoticias() {
    if (noticiasPedidas) return;
    noticiasPedidas = true;
    let itens = [];
    try {
      const r = await fetch('dados/noticias.json', { cache: 'no-cache' });
      const d = r.ok ? await r.json() : null;
      // Notícia velha é pior que nenhuma: se a atualização automática parar por mais de uma semana, o banner some.
      if (d && Array.isArray(d.itens) && Date.now() - new Date(d.atualizado).getTime() < 7 * 864e5) itens = d.itens.filter((n) => n && n.titulo && SITE_NOTICIAS.test(n.link || ''));
    } catch { /* sem internet ou aberto direto do disco: fica sem o banner */ }
    if (!itens.length) { noticiasPedidas = false; return; }
    $('#not-faixa').innerHTML = itens.map((n, i) => {
      const dia = new Date(n.data).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
      const img = SITE_NOTICIAS.test(n.imagem || '') ? `<img src="${escHtml(n.imagem)}" alt="" ${i ? 'loading="lazy" ' : ''}decoding="async" referrerpolicy="no-referrer">` : '';
      return `<li><a href="${escHtml(n.link)}" target="_blank" rel="noopener">${img}<span class="not-texto"><span class="not-data">${escHtml(dia)}</span>`
        + `<strong>${escHtml(n.titulo)}</strong>${n.resumo ? `<span class="not-resumo">${escHtml(n.resumo)}</span>` : ''}<span class="so-leitor"> (abre em nova aba)</span></span></a></li>`;
    }).join('');
    $('#not-pontos').innerHTML = itens.map(() => '<i></i>').join('');
    $('#noticias').hidden = false;
    marcarNoticia();
  }
  // A notícia de destino fica guardada em alvoNoticia. Antes, cada clique calculava a posição pela rolagem
  // do momento; um clique dado enquanto a troca anterior ainda deslizava caía na mesma notícia e parecia não fazer nada.
  let alvoNoticia = 0;
  const totalNoticias = () => $('#not-faixa').children.length;
  const indiceNoticia = () => { const f = $('#not-faixa'); return f.clientWidth ? Math.round(f.scrollLeft / f.clientWidth) : 0; };
  function marcarNoticia() {
    const total = totalNoticias();
    alvoNoticia = Math.max(0, Math.min(alvoNoticia, total - 1));
    [...$('#not-pontos').children].forEach((p, k) => p.classList.toggle('atual', k === alvoNoticia));
    $('#not-ant').disabled = alvoNoticia <= 0;
    $('#not-prox').disabled = alvoNoticia >= total - 1;
  }
  function irNoticia(delta) {
    const f = $('#not-faixa');
    const novo = Math.max(0, Math.min(alvoNoticia + delta, totalNoticias() - 1));
    if (novo === alvoNoticia && indiceNoticia() === novo) return;
    alvoNoticia = novo;
    marcarNoticia();
    const item = f.children[novo];
    f.scrollTo({ left: item.offsetLeft - f.children[0].offsetLeft, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  let timerNoticia = null;
  // Quando a rolagem para (deslize com o dedo ou fim da animação), o destino passa a ser a notícia que ficou na tela.
  $('#not-faixa').addEventListener('scroll', () => { clearTimeout(timerNoticia); timerNoticia = setTimeout(() => { alvoNoticia = indiceNoticia(); marcarNoticia(); }, 150); }, { passive: true });
  $('#not-ant').addEventListener('click', () => irNoticia(-1));
  $('#not-prox').addEventListener('click', () => irNoticia(1));
  $('#not-faixa').addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); irNoticia(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); irNoticia(1); }
  });

  function mostrarInicio() {
    pararAudio();
    limparSelecao();
    alternarTela('inicio');
    atualizarCartao();
    carregarNoticias();
    const agora = new Date();
    const h = agora.getHours();
    $('#saudacao').textContent = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    $('#inicio-data').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    obterLiturgia(dataIso(agora)).then((d) => { if (d.liturgia) $('#cartao-liturgia-sub').textContent = d.liturgia; }).catch(() => {});
    document.title = 'Início';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Início'; $('#inicio').focus({ preventScroll: true }); }
    primeira = false;
  }
  function atualizarCartao() {
    const pos = ler('posicao', null);
    const temPos = pos && POR_ID[pos.id];
    $('#cartao-biblia').href = temPos ? `#/${pos.id}/${pos.cap}` : '#/biblia';
    $('#cartao-biblia-sub').textContent = temPos ? `Continuar leitura em ${nomeCap(pos.id, pos.cap)}` : 'Os 73 livros da Bíblia católica';
  }

  async function mostrar() {
    if (location.hash !== '#/terco') soltarTela();
    if (location.hash === '#/liturgia') { mostrarLiturgia(); return; }
    if (location.hash === '#/terco') { mostrarTerco(); return; }
    const nov = /^#\/novenas(?:\/([a-z0-9-]+)(?:\/([1-9]))?)?$/.exec(location.hash);
    if (nov) { mostrarNovenas(nov[1], nov[2]); return; }
    const ora = /^#\/oracoes(?:\/([a-z0-9-]+))?$/.exec(location.hash);
    if (ora) { mostrarOracoes(ora[1]); return; }
    const ped = /^#\/pedidos(?:\/(comunidade))?$/.exec(location.hash);
    if (ped) { mostrarPedidos(ped[1]); return; }
    if (!lerHash() && location.hash !== '#/biblia') { mostrarInicio(); return; }
    alternarTela('biblia');
    const alvo = lerHash() || ler('posicao', null) || { id: 'GEN', cap: 1 };
    if (!POR_ID[alvo.id]) { alvo.id = 'GEN'; alvo.cap = 1; }
    const manterAudio = continuarAudio;
    continuarAudio = false;
    if (!manterAudio) pararAudio();
    limparSelecao();

    const livro = POR_ID[alvo.id];
    let dados;
    try {
      dados = await carregarLivro(alvo.id);
    } catch {
      elCap.innerHTML = '<p class="aviso" role="alert">Não foi possível carregar este livro. Verifique se a pasta “dados” está junto do aplicativo.</p>';
      return;
    }
    const c = dados.capitulos[alvo.cap - 1];
    atual = { id: alvo.id, cap: alvo.cap };
    guardar('posicao', atual);

    const titulo = alvo.id === 'PSA' ? `Salmo ${alvo.cap}` : nomeCap(alvo.id, alvo.cap);
    let html = `<h1>${titulo}</h1>`;
    if (alvo.cap === 1 && dados.intro) html += `<details class="intro"><summary>Introdução ao livro</summary>${dados.intro}</details>`;
    html += c.html;
    if (c.notas.length) {
      html += '<section class="notas" aria-labelledby="notas-titulo"><h2 id="notas-titulo">Notas</h2><ol>';
      c.notas.forEach((n, i) => {
        html += `<li id="nota${i + 1}" tabindex="-1"><a href="#ref${i + 1}" data-ref="${i + 1}" aria-label="Voltar ao texto, versículo ${n.v ?? ''}">${n.v ? 'v. ' + n.v : '↑'}</a>${n.h}</li>`;
      });
      html += '</ol></section>';
    }
    elCap.innerHTML = html;
    (destaques[`${atual.id}.${atual.cap}`] || []).forEach((n) => spans(n).forEach((s) => s.classList.add('destacado')));

    document.title = `${nomeCap(alvo.id, alvo.cap)} — Bíblia Sagrada`;
    $('#ref-longa').textContent = nomeCap(alvo.id, alvo.cap);
    $('#ref-curta').textContent = `${livro.abrev} ${alvo.cap}`; // no celular, a abreviatura deixa espaço para o nome da conta
    $('#btn-livros').setAttribute('aria-label', `${nomeCap(alvo.id, alvo.cap)}. Escolher livro e capítulo`);
    atualizarBotaoFavorito();
    listarFavoritos();
    const ant = vizinho(-1), prox = vizinho(1);
    $('#btn-anterior').disabled = !ant;
    $('#btn-proximo').disabled = !prox;
    $('#rot-anterior').textContent = ant ? nomeCap(ant.id, ant.cap) : 'Início';
    $('#rot-proximo').textContent = prox ? nomeCap(prox.id, prox.cap) : 'Fim';

    const elV = alvo.v ? document.getElementById('v' + alvo.v) : null;
    if (elV) {
      elV.scrollIntoView({ block: 'center' });
      alternarSelecao(alvo.v);
    } else {
      window.scrollTo(0, 0);
    }
    if (!primeira) {
      $('#anuncio').textContent = `${livro.nome}, capítulo ${alvo.cap}`;
      if (!manterAudio) $('#texto').focus({ preventScroll: true });
    }
    primeira = false;
    if (manterAudio) ouvir(1);
  }

  window.addEventListener('hashchange', mostrar);
  $('#btn-anterior').addEventListener('click', () => { const a = vizinho(-1); if (a) irPara(a.id, a.cap); });
  $('#btn-proximo').addEventListener('click', () => { const p = vizinho(1); if (p) irPara(p.id, p.cap); });
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (document.querySelector('dialog[open]') || $('#biblia').hidden) return;
    if (e.target.closest('input, select, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowLeft') $('#btn-anterior').click();
    else if (e.key === 'ArrowRight') $('#btn-proximo').click();
    else if (e.key === 'Escape') limparSelecao();
  });

  // ---------- Diálogos ----------
  const dlgLivros = $('#dlg-livros');
  const dlgAjustes = $('#dlg-ajustes');
  document.querySelectorAll('dialog').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-fechar]')) d.close(); });
  });
  $('#btn-ajustes').addEventListener('click', () => { preencherForm(); dlgAjustes.showModal(); });

  const elLista = $('#lista-livros');
  const filtro = $('#filtro-livros');

  function montarLista() {
    let html = '';
    for (const t of INDICE) {
      html += `<section><h3>${t.testamento}</h3>`;
      for (const g of t.grupos) {
        html += `<div class="grupo"><h4>${g.nome}</h4><ul>`;
        for (const l of g.livros) html += `<li data-busca="${semAcento(l.nome + ' ' + l.abrev)}"><button type="button" data-livro="${l.id}">${l.nome}</button></li>`;
        html += '</ul></div>';
      }
      html += '</section>';
    }
    elLista.innerHTML = html;
  }
  function filtrar() {
    const q = semAcento(filtro.value.trim());
    elLista.querySelectorAll('li').forEach((li) => { li.hidden = !!q && !li.dataset.busca.includes(q); });
    elLista.querySelectorAll('.grupo, section').forEach((g) => { g.hidden = !g.querySelector('li:not([hidden])'); });
  }
  function painelLivros() {
    $('#painel-livros').hidden = false;
    $('#painel-capitulos').hidden = true;
    $('#livros-voltar').hidden = true;
    $('#dlg-livros-titulo').textContent = 'Livros';
    elLista.querySelectorAll('button').forEach((b) => {
      if (atual && b.dataset.livro === atual.id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function painelCapitulos(id) {
    const l = POR_ID[id];
    if (l.caps === 1) { dlgLivros.close(); irPara(id, 1); return; }
    $('#painel-livros').hidden = true;
    $('#painel-capitulos').hidden = false;
    $('#livros-voltar').hidden = false;
    $('#dlg-livros-titulo').textContent = `${l.nome} — capítulo`;
    let html = '';
    for (let c = 1; c <= l.caps; c++) {
      const cur = atual && atual.id === id && atual.cap === c ? ' aria-current="true"' : '';
      html += `<button type="button" data-livro="${id}" data-cap="${c}" aria-label="Capítulo ${c}"${cur}>${c}</button>`;
    }
    const grade = $('#grade-capitulos');
    grade.innerHTML = html;
    (grade.querySelector('[aria-current]') || grade.firstElementChild).focus();
  }
  $('#btn-livros').addEventListener('click', () => {
    filtro.value = '';
    filtrar();
    painelLivros();
    dlgLivros.showModal();
    const cur = elLista.querySelector('[aria-current]');
    if (cur) cur.scrollIntoView({ block: 'center' });
  });
  filtro.addEventListener('input', filtrar);
  filtro.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const b = elLista.querySelector('li:not([hidden]) button');
    if (b) painelCapitulos(b.dataset.livro);
  });
  elLista.addEventListener('click', (e) => { const b = e.target.closest('button[data-livro]'); if (b) painelCapitulos(b.dataset.livro); });
  $('#grade-capitulos').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cap]');
    if (!b) return;
    dlgLivros.close();
    irPara(b.dataset.livro, Number(b.dataset.cap));
  });
  $('#livros-voltar').addEventListener('click', () => { painelLivros(); filtro.focus(); });

  // ---------- Versículos: seleção, destaque, cópia ----------
  const spans = (n) => elCap.querySelectorAll(`.v[data-v="${n}"]`);
  function textoVersiculo(n) {
    return [...spans(n)].map((s) => {
      const c = s.cloneNode(true);
      c.querySelectorAll('.vn, .fn').forEach((x) => x.remove());
      return c.textContent.trim();
    }).filter(Boolean).join(' ').replace(/\s+/g, ' ');
  }
  function referencia(nums) {
    const l = POR_ID[atual.id];
    const partes = [];
    let ini = null, fim = null;
    for (const n of nums) {
      if (ini === null) { ini = fim = n; } else if (n === fim + 1) { fim = n; } else { partes.push(ini === fim ? `${ini}` : `${ini}-${fim}`); ini = fim = n; }
    }
    if (ini !== null) partes.push(ini === fim ? `${ini}` : `${ini}-${fim}`);
    return `${l.abrev} ${atual.cap},${partes.join('.')}`;
  }
  const selecionados = () => [...selecao].sort((a, b) => a - b);
  function atualizarBarra() {
    const barra = $('#acoes-versiculo');
    const nums = selecionados();
    barra.hidden = nums.length === 0;
    if (!nums.length) return;
    $('#acoes-ref').textContent = referencia(nums);
    const todos = nums.every((n) => spans(n)[0]?.classList.contains('destacado'));
    $('#acao-destacar').textContent = todos ? 'Remover destaque' : 'Destacar';
    $('#acao-compartilhar').hidden = !navigator.share;
  }
  function alternarSelecao(n) {
    const ativo = !selecao.has(n);
    if (ativo) selecao.add(n); else selecao.delete(n);
    spans(n).forEach((s) => s.classList.toggle('selecionado', ativo));
    atualizarBarra();
  }
  function limparSelecao() {
    selecao.clear();
    elCap.querySelectorAll('.selecionado').forEach((s) => s.classList.remove('selecionado'));
    atualizarBarra();
  }
  const textoSelecao = () => {
    const nums = selecionados();
    return `${nums.map(textoVersiculo).join(' ')} (${referencia(nums)})`;
  };
  const anunciar = (t) => { const a = $('#anuncio'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); };

  elCap.addEventListener('click', (e) => {
    const nota = e.target.closest('a.fn');
    if (nota) {
      e.preventDefault();
      const li = document.getElementById(nota.getAttribute('href').slice(1));
      if (li) { li.scrollIntoView({ block: 'center' }); li.focus({ preventScroll: true }); }
      return;
    }
    const volta = e.target.closest('a[data-ref]');
    if (volta) {
      e.preventDefault();
      const r = document.getElementById('ref' + volta.dataset.ref);
      if (r) { r.scrollIntoView({ block: 'center' }); r.focus({ preventScroll: true }); }
      return;
    }
    if (String(window.getSelection()).length) return; // não atrapalha a seleção de texto do navegador
    const v = e.target.closest('.v');
    if (v) alternarSelecao(Number(v.dataset.v));
  });
  $('#acao-fechar').addEventListener('click', limparSelecao);
  $('#acao-destacar').addEventListener('click', () => {
    const nums = selecionados();
    const chave = `${atual.id}.${atual.cap}`;
    const remover = nums.every((n) => spans(n)[0]?.classList.contains('destacado'));
    const conj = new Set(destaques[chave] || []);
    nums.forEach((n) => {
      if (remover) conj.delete(n); else conj.add(n);
      spans(n).forEach((s) => s.classList.toggle('destacado', !remover));
    });
    if (conj.size) destaques[chave] = [...conj]; else delete destaques[chave];
    guardar('destaques', destaques);
    anunciar(remover ? 'Destaque removido' : 'Versículos destacados');
    limparSelecao();
  });
  $('#acao-copiar').addEventListener('click', async () => {
    const t = textoSelecao();
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      const a = document.createElement('textarea');
      a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
    }
    anunciar('Texto copiado');
    $('#acao-copiar').textContent = 'Copiado ✓';
    setTimeout(() => { $('#acao-copiar').textContent = 'Copiar'; limparSelecao(); }, 900);
  });
  $('#acao-compartilhar').addEventListener('click', () => { navigator.share({ text: textoSelecao() }).catch(() => {}); });
  $('#acao-ouvir').addEventListener('click', () => { const n = selecionados()[0]; limparSelecao(); ouvir(n); });

  // ---------- Leitura em voz alta ----------
  const sintese = window.speechSynthesis;
  const fala = { ativa: false, pausada: false, fila: [], i: 0, ficha: 0 };
  const btnOuvir = $('#btn-ouvir');

  function carregarVozes() {
    if (!sintese) return;
    const todas = sintese.getVoices();
    const pt = todas.filter((v) => /^pt/i.test(v.lang));
    const lista = (pt.length ? pt : todas).slice().sort((a, b) => (/pt.BR/i.test(b.lang) - /pt.BR/i.test(a.lang)) || a.name.localeCompare(b.name));
    $('#voz').innerHTML = '<option value="">Padrão do aparelho</option>' + lista.map((v) => `<option value="${v.name.replace(/"/g, '&quot;')}">${v.name} (${v.lang})</option>`).join('');
    $('#voz').value = ajustes.voz;
  }
  function marcarLendo(n) {
    elCap.querySelectorAll('.lendo').forEach((s) => s.classList.remove('lendo'));
    if (n == null) return;
    const ss = spans(n);
    ss.forEach((s) => s.classList.add('lendo'));
    ss[0]?.scrollIntoView({ block: 'center' });
  }
  function falarProximo() {
    if (!fala.ativa) return;
    if (fala.i >= fala.fila.length) {
      const prox = vizinho(1);
      if (prox) { continuarAudio = true; fala.ficha++; irPara(prox.id, prox.cap); } else pararAudio();
      return;
    }
    const n = fala.fila[fala.i];
    const texto = textoVersiculo(n);
    if (!texto) { fala.i++; falarProximo(); return; }
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    const voz = sintese.getVoices().find((v) => v.name === ajustes.voz) || sintese.getVoices().find((v) => /^pt.BR/i.test(v.lang)) || sintese.getVoices().find((v) => /^pt/i.test(v.lang));
    if (voz) { u.voice = voz; u.lang = voz.lang; }
    u.rate = Number(ajustes.velocidade) || 1;
    const ficha = fala.ficha;
    u.onend = () => { if (ficha === fala.ficha && fala.ativa) { fala.i++; falarProximo(); } };
    u.onerror = (e) => { if (ficha === fala.ficha && e.error !== 'interrupted' && e.error !== 'canceled') pararAudio(); };
    fala.atual = u; // evita coleta de lixo antes do fim da fala
    marcarLendo(n);
    $('#audio-estado').textContent = `Lendo ${referencia([n])}`;
    sintese.speak(u);
  }
  function ouvir(desde = 1) {
    if (!sintese) { anunciar('Este navegador não oferece leitura em voz alta.'); return; }
    fala.ficha++;
    sintese.cancel();
    const nums = [...new Set([...elCap.querySelectorAll('.v[data-v]')].map((s) => Number(s.dataset.v)))];
    fala.fila = nums.filter((n) => n >= desde);
    fala.i = 0; fala.ativa = true; fala.pausada = false;
    btnOuvir.setAttribute('aria-pressed', 'true');
    $('#barra-audio').hidden = false;
    $('#audio-pausa').textContent = 'Pausar';
    falarProximo();
  }
  function pararAudio() {
    if (!fala.ativa) return;
    fala.ficha++;
    fala.ativa = false; fala.pausada = false;
    sintese.cancel();
    marcarLendo(null);
    btnOuvir.setAttribute('aria-pressed', 'false');
    $('#barra-audio').hidden = true;
    $('#audio-estado').textContent = '';
  }
  btnOuvir.addEventListener('click', () => { if (fala.ativa) pararAudio(); else ouvir(1); });
  $('#audio-parar').addEventListener('click', pararAudio);
  $('#audio-pausa').addEventListener('click', () => {
    if (!fala.ativa) return;
    fala.pausada = !fala.pausada;
    if (fala.pausada) {
      // Recomeça o versículo ao retomar: pause()/resume() falha em alguns navegadores.
      fala.ficha++;
      sintese.cancel();
      $('#audio-estado').textContent = 'Pausado';
    } else {
      falarProximo();
    }
    $('#audio-pausa').textContent = fala.pausada ? 'Continuar' : 'Pausar';
  });
  window.addEventListener('pagehide', () => sintese && sintese.cancel());

  // ---------- Pedidos de oração ----------
  // Os pedidos ficam no Supabase. A função pedidos_comunidade() entrega a quem está logado os pedidos de todos,
  // sem dizer quem enviou: só texto, data, quantas pessoas rezaram, se eu rezei e se o pedido é meu.
  let pedidosDe = null;     // id do usuário para quem a lista foi carregada
  let pedidos = [];
  let abaPedidos = 'pedir'; // 'pedir' | 'comunidade'
  const MAOS = '<span class="maos" aria-hidden="true">🙏</span>';
  const dataPedido = (iso) => escHtml(new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }));
  const textoRezaram = (n) => (n === 1 ? '1 pessoa rezou' : `${n} pessoas rezaram`);
  function desenharPedidos() {
    const meus = pedidos.filter((p) => p.meu);
    $('#ped-meus').hidden = !meus.length;
    $('#ped-lista').innerHTML = meus.map((p) => `<li><p class="ped-data">${dataPedido(p.criado_em)}</p><p class="ped-texto">${escHtml(p.texto)}</p>`
      + `<p class="ped-rezaram">${MAOS} ${p.rezaram ? textoRezaram(p.rezaram) + ' por esta intenção' : 'Sua intenção está confiada à oração da comunidade'}</p>`
      + `<button type="button" class="btn-texto" data-id="${escHtml(p.id)}">Remover</button></li>`).join('');
    $('#ped-com-lista').innerHTML = pedidos.map((p) => `<li><p class="ped-data">${dataPedido(p.criado_em)}</p><p class="ped-texto">${escHtml(p.texto)}</p>`
      + `<div class="ped-rezar"><button type="button" class="btn-rezar" data-id="${escHtml(p.id)}" aria-pressed="${p.eu_rezei ? 'true' : 'false'}" aria-label="${p.eu_rezei ? 'Rezei por esta intenção. Desmarcar' : 'Marcar que rezei por esta intenção'}">${MAOS} ${p.eu_rezei ? 'Rezei' : 'Rezar'}</button>`
      + `<span class="ped-contagem">${p.rezaram ? textoRezaram(p.rezaram) : 'Seja a primeira pessoa a rezar'}</span></div></li>`).join('');
  }
  function telaPedidos() {
    if (!usuario) { $('#ped-recebido').hidden = true; pedidos = []; pedidosDe = null; desenharPedidos(); } // ao sair, nada fica na tela
    $('#ped-indisponivel').hidden = !!sb;
    $('#ped-login').hidden = !sb || !!usuario;
    $('#ped-abas').hidden = !usuario;
    $('#ped-painel-pedir').hidden = !usuario || abaPedidos !== 'pedir';
    $('#ped-painel-comunidade').hidden = !usuario || abaPedidos !== 'comunidade';
    $('#ped-aba-pedir').setAttribute('aria-selected', String(abaPedidos === 'pedir'));
    $('#ped-aba-comunidade').setAttribute('aria-selected', String(abaPedidos === 'comunidade'));
    $('#ped-form').hidden = !$('#ped-recebido').hidden;
    if (usuario && !$('#pedidos').hidden && pedidosDe !== usuario.id) carregarPedidos();
  }
  async function carregarPedidos() {
    const id = usuario.id;
    pedidosDe = id;
    if (!pedidos.length) $('#ped-com-info').textContent = 'Carregando os pedidos…';
    let resp;
    try { resp = await sb.rpc('pedidos_comunidade'); } catch (ex) { resp = { error: ex }; }
    if (!usuario || usuario.id !== id) return;
    if (resp.error) {
      pedidos = []; desenharPedidos();
      $('#ped-com-info').textContent = 'Não foi possível carregar os pedidos agora.';
      return;
    }
    pedidos = (resp.data || []).map((p) => ({ ...p, rezaram: Number(p.rezaram) || 0 }));
    desenharPedidos();
    $('#ped-com-info').textContent = pedidos.length ? 'Reze por uma intenção e toque nas mãos para avisar que rezou.' : 'Ainda não há pedidos. O primeiro pode ser o seu.';
  }
  function mostrarPedidos(aba) {
    pararAudio();
    limparSelecao();
    const jaAqui = !$('#pedidos').hidden;
    alternarTela('pedidos');
    abaPedidos = aba === 'comunidade' ? 'comunidade' : 'pedir';
    if (!jaAqui) { $('#ped-recebido').hidden = true; $('#ped-erro').textContent = ''; pedidosDe = null; } // ao entrar, busca de novo
    telaPedidos();
    document.title = 'Pedidos de oração';
    if (!jaAqui) window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = abaPedidos === 'comunidade' ? 'Pedidos da comunidade' : 'Pedidos de oração'; if (!jaAqui) $('#pedidos').focus({ preventScroll: true }); }
    primeira = false;
  }
  const erroPedido = (e) => (/does not exist|schema cache|permission denied|not find/i.test((e && e.message) || '')
    ? 'O envio de pedidos ainda não foi ativado neste aplicativo. Tente novamente mais tarde.' : traduzirErro(e));
  $('#ped-aba-pedir').addEventListener('click', () => { location.hash = '#/pedidos'; });
  $('#ped-aba-comunidade').addEventListener('click', () => { location.hash = '#/pedidos/comunidade'; });
  $('#ped-abas').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const outra = abaPedidos === 'pedir' ? $('#ped-aba-comunidade') : $('#ped-aba-pedir');
    outra.click(); outra.focus();
  });
  $('#ped-entrar').addEventListener('click', () => pedirLogin(''));
  $('#ped-texto').addEventListener('input', (e) => { $('#ped-conta').textContent = `${e.target.value.length} / 1000`; });
  $('#ped-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb || !usuario) return;
    const texto = $('#ped-texto').value.trim();
    if (texto.length < 3) { $('#ped-erro').textContent = 'Escreva o seu pedido antes de enviar.'; return; }
    const botao = $('#ped-enviar');
    botao.disabled = true;
    botao.textContent = 'Enviando…';
    $('#ped-erro').textContent = '';
    let erro = null;
    try { erro = (await sb.from('pedidos_oracao').insert({ user_id: usuario.id, texto })).error; } catch (ex) { erro = ex; }
    botao.disabled = false;
    botao.textContent = 'Enviar pedido';
    if (erro) { $('#ped-erro').textContent = erroPedido(erro); return; }
    $('#ped-texto').value = '';
    $('#ped-conta').textContent = '0 / 1000';
    $('#ped-form').hidden = true;
    $('#ped-recebido').hidden = false;
    $('#ped-recebido').focus({ preventScroll: true });
    $('#ped-recebido').scrollIntoView({ block: 'start' });
    $('#anuncio').textContent = 'Sua intenção foi acolhida. Alguém da nossa comunidade estará rezando por ela.';
    if (usuario) carregarPedidos();
  });
  $('#ped-outro').addEventListener('click', () => { $('#ped-recebido').hidden = true; telaPedidos(); $('#ped-texto').focus(); });
  $('#ped-com-atualizar').addEventListener('click', () => { if (sb && usuario) carregarPedidos(); });
  $('#ped-lista').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || !sb || !usuario || !window.confirm('Remover este pedido de oração?')) return;
    b.disabled = true;
    const { error } = await sb.from('pedidos_oracao').delete().eq('id', b.dataset.id);
    if (error) { b.disabled = false; window.alert('Não foi possível remover o pedido agora.'); return; }
    if (usuario) carregarPedidos();
  });
  // "Rezei": funciona como um curtir; cada pessoa conta uma vez por pedido e pode desmarcar.
  $('#ped-com-lista').addEventListener('click', async (e) => {
    const b = e.target.closest('button[data-id]');
    const p = b && pedidos.find((x) => x.id === b.dataset.id);
    if (!p || !sb || !usuario || b.disabled) return;
    b.disabled = true;
    const rezei = !p.eu_rezei;
    let erro = null;
    try {
      erro = (rezei ? await sb.from('oracoes_pedidos').insert({ pedido_id: p.id, user_id: usuario.id })
        : await sb.from('oracoes_pedidos').delete().eq('pedido_id', p.id).eq('user_id', usuario.id)).error;
    } catch (ex) { erro = ex; }
    if (erro && !(rezei && /duplicate/i.test(erro.message || ''))) { // "duplicate": já estava marcado em outro aparelho
      b.disabled = false;
      $('#ped-com-info').textContent = 'Não foi possível registrar a sua oração agora. Tente de novo.';
      return;
    }
    if (!erro) p.rezaram = Math.max(0, p.rezaram + (rezei ? 1 : -1));
    p.eu_rezei = rezei;
    desenharPedidos();
    const novo = [...document.querySelectorAll('#ped-com-lista button[data-id]')].find((x) => x.dataset.id === p.id);
    if (novo) novo.focus({ preventScroll: true });
    $('#anuncio').textContent = rezei ? `Oração registrada. ${textoRezaram(p.rezaram)} por esta intenção.` : 'Oração desmarcada.';
  });

  // ---------- Conta (Supabase): login opcional e sincronização ----------
  const CFG = window.BIBLIA_CONFIG || {};
  const dlgConta = $('#dlg-conta');
  const SINCRONIZADOS = ['favoritos', 'destaques', 'posicao'];
  let sb = null;
  let usuario = null;
  let timerEnvio = null;
  let novaSenha = false;

  const msgConta = (t) => { $('#conta-msg').textContent = t; };
  function telaConta() {
    $('#conta-indisponivel').hidden = !!sb;
    $('#form-nova-senha').hidden = !(sb && usuario && novaSenha);
    $('#conta-logado').hidden = !(sb && usuario && !novaSenha);
    $('#form-entrar').hidden = !(sb && !usuario);
    $('#conta-email').textContent = usuario ? usuario.email : '';
    $('#rot-conta').textContent = usuario ? String(usuario.email || 'Conta').split('@')[0] : 'Entrar';
    $('#btn-conta').classList.toggle('logado', !!usuario);
    $('#btn-conta').setAttribute('aria-label', usuario ? `Conta: ${usuario.email}` : 'Entrar na conta');
    listarFavoritos();
    telaPedidos();
  }
  const traduzirErro = (e) => {
    const m = (e && e.message) || '';
    if (/invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/email not confirmed/i.test(m)) return 'Confirme seu e-mail pelo link que enviamos antes de entrar.';
    if (/already registered/i.test(m)) return 'Já existe uma conta com este e-mail. Use “Entrar”.';
    if (/password should be/i.test(m)) return 'A senha é fraca demais. Use pelo menos 6 caracteres.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    if (/failed to fetch|network/i.test(m)) return 'Sem conexão com o servidor. Verifique a internet.';
    return 'Não foi possível concluir. ' + m;
  };

  // Dados do usuário <-> conta
  const docLocal = () => ({ favoritos, destaques, posicao: ler('posicao', null) });
  function aplicarDados(d) {
    favoritos = (Array.isArray(d.favoritos) ? d.favoritos : []).filter((f) => f && POR_ID[f.id]);
    destaques = d.destaques && typeof d.destaques === 'object' ? d.destaques : {};
    guardarLocal('favoritos', favoritos);
    guardarLocal('destaques', destaques);
    listarFavoritos();
    atualizarBotaoFavorito();
    elCap.querySelectorAll('.destacado').forEach((s) => s.classList.remove('destacado'));
    if (atual) (destaques[`${atual.id}.${atual.cap}`] || []).forEach((n) => spans(n).forEach((s) => s.classList.add('destacado')));
    if ($('#biblia').hidden && d.posicao && POR_ID[d.posicao.id]) { guardarLocal('posicao', d.posicao); atualizarCartao(); }
  }
  function mesclar(remoto) {
    const favs = [];
    (remoto.favoritos || []).forEach((f) => { if (f && POR_ID[f.id] && !favs.some((x) => x.id === f.id && x.cap === f.cap)) favs.push(f); });
    favs.sort((a, b) => POR_ID[a.id].pos - POR_ID[b.id].pos || a.cap - b.cap);
    const dest = { ...(remoto.destaques || {}) };
    for (const [k, v] of Object.entries(destaques)) dest[k] = [...new Set([...(dest[k] || []), ...v])];
    return { favoritos: favs, destaques: dest, posicao: ler('posicao', null) || remoto.posicao || null };
  }
  async function enviar() {
    if (!sb || !usuario) return;
    const { error } = await sb.from('dados_usuario').upsert({ user_id: usuario.id, dados: docLocal(), atualizado_em: new Date().toISOString() });
    if (error) { msgConta('Não foi possível sincronizar agora. Tentaremos de novo na próxima alteração.'); return; }
    guardarLocal('pendente', false);
    msgConta('Dados sincronizados.');
  }
  async function receber() {
    const { data, error } = await sb.from('dados_usuario').select('dados').eq('user_id', usuario.id).maybeSingle();
    if (error) { msgConta('Não foi possível buscar os dados da conta.'); return; }
    const remoto = data && data.dados;
    const primeiraVezAqui = ler('contaId', null) !== usuario.id;
    guardarLocal('contaId', usuario.id);
    if (!remoto) { await enviar(); return; }
    if (primeiraVezAqui) { aplicarDados(mesclar(remoto)); await enviar(); }   // junta o que já havia neste aparelho
    else if (ler('pendente', false)) await enviar();                          // alterações locais ainda não enviadas
    else { aplicarDados(remoto); msgConta('Dados sincronizados.'); }
  }
  function aoEntrar(u) {
    usuario = u;
    telaConta();
    receber();
  }
  function aoSair() {
    usuario = null;
    clearTimeout(timerEnvio);
    guardarLocal('contaId', null);
    guardarLocal('pendente', false);
    aplicarDados({ favoritos: [], destaques: {} });
    novaSenha = false;
    telaConta();
  }

  if (CFG.supabaseUrl && CFG.supabaseChave && window.supabase) {
    try { sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseChave); } catch { sb = null; }
  }
  if (sb) {
    aoGuardar = (chave) => {
      if (!usuario || !SINCRONIZADOS.includes(chave)) return;
      guardarLocal('pendente', true);
      clearTimeout(timerEnvio);
      timerEnvio = setTimeout(enviar, 1500);
    };
    sb.auth.onAuthStateChange((evento, sessao) => {
      // Fora do callback: a biblioteca não permite chamar o Supabase dentro dele.
      setTimeout(() => {
        const u = sessao && sessao.user;
        if (evento === 'PASSWORD_RECOVERY') { novaSenha = true; msgConta(''); }
        if (u && (!usuario || usuario.id !== u.id)) aoEntrar(u);
        else if (!u && (usuario || ler('contaId', null))) aoSair();
        if (evento === 'PASSWORD_RECOVERY') { telaConta(); if (!dlgConta.open) dlgConta.showModal(); }
      }, 0);
    });
  }
  if (!sb) favoritos = []; // sem login configurado não há favoritos
  telaConta();

  $('#btn-conta').addEventListener('click', () => { msgConta(''); telaConta(); dlgConta.showModal(); });
  const credenciais = () => ({ email: $('#conta-campo-email').value.trim(), password: $('#conta-campo-senha').value });
  const destino = () => location.origin + location.pathname;
  async function comEspera(botao, acao) {
    botao.disabled = true; msgConta('Aguarde…');
    try { await acao(); } catch (e) { msgConta(traduzirErro(e)); } finally { botao.disabled = false; }
  }
  $('#form-entrar').addEventListener('submit', (e) => {
    e.preventDefault();
    comEspera($('#conta-entrar'), async () => {
      const { error } = await sb.auth.signInWithPassword(credenciais());
      if (error) throw error;
      $('#conta-campo-senha').value = '';
      msgConta('Você entrou. Sincronizando seus dados…');
    });
  });
  $('#conta-criar').addEventListener('click', () => {
    if (!$('#form-entrar').reportValidity()) return;
    comEspera($('#conta-criar'), async () => {
      const { data, error } = await sb.auth.signUp({ ...credenciais(), options: { emailRedirectTo: destino() } });
      if (error) throw error;
      $('#conta-campo-senha').value = '';
      msgConta(data.session ? 'Conta criada. Você já está conectado.' : 'Conta criada. Enviamos um e-mail de confirmação: abra o link para concluir.');
    });
  });
  $('#conta-esqueci').addEventListener('click', () => {
    const campo = $('#conta-campo-email');
    if (!campo.value.trim() || !campo.checkValidity()) { msgConta('Digite seu e-mail acima e toque de novo em “Esqueci minha senha”.'); campo.focus(); return; }
    comEspera($('#conta-esqueci'), async () => {
      const { error } = await sb.auth.resetPasswordForEmail(campo.value.trim(), { redirectTo: destino() });
      if (error) throw error;
      msgConta('Se houver uma conta com este e-mail, enviamos um link para criar uma nova senha.');
    });
  });
  $('#form-nova-senha').addEventListener('submit', (e) => {
    e.preventDefault();
    comEspera($('#form-nova-senha button'), async () => {
      const { error } = await sb.auth.updateUser({ password: $('#conta-campo-nova').value });
      if (error) throw error;
      $('#conta-campo-nova').value = '';
      novaSenha = false; telaConta();
      msgConta('Senha alterada.');
    });
  });
  $('#conta-sair').addEventListener('click', () => {
    comEspera($('#conta-sair'), async () => {
      if (ler('pendente', false)) await enviar();
      const { error } = await sb.auth.signOut();
      if (error) throw error;
      msgConta('Você saiu da conta.');
    });
  });

  // ---------- Início ----------
  if (sintese) {
    carregarVozes();
    sintese.addEventListener?.('voiceschanged', carregarVozes);
  } else {
    btnOuvir.hidden = true;
    $('#voz-aviso').hidden = false;
    $('#voz').disabled = true; $('#velocidade').disabled = true;
  }
  aplicarAjustes();
  montarLista();
  mostrar();
})();
