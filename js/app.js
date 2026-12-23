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
  // Marcações coloridas: { 'JHN.3.16': 'amarelo', … }. Anotações: { 'JHN.3.16': { t: texto, ate: último versículo, em: data } }.
  // O formato antigo ('destaques', só amarelo: { 'JHN.3': [16, 17] }) é convertido em marcações amarelas.
  const CORES_MARCA = ['amarelo', 'verde', 'azul', 'rosa', 'roxo'];
  const NOME_MARCA = { amarelo: 'Amarelo', verde: 'Verde', azul: 'Azul', rosa: 'Rosa', roxo: 'Lilás' };
  const migrarDestaques = (dest, alvo) => {
    for (const [k, ns] of Object.entries(dest && typeof dest === 'object' ? dest : {})) for (const n of Array.isArray(ns) ? ns : []) alvo[`${k}.${n}`] ??= 'amarelo';
    return alvo;
  };
  let marcas = ler('marcas', null);
  if (!marcas || typeof marcas !== 'object') marcas = {};
  let notas = ler('notas', {});
  if (!notas || typeof notas !== 'object') notas = {};
  if (Object.keys(ler('destaques', {}) || {}).length) {
    migrarDestaques(ler('destaques', {}), marcas);
    guardarLocal('marcas', marcas);
    guardarLocal('destaques', {});
  }
  // Para quem ainda abre uma versão antiga do aplicativo: todos os versículos marcados, no formato antigo.
  const destaquesCompat = () => {
    const d = {};
    for (const k of Object.keys(marcas)) { const i = k.lastIndexOf('.'); (d[k.slice(0, i)] ??= []).push(Number(k.slice(i + 1))); }
    return d;
  };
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

  // No computador, se o topo não couber (nome de livro longo, janela estreita), tira os rótulos dos botões
  // e, se ainda faltar espaço, encurta os nomes do menu.
  function ajustarTopo() {
    const topo = $('.topo');
    if (!topo) return;
    topo.classList.remove('compacto', 'compacto2', 'compacto3');
    if (!matchMedia('(min-width: 800px)').matches) return;
    const cabe = () => { let soma = 0; for (const f of topo.children) if (f.offsetParent !== null && getComputedStyle(f).position !== 'absolute') soma += Math.max(f.offsetWidth, f.scrollWidth); for (const s of [$('#ref-atual'), $('#rot-conta')]) if (s.offsetParent !== null) soma += s.scrollWidth - s.clientWidth; /* texto cortado com reticências */ const cs = getComputedStyle(topo); return soma + parseFloat(cs.columnGap || 0) * (topo.children.length - 1) + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) <= topo.clientWidth; };
    if (cabe()) return;
    topo.classList.add('compacto');
    if (cabe()) return;
    topo.classList.add('compacto2');
    if (!cabe()) topo.classList.add('compacto3');
  }
  if (document.fonts) document.fonts.ready.then(() => ajustarTopo()); // a largura dos textos muda quando a fonte termina de carregar
  let timerTopo = 0;
  window.addEventListener('resize', () => { clearTimeout(timerTopo); timerTopo = setTimeout(ajustarTopo, 100); });
  function alternarTela(tela) { // 'inicio' | 'biblia' | 'liturgia' | 'oracoes'
    const naBiblia = tela === 'biblia';
    const marcar = (el, sim) => { if (sim) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); };
    $('#inicio').hidden = tela !== 'inicio';
    $('#liturgia').hidden = tela !== 'liturgia';
    $('#biblia').hidden = !naBiblia;
    $('#btn-livros').hidden = !naBiblia;
    // No Início ficam só as opções de leitura (tema, tamanho do texto…); favoritar e ouvir são da Bíblia.
    $('#topo-acoes').hidden = !naBiblia && tela !== 'inicio';
    $('#btn-favorito').hidden = !naBiblia;
    $('#btn-ouvir').hidden = !naBiblia;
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
    ajustarTopo();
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
  // Datas sempre no formato brasileiro dd/mm/aaaa, seja qual for o idioma do aparelho. Aceita 'AAAA-MM-DD', data com hora ou Date.
  const dataBr = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v));
    const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(v);
    return Number.isNaN(d.getTime()) ? '' : `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  };
  // 'dd/mm/aaaa' digitado → 'AAAA-MM-DD', ou null se não for uma data que existe.
  const isoDeBr = (texto) => {
    const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(texto).trim());
    if (!m) return null;
    const dia = Number(m[1]), mes = Number(m[2]), ano = Number(m[3]), d = new Date(ano, mes - 1, dia);
    return ano >= 1900 && d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia ? dataIso(d) : null;
  };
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
    $('#lit-campo-texto').value = dataBr(iso);
    $('#lit-campo-texto').removeAttribute('aria-invalid');
    $('#lit-data-erro').hidden = true;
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
  function mostrarLiturgia(iso) {
    pararAudio();
    limparSelecao();
    alternarTela('liturgia');
    document.title = 'Liturgia Diária';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Liturgia Diária'; $('#liturgia').focus({ preventScroll: true }); }
    primeira = false;
    carregarLiturgia(iso || dataIso(new Date())); // ao entrar, a liturgia de hoje (ou a data pedida no endereço)
  }
  $('#lit-corpo').addEventListener('click', (e) => { if (e.target.closest('#lit-tentar')) carregarLiturgia($('#lit-campo-data').value); });
  $('#lit-campo-data').addEventListener('change', (e) => { if (e.target.value) carregarLiturgia(e.target.value); });
  // O calendário do aparelho abre ao tocar no ícone; o campo visível mostra e aceita a data em dd/mm/aaaa.
  $('#lit-campo-data').addEventListener('click', (e) => { try { e.target.showPicker(); } catch { /* o navegador abre o calendário por conta própria */ } });
  $('#lit-campo-texto').addEventListener('input', (e) => {
    const n = e.target.value.replace(/\D/g, '').slice(0, 8);
    e.target.value = n.length > 4 ? `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}` : n.length > 2 ? `${n.slice(0, 2)}/${n.slice(2)}` : n;
    e.target.removeAttribute('aria-invalid');
    $('#lit-data-erro').hidden = true;
    if (n.length === 8) aplicarDataDigitada();
  });
  function aplicarDataDigitada() {
    const campo = $('#lit-campo-texto'), iso = isoDeBr(campo.value);
    if (iso) { carregarLiturgia(iso); return; }
    if (!campo.value.trim()) { campo.value = dataBr($('#lit-campo-data').value); return; } // campo vazio: volta à data exibida
    campo.setAttribute('aria-invalid', 'true');
    $('#lit-data-erro').hidden = false;
  }
  $('#lit-campo-texto').addEventListener('change', aplicarDataDigitada);
  $('#lit-campo-texto').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); aplicarDataDigitada(); } });
  $('#lit-campo-texto').addEventListener('focus', (e) => e.target.select());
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
  const painelOracoes = (qual) => ['ora-indice', 'ora-leitura', 'ora-terco', 'ora-novenas', 'ora-via', 'ora-lectio', 'ora-exame', 'ora-santo', 'ora-papas', 'ora-calendario', 'ora-busca', 'ora-planos', 'ora-anotacoes', 'ora-catecismo', 'ora-missa', 'ora-sacramentos', 'ora-quiz', 'ora-catequese'].forEach((id) => { $('#' + id).hidden = id !== qual; });
  const ICONE_SOM = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 010 6M18 6.500a7.500 7.500 0 010 11"/></svg>';
  // Botão que lê em voz alta o bloco indicado (seletor CSS); some se o navegador não tem voz.
  const botaoOuvir = (alvo, rotulo) => (window.speechSynthesis
    ? `<button type="button" class="btn-secundario btn-ouvir-texto" data-ouvir="${alvo}" data-rotulo="${escHtml(rotulo)}" aria-pressed="false">${ICONE_SOM}<span>Ouvir</span></button>` : '');
  $('#oracoes').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-ouvir]');
    if (!b) return;
    if (b.getAttribute('aria-pressed') === 'true') { pararAudio(); return; }
    const alvo = document.querySelector(b.dataset.ouvir);
    if (alvo && ouvirTrechos(trechosDe(alvo), { rotulo: 'Ouvindo: ' + b.dataset.rotulo })) { b.setAttribute('aria-pressed', 'true'); b.querySelector('span').textContent = 'Parar'; }
  });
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
    $('#ora-destaques').hidden = !!filtro; // durante a busca, só os resultados
    $('#ora-atalhos').hidden = !!filtro;
  }
  $('#ora-filtro').addEventListener('input', listarOracoes);
  // Atalhos: um toque leva à categoria na lista.
  const CATEGORIA_CURTA = { diarias: 'Diárias', consagracao: 'Consagração', horas: 'Liturgia das Horas', tercos: 'Terços', marianas: 'Nossa Senhora', santos: 'Santos', eucaristia: 'Eucaristia', outras: 'Outras' };
  $('#ora-atalhos').innerHTML = ORACOES.map((c) => `<button type="button" data-cat="${c.id}">${escHtml(CATEGORIA_CURTA[c.id] || c.nome)}</button>`).join('');
  $('#ora-atalhos').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cat]'), alvo = b && document.getElementById('ora-cat-' + b.dataset.cat);
    if (alvo) { alvo.scrollIntoView({ block: 'start' }); alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
  });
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
        + `<p class="ora-acoes">${botaoOuvir('#ora-leitura', o.nome)}</p>`
        + (o.id === 'via-sacra' && window.VIA_SACRA ? '<p><a class="btn-primario terco-rezar" href="#/via-sacra">Rezar a Via-Sacra passo a passo</a></p>' : '')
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
    if (tercoAudio) falarPassoTerco();
  }
  // Terço falado: lê a oração da conta atual e passa sozinho para a próxima, até o fim.
  let tercoAudio = false;
  function marcarTercoAudio(ligado) {
    tercoAudio = ligado;
    $('#terco-ouvir').setAttribute('aria-pressed', String(ligado));
    $('#terco-ouvir span').textContent = ligado ? 'Parar o áudio' : 'Ouvir o terço';
  }
  function falarPassoTerco() {
    const p = passosTerco[terco.passo], t = trechosDe($('#terco-cartao'));
    if (p.misterio && t.length) t[0] = { el: t[0].el, texto: `${p.onde}. ${p.titulo}.` };
    else if (!p.fim && t.length > 1) t.shift(); // nas contas, só a oração (sem repetir o nome dela)
    const ok = ouvirTrechos(t, { rotulo: 'Ouvindo o terço', rolar: false, aoParar: () => marcarTercoAudio(false),
      aoFim: () => { if (p.fim || !tercoAudio) return false; moverTerco(1); return true; } });
    if (!ok) marcarTercoAudio(false);
  }

  const oracaoGuiadaAberta = () => !$('#oracoes').hidden && ['ora-terco', 'ora-via', 'ora-lectio', 'ora-missa'].some((id) => !$('#' + id).hidden);
  async function prenderTela() { // mantém a tela acesa enquanto se reza
    try {
      if (!navigator.wakeLock || travaTela) return;
      const trava = await navigator.wakeLock.request('screen');
      if (!oracaoGuiadaAberta()) { trava.release().catch(() => {}); return; }
      travaTela = trava;
      trava.addEventListener('release', () => { if (travaTela === trava) travaTela = null; });
    } catch { /* sem permissão ou sem suporte */ }
  }
  function soltarTela() { if (travaTela) { travaTela.release().catch(() => {}); travaTela = null; } }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && oracaoGuiadaAberta()) prenderTela(); });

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
      $('#terco-ouvir').hidden = !window.speechSynthesis;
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
    if (tercoAudio) falarPassoTerco();
  });
  $('#terco-ouvir').addEventListener('click', () => { if (tercoAudio) { pararAudio(); return; } marcarTercoAudio(true); falarPassoTerco(); });
  $('#terco-grupos').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-grupo]');
    if (!b || b.dataset.grupo === terco.grupo) return;
    terco.grupo = b.dataset.grupo; // a posição é mantida: só mudam os mistérios
    passosTerco = montarPassos(grupoTerco(terco.grupo));
    atualizarTerco();
    if (tercoAudio) falarPassoTerco();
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
  const dataCurta = (iso) => dataBr(iso);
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
  // Atalhos do topo da tela Orações: um ponto dourado marca o que foi começado e não terminado.
  function atualizarEntradaNovenas() {
    const marcar = (id, emAndamento, rotulo) => { const a = $(id); a.classList.toggle('andamento', !!emAndamento); a.setAttribute('aria-label', rotulo + (emAndamento ? ' (em andamento)' : '')); };
    const emCurso = NOVENAS.find((n) => { const r = rezadosNovena(n.id); return r > 0 && r < 9; });
    $('#nov-entrada').href = emCurso ? `#/novenas/${emCurso.id}` : '#/novenas';
    marcar('#nov-entrada', emCurso, emCurso ? `Novenas: ${emCurso.nome}, ${rezadosNovena(emCurso.id)} de 9 dias` : 'Novenas');
    const t = ler('terco', null);
    marcar('#terco-entrada', TERCO && t && t.dia === dataIso(new Date()) && t.passo > 0 && t.passo < 67, 'Terço interativo');
    marcar('#via-entrada', viaEmCurso(), 'Via-Sacra passo a passo');
    marcar('#lectio-entrada', lectioEmCurso(), 'Lectio Divina guiada');
    marcar('#exame-entrada', exameTemMarcas(), 'Exame de consciência');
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
      + `<section class="nov-dia" data-id="${n.id}" data-dia="${d}"><p class="sobrelinha">Dia ${d} de 9</p><h2 class="nov-tema">${escHtml(dia.tema)}</h2><p class="ora-acoes">${botaoOuvir('#ora-novenas .nov-dia', `${n.nome}, dia ${d}`)}</p>`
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

  // ---------- Via-Sacra passo a passo ----------
  // Passos: 0 = abertura, 1 a 14 = estações, 15 = conclusão. Cada passo tem o seu endereço (#/via-sacra/3).
  const VIA = window.VIA_SACRA || null;
  const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'];
  const viaEmCurso = () => { const s = ler('viaSacra', null); return s && s.dia === dataIso(new Date()) && s.passo >= 1 && s.passo <= 14 ? s.passo : 0; };
  function mostrarVia(pedido) {
    if (!VIA) { mostrarOracoes(); return; }
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-via');
    // Sem número no endereço, retoma a estação em que a pessoa parou hoje.
    let p = pedido === undefined ? viaEmCurso() : Number(pedido);
    if (!(p >= 0 && p <= 15)) p = 0;
    guardarLocal('viaSacra', { passo: p, dia: dataIso(new Date()) });
    const e = VIA.estacoes[p - 1];
    const barra = '<ol class="via-passos" aria-hidden="true">' + ROMANOS.map((_, i) => `<li class="${i + 1 < p ? 'feita' : i + 1 === p ? 'atual' : ''}"></li>`).join('') + '</ol>';
    let sobre, titulo, texto, botoes;
    if (e) {
      sobre = `${p}ª estação de 14`;
      titulo = e.titulo;
      texto = ['V. Nós vos adoramos, Senhor Jesus Cristo, e vos bendizemos.\nR. Porque pela vossa santa cruz remistes o mundo.',
        `> Leia {${e.ref}|${e.destino}}.`, '# Meditação', e.meditacao, e.silencio ? '> Ajoelhe-se, se puder, e fique um instante em silêncio.' : '',
        '# Oração', e.oracao, '> {Pai-Nosso|oracoes/pai-nosso}, {Ave-Maria|oracoes/ave-maria} e {Glória ao Pai|oracoes/gloria-ao-pai}.'].filter(Boolean).join('\n\n');
      botoes = `<a class="btn-secundario" href="#/via-sacra/${p - 1}">Anterior</a><a class="btn-primario" href="#/via-sacra/${p + 1}">${p === 14 ? 'Conclusão' : 'Próxima estação'}</a>`;
    } else if (p === 15) {
      sobre = 'Conclusão'; titulo = 'Ao fim do caminho'; texto = VIA.conclusao;
      botoes = '<a class="btn-secundario" href="#/via-sacra/14">Anterior</a><a class="btn-primario" href="#/oracoes">Concluir</a>';
    } else {
      sobre = 'Catorze estações'; titulo = 'Via-Sacra'; texto = VIA.abertura;
      botoes = '<a class="btn-primario" href="#/via-sacra/1">Começar pela 1ª estação</a>';
    }
    $('#ora-via').innerHTML = '<a class="ora-voltar" href="#/oracoes">← Todas as orações</a>' + barra
      + `<div class="via-cartao"><p class="sobrelinha">${sobre}</p>${e ? `<p class="via-numeral" aria-hidden="true">${ROMANOS[p - 1]}</p>` : ''}`
      + `<h1>${escHtml(titulo)}</h1><p class="ora-acoes">${botaoOuvir('#ora-via .via-cartao', e ? `${p}ª estação` : titulo)}</p><div class="ora-texto">${htmlOracao(texto)}</div></div>`
      + `<nav class="terco-acoes via-acoes" aria-label="Estações">${botoes}</nav>`;
    document.title = e ? `${p}ª estação — Via-Sacra` : 'Via-Sacra';
    prenderTela();
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = e ? `${p}ª estação: ${e.titulo}` : titulo; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  document.addEventListener('keydown', (e) => {
    const painel = ['ora-via', 'ora-lectio', 'ora-exame', 'ora-santo', 'ora-papas'].find((id) => !$('#' + id).hidden);
    if ($('#oracoes').hidden || !painel || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
    const alvo = e.key === 'ArrowRight' ? $(`#${painel} .via-acoes .btn-primario`) : e.key === 'ArrowLeft' ? $(`#${painel} .via-acoes .btn-secundario`) : null;
    if (alvo) { e.preventDefault(); location.hash = alvo.getAttribute('href'); }
  });

  // ---------- Lectio Divina guiada ----------
  // Passos: 0 = preparação, 1 a 4 = leitura, meditação, oração e contemplação, 5 = ação e conclusão.
  const LECTIO = [
    { nome: 'Leitura', latim: 'Lectio', pergunta: 'O que o texto diz?',
      guia: '> Leia o Evangelho devagar, se possível em voz baixa, duas vezes. Repare nas pessoas, nos gestos e nas palavras. Guarde a palavra ou a frase que mais chamou a sua atenção.' },
    { nome: 'Meditação', latim: 'Meditatio', pergunta: 'O que o texto diz a mim?',
      guia: '> Volte à palavra ou frase que tocou você e repita-a interiormente, sem pressa.\n\n- O que Jesus diz ou faz neste Evangelho?\n- Com quem eu me pareço nesta passagem?\n- O que esta Palavra ilumina na minha vida hoje: uma alegria, uma ferida, uma decisão?\n- Há algo que ela me convida a mudar?' },
    { nome: 'Oração', latim: 'Oratio', pergunta: 'O que eu digo a Deus?',
      guia: '> Responda a Deus com as suas palavras, como quem fala com um amigo. Deixe a oração nascer do que você meditou.\n\n- Louve e agradeça pelo que a Palavra mostrou.\n- Peça perdão pelo que ela revelou de errado.\n- Peça a graça de que você precisa para viver o que ouviu.\n- Reze por alguém que este Evangelho trouxe à sua lembrança.' },
    { nome: 'Contemplação', latim: 'Contemplatio', pergunta: 'Permanecer com Deus',
      guia: '> Deixe as palavras de lado e fique em silêncio na presença de Deus. Não é preciso pensar nem sentir nada de especial: basta estar com ele e deixar-se olhar por ele.\n\n> Se vier distração, volte com calma à palavra que você guardou.' },
  ];
  const SILENCIO_MIN = 3;
  let timerSilencio = null;
  const lectioDeHoje = () => { const s = ler('lectio', null); return s && s.dia === dataIso(new Date()) ? s : { passo: 0, dia: dataIso(new Date()), proposito: '' }; };
  const lectioEmCurso = () => { const p = lectioDeHoje().passo; return p >= 1 && p <= 4 ? p : 0; };
  function pararSilencio() { if (timerSilencio) { clearInterval(timerSilencio); timerSilencio = null; } }
  const htmlEvangelho = (ev) => (ev.referencia ? `<p class="lit-ref">${escHtml(ev.referencia)}</p>` : '')
    + (ev.titulo ? `<p class="lit-titulo">${escHtml(ev.titulo)}</p>` : '') + `<div class="lit-texto">${textoLiturgico(ev.texto)}</div>`;
  async function carregarEvangelhoLectio(p) {
    const alvo = $('#lectio-evangelho');
    if (!alvo) return;
    alvo.innerHTML = '<p class="aviso">Carregando o Evangelho de hoje…</p>';
    let html;
    try {
      const d = await obterLiturgia(dataIso(new Date()));
      const lista = (Array.isArray(d.leituras.evangelho) ? d.leituras.evangelho : []).filter((x) => x && x.texto);
      if (!lista.length) throw new Error('sem evangelho');
      const ev = lista[0];
      const outras = lista.length > 1 ? '<p class="ora-rubrica">Hoje há mais de uma opção de Evangelho; as outras estão na <a href="#/liturgia">Liturgia Diária</a>.</p>' : '';
      if (p === 0) html = `<p class="ora-hoje">Evangelho de hoje: ${escHtml(ev.referencia || '')}${d.liturgia ? `<br><small>${escHtml(d.liturgia)}</small>` : ''}</p>`;
      else if (p === 1) html = htmlEvangelho(ev) + outras;
      else html = `<details class="lectio-reler"><summary>Reler o Evangelho${ev.referencia ? ` (${escHtml(ev.referencia)})` : ''}</summary>${htmlEvangelho(ev)}</details>`;
    } catch {
      html = '<p class="aviso" role="alert">Não foi possível carregar o Evangelho de hoje. Verifique a internet.</p><p class="aviso"><button type="button" id="lectio-tentar" class="btn-secundario">Tentar de novo</button></p>';
    }
    const atual = $('#lectio-evangelho'); // a pessoa pode ter mudado de passo enquanto carregava
    if (atual && Number(atual.dataset.passo) === p && !$('#ora-lectio').hidden) atual.innerHTML = html;
  }
  function mostrarLectio(pedido) {
    pararAudio();
    limparSelecao();
    pararSilencio();
    alternarTela('oracoes');
    painelOracoes('ora-lectio');
    const salvo = lectioDeHoje();
    let p = pedido === undefined ? lectioEmCurso() : Number(pedido);
    if (!(p >= 0 && p <= 5)) p = 0;
    guardarLocal('lectio', { ...salvo, passo: p });
    const passo = LECTIO[p - 1];
    const barra = '<ol class="via-passos" aria-hidden="true">' + LECTIO.map((_, i) => `<li class="${i + 1 < p ? 'feita' : i + 1 === p ? 'atual' : ''}"></li>`).join('') + '</ol>';
    const evangelho = `<div id="lectio-evangelho" class="lectio-evangelho" data-passo="${p}"></div>`;
    let sobre, titulo, corpo, botoes;
    if (passo) {
      sobre = `Passo ${p} de 4 · ${passo.latim}`; titulo = passo.nome;
      corpo = `<p class="lectio-pergunta">${escHtml(passo.pergunta)}</p><div class="ora-texto">${htmlOracao(passo.guia)}</div>`
        + (p === 4 ? `<div class="lectio-silencio" id="lectio-silencio"><button type="button" class="btn-secundario" data-silencio="iniciar">Fazer ${SILENCIO_MIN} minutos de silêncio</button></div>` : evangelho);
      botoes = `<a class="btn-secundario" href="#/lectio/${p - 1}">Anterior</a><a class="btn-primario" href="#/lectio/${p + 1}">${p === 4 ? 'Concluir' : `${LECTIO[p].nome} →`}</a>`;
    } else if (p === 5) {
      sobre = 'Ação'; titulo = 'Viver a Palavra';
      corpo = '<div class="ora-texto">' + htmlOracao('> A Palavra rezada pede um passo concreto. Escolha um gesto simples para viver hoje o que você ouviu.') + '</div>'
        + '<label class="lectio-rotulo" for="lectio-proposito">Meu propósito para hoje</label>'
        + `<textarea id="lectio-proposito" class="lectio-proposito" maxlength="300" placeholder="Escreva aqui, se quiser…">${escHtml(salvo.proposito || '')}</textarea>`
        + '<p class="lectio-nota">Fica guardado só neste aparelho, até o fim do dia.</p>'
        + '<div class="ora-texto">' + htmlOracao('# Para terminar\n\n> Reze o {Pai-Nosso|oracoes/pai-nosso}.\n\nGlória ao Pai e ao Filho e ao Espírito Santo.\nComo era no princípio, agora e sempre. Amém.') + '</div>';
      botoes = '<a class="btn-secundario" href="#/lectio/4">Anterior</a><a class="btn-primario" href="#/oracoes">Concluir</a>';
    } else {
      sobre = 'Leitura orante da Palavra'; titulo = 'Lectio Divina';
      corpo = '<div class="ora-texto">' + htmlOracao('> Quatro passos para rezar com o Evangelho do dia: ler, meditar, rezar e contemplar. Reserve de dez a quinze minutos e um lugar tranquilo.') + '</div>' + evangelho
        + (salvo.proposito ? `<p class="lectio-nota"><b>Seu propósito de hoje:</b> ${escHtml(salvo.proposito)}</p>` : '')
        + '<div class="ora-texto">' + htmlOracao('# Invocação do Espírito Santo\n\nEm nome do Pai e do Filho e do Espírito Santo. Amém.\n\nVinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor.\n\n> Faça um instante de silêncio e peça a graça de escutar o que Deus quer dizer a você hoje.') + '</div>';
      botoes = '<a class="btn-primario" href="#/lectio/1">Começar pela leitura</a>';
    }
    $('#ora-lectio').innerHTML = '<a class="ora-voltar" href="#/oracoes">← Todas as orações</a>' + barra
      + `<div class="via-cartao lectio-cartao"><p class="sobrelinha">${escHtml(sobre)}</p><h1>${escHtml(titulo)}</h1>${corpo}</div>`
      + `<nav class="terco-acoes via-acoes" aria-label="Passos da Lectio Divina">${botoes}</nav>`;
    if (p <= 3) carregarEvangelhoLectio(p);
    prenderTela();
    document.title = passo ? `${passo.nome} — Lectio Divina` : 'Lectio Divina';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = passo ? `${passo.nome}: ${passo.pergunta}` : titulo; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  $('#ora-lectio').addEventListener('click', (e) => {
    if (e.target.closest('#lectio-tentar')) { carregarEvangelhoLectio(Number($('#lectio-evangelho').dataset.passo)); return; }
    const b = e.target.closest('button[data-silencio]'), caixa = $('#lectio-silencio');
    if (!b || !caixa) return;
    pararSilencio();
    const inicio = `<button type="button" class="btn-secundario" data-silencio="iniciar">Fazer ${SILENCIO_MIN} minutos de silêncio</button>`;
    if (b.dataset.silencio === 'parar') { caixa.innerHTML = inicio; return; }
    const fim = Date.now() + SILENCIO_MIN * 60000;
    caixa.innerHTML = '<p class="lectio-tempo" id="lectio-tempo" role="timer"></p><button type="button" class="btn-texto" data-silencio="parar">Parar</button>';
    const tique = () => {
      const el = $('#lectio-tempo'), falta = Math.max(0, Math.ceil((fim - Date.now()) / 1000));
      if (!el) { pararSilencio(); return; }
      el.textContent = `${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}`;
      if (falta > 0) return;
      pararSilencio();
      caixa.innerHTML = '<p class="lectio-nota"><b>Tempo de silêncio concluído.</b> Agradeça a Deus por este momento.</p>' + inicio;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      anunciar('Tempo de silêncio concluído');
    };
    tique();
    timerSilencio = setInterval(tique, 500);
  });
  $('#ora-lectio').addEventListener('input', (e) => { if (e.target.id === 'lectio-proposito') guardarLocal('lectio', { ...lectioDeHoje(), proposito: e.target.value.slice(0, 300) }); });

  // ---------- Exame de consciência ----------
  // Passos: 0 = preparação, 1 a 10 = mandamentos, 11 = resumo e confissão.
  // As marcações ficam só neste aparelho (guardarLocal): nunca entram na sincronização da conta.
  const EXAME = window.EXAME || null;
  const EXAME_VALIDADE = 30 * 24 * 3600 * 1000; // marcações antigas são apagadas sozinhas
  const exameVazio = () => ({ marcas: {}, nota: '', quando: 0 });
  function lerExame() {
    const s = ler('exame', null);
    if (!s || typeof s !== 'object' || !s.marcas || typeof s.marcas !== 'object') return exameVazio();
    if (!s.quando || Date.now() - s.quando > EXAME_VALIDADE) { try { localStorage.removeItem('biblia.exame'); } catch { /* sem armazenamento */ } return exameVazio(); }
    return { marcas: s.marcas, nota: String(s.nota || ''), quando: s.quando };
  }
  function guardarExame(x) {
    if (!Object.keys(x.marcas).length && !x.nota.trim()) { try { localStorage.removeItem('biblia.exame'); } catch { /* sem armazenamento */ } return; }
    guardarLocal('exame', { marcas: x.marcas, nota: x.nota, quando: Date.now() });
  }
  const exameTemMarcas = () => { const x = lerExame(); return Object.keys(x.marcas).length > 0 || !!x.nota.trim(); };
  const ORDINAL_MANDAMENTO = (n) => `${n}º mandamento`;
  function mostrarExame(pedido) {
    if (!EXAME) { mostrarOracoes(); return; }
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-exame');
    const total = EXAME.mandamentos.length;
    let p = Number(pedido) || 0;
    if (!(p >= 0 && p <= total + 1)) p = 0;
    const x = lerExame(), m = EXAME.mandamentos[p - 1];
    const barra = '<ol class="via-passos" aria-hidden="true">' + EXAME.mandamentos.map((_, i) => `<li class="${i + 1 < p ? 'feita' : i + 1 === p ? 'atual' : ''}"></li>`).join('') + '</ol>';
    const privado = '<p class="exame-privado">🔒 O que você marca fica só neste aparelho. Não é enviado para a sua conta nem para ninguém.</p>';
    let sobre, titulo, corpo, botoes;
    if (m) {
      sobre = ORDINAL_MANDAMENTO(p); titulo = m.titulo;
      corpo = '<ul class="exame-lista">' + m.perguntas.map((q, i) => `<li><label><input type="checkbox" data-q="${p}.${i}"${x.marcas[`${p}.${i}`] ? ' checked' : ''}><span>${escHtml(q)}</span></label></li>`).join('') + '</ul>';
      botoes = `<a class="btn-secundario" href="#/exame/${p - 1}">Anterior</a><a class="btn-primario" href="#/exame/${p + 1}">${p === total ? 'Ver o resumo' : 'Próximo →'}</a>`;
    } else if (p === total + 1) {
      sobre = 'Para a confissão'; titulo = 'Resumo do exame';
      const grupos = EXAME.mandamentos.map((mm, i) => {
        const itens = mm.perguntas.filter((_, j) => x.marcas[`${i + 1}.${j}`]);
        return itens.length ? `<h2>${ORDINAL_MANDAMENTO(i + 1)}</h2><ul>${itens.map((q) => `<li>${escHtml(q)}</li>`).join('')}</ul>` : '';
      }).join('');
      const contricao = ORACAO_POR_ID['ato-de-contricao'];
      corpo = `<div class="ora-texto exame-resumo">${grupos || '<p class="ora-rubrica">Você não marcou nenhuma pergunta. Pode voltar aos mandamentos ou anotar abaixo o que quer confessar.</p>'}</div>`
        + '<label class="lectio-rotulo" for="exame-nota">Outras anotações para a confissão</label>'
        + `<textarea id="exame-nota" class="lectio-proposito" maxlength="1000" placeholder="Escreva aqui, se quiser…">${escHtml(x.nota)}</textarea>`
        + `<div class="ora-texto">${htmlOracao('# Como se confessar\n\n' + EXAME.confissao.trim() + (contricao ? `\n\n# Ato de contrição\n\n${contricao.texto.trim()}` : ''))}</div>`
        + '<p class="cat-nota"><a href="#/sacramentos/confissao">Passo a passo da Confissão, com as palavras da absolvição →</a></p>'
        + '<div class="exame-apagar"><button type="button" class="btn-secundario" id="exame-apagar">Apagar minhas marcações</button><p class="lectio-nota">Depois da confissão, apague as marcações. Elas também se apagam sozinhas após 30 dias sem alteração.</p></div>';
      botoes = `<a class="btn-secundario" href="#/exame/${total}">Anterior</a><a class="btn-primario" href="#/oracoes">Concluir</a>`;
    } else {
      sobre = 'Preparação para a confissão'; titulo = 'Exame de consciência';
      corpo = `<div class="ora-texto">${htmlOracao(EXAME.preparacao)}</div>`;
      botoes = `<a class="btn-primario" href="#/exame/1">${exameTemMarcas() ? 'Continuar o exame' : 'Começar pelo 1º mandamento'}</a>`
        + (exameTemMarcas() ? `<a class="btn-secundario" href="#/exame/${total + 1}">Resumo</a>` : '');
    }
    $('#ora-exame').innerHTML = '<a class="ora-voltar" href="#/oracoes">← Todas as orações</a>' + barra
      + `<div class="via-cartao lectio-cartao" data-passo="${p}"><p class="sobrelinha">${escHtml(sobre)}</p><h1>${escHtml(titulo)}</h1>${corpo}${privado}</div>`
      + `<nav class="terco-acoes via-acoes" aria-label="Mandamentos">${botoes}</nav>`;
    document.title = m ? `${ORDINAL_MANDAMENTO(p)} — Exame de consciência` : 'Exame de consciência';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = m ? `${ORDINAL_MANDAMENTO(p)}: ${m.titulo}` : titulo; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  $('#ora-exame').addEventListener('change', (e) => {
    const q = e.target.dataset && e.target.dataset.q;
    if (!q) return;
    const x = lerExame();
    if (e.target.checked) x.marcas[q] = 1; else delete x.marcas[q];
    guardarExame(x);
  });
  $('#ora-exame').addEventListener('input', (e) => { if (e.target.id === 'exame-nota') { const x = lerExame(); x.nota = e.target.value.slice(0, 1000); guardarExame(x); } });
  $('#ora-exame').addEventListener('click', (e) => {
    if (!e.target.closest('#exame-apagar')) return;
    if (!window.confirm('Apagar todas as marcações e anotações do exame de consciência?')) return;
    try { localStorage.removeItem('biblia.exame'); } catch { /* sem armazenamento */ }
    anunciar('Marcações apagadas');
    mostrarExame(EXAME.mandamentos.length + 1);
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
      const dia = dataBr(n.data);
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

  // ---------- Guia da Missa ----------
  // As partes vêm de dados/missa.js. Dois modos: o guia completo (explicação, postura e diálogos)
  // e "só as respostas", mais enxuto, para acompanhar durante a celebração. A tela fica acesa.
  const MISSA = window.MISSA || [];
  const POSTURA = { pe: 'De pé', sentado: 'Sentados', joelhos: 'De joelhos' };
  const QUEM = { P: 'Sacerdote', L: 'Leitor', T: 'Todos' };
  let missaModo = ler('missaModo', 'completo') === 'respostas' ? 'respostas' : 'completo';
  function mostrarMissa() {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-missa');
    $('#titulo-tela').textContent = 'Guia da Missa';
    $('#menu-oracoes').removeAttribute('aria-current');
    const resp = missaModo === 'respostas';
    let html = '<a class="ora-voltar" href="#/">← Início</a><h1>Guia da Missa</h1>'
      + '<p class="ora-desc">As partes da celebração, o sentido de cada uma, a postura da assembleia e as respostas do povo. Durante a missa, deixe o celular no silencioso; a tela fica acesa enquanto este guia estiver aberto.</p>'
      + '<div class="anot-abas missa-abas" role="tablist" aria-label="Forma de exibir">'
      + `<button type="button" role="tab" aria-selected="${!resp}" data-missa-modo="completo">Guia completo</button>`
      + `<button type="button" role="tab" aria-selected="${resp}" data-missa-modo="respostas">Só as respostas</button></div>`
      + '<nav class="missa-indice" aria-label="Partes da missa">'
      + MISSA.map((p, i) => `<button type="button" data-ir="missa-parte-${i}">${i + 1}. ${escHtml(p.parte)}</button>`).join('') + '</nav>'
      + '<div class="missa-legenda" aria-hidden="true"><span><b class="missa-quem quem-P">S</b> Sacerdote</span><span><b class="missa-quem quem-L">L</b> Leitor</span><span><b class="missa-quem quem-T">T</b> Todos</span></div>';
    MISSA.forEach((p, i) => {
      html += `<section class="missa-parte${resp ? ' so-respostas' : ''}" aria-labelledby="missa-parte-${i}"><h2 id="missa-parte-${i}" tabindex="-1">${i + 1}. ${escHtml(p.parte)}</h2>`
        + (resp ? '' : `<p class="missa-parte-desc">${escHtml(p.desc)}</p>`);
      for (const s of p.passos) {
        if (resp && !s.falas.some((f) => f[0] === 'T')) continue;
        html += `<article class="missa-passo"><div class="missa-passo-topo"><h3>${escHtml(s.nome)}</h3><span class="missa-postura postura-${s.postura}">${POSTURA[s.postura]}</span></div>`
          + (resp ? '' : `<p class="missa-desc">${escHtml(s.desc)}</p>`);
        if (s.falas.length) {
          html += '<dl class="missa-falas">' + s.falas.map(([q, t]) => `<div class="fala-${q}"><dt><b class="missa-quem quem-${q}" aria-label="${QUEM[q]}">${q === 'P' ? 'S' : q}</b></dt><dd>${escHtml(t)}</dd></div>`).join('') + '</dl>';
        }
        html += '</article>';
      }
      html += '</section>';
    });
    html += '<p class="cat-nota">Respostas segundo o Missal Romano em uso no Brasil. Em algumas partes o sacerdote pode escolher outras fórmulas, e os cantos variam conforme a comunidade.</p>';
    $('#ora-missa').innerHTML = html;
    document.title = 'Guia da Missa';
    prenderTela();
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Guia da Missa'; $('#oracoes').focus({ preventScroll: true }); }
  }
  $('#ora-missa').addEventListener('click', (e) => {
    const m = e.target.closest('[data-missa-modo]');
    if (m) {
      missaModo = m.dataset.missaModo;
      guardarLocal('missaModo', missaModo);
      mostrarMissa();
      $(`#ora-missa [data-missa-modo="${missaModo}"]`).focus();
      return;
    }
    const ir = e.target.closest('[data-ir]');
    if (ir) { const h = document.getElementById(ir.dataset.ir); h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); }
  });

  // ---------- Guia dos sacramentos ----------
  // Os guias vêm de dados/sacramentos.js: como se preparar e como acontece cada sacramento,
  // em blocos de passos, listas e diálogos, com links para as orações e para o Catecismo.
  const SACRAMENTOS = window.SACRAMENTOS || [];
  function blocoSacramento(b) {
    let h = `<section class="sac-bloco"><h2>${escHtml(b.t)}</h2>`;
    if (b.passos) h += '<ol class="sac-passos">' + b.passos.map(([n, t]) => `<li><h3>${escHtml(n)}</h3><p>${escHtml(t)}</p></li>`).join('') + '</ol>';
    if (b.lista) h += '<ul class="sac-lista">' + b.lista.map((t) => `<li>${escHtml(t)}</li>`).join('') + '</ul>';
    if (b.falas) h += '<dl class="missa-falas sac-falas">' + b.falas.map(([q, t]) => `<div class="fala-${q}"><dt><b class="missa-quem quem-${q}" aria-label="${QUEM[q]}">${q === 'P' ? 'S' : q}</b></dt><dd>${escHtml(t)}</dd></div>`).join('') + '</dl>';
    if (b.texto) h += `<p>${escHtml(b.texto)}</p>`;
    return h + '</section>';
  }
  function mostrarSacramentos(id) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-sacramentos');
    $('#titulo-tela').textContent = 'Sacramentos';
    $('#menu-oracoes').removeAttribute('aria-current');
    const el = $('#ora-sacramentos');
    const s = SACRAMENTOS.find((x) => x.id === id);
    if (!s) {
      el.innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Guia dos sacramentos</h1>'
        + '<p class="ora-desc">Os sete sinais do amor de Deus que Jesus confiou à Igreja: como se preparar, como acontece cada celebração e o que dizer. Comece pela Confissão, com o passo a passo para se confessar.</p>'
        + '<section class="ora-cat"><ul>'
        + SACRAMENTOS.map((x) => `<li><a href="#/sacramentos/${x.id}"><span>${escHtml(x.nome)}<small class="cat-cic">${escHtml(x.sub)}</small></span>${SETA_ORACAO}</a></li>`).join('')
        + '</ul></section>'
        + '<p class="cat-nota">Documentos, cursos e idades mínimas mudam de uma diocese para outra: confirme sempre na secretaria da sua paróquia.</p>';
      document.title = 'Guia dos sacramentos';
    } else {
      const links = [...s.links, ['Entender melhor no Catecismo', `#/catecismo/${s.cat}`]];
      el.innerHTML = '<a class="ora-voltar" href="#/sacramentos">← Sacramentos</a>'
        + `<p class="sobrelinha">${escHtml(s.sub)}</p><h1>${escHtml(s.nome)}</h1><p class="ora-desc">${escHtml(s.intro)}</p>`
        + s.blocos.map(blocoSacramento).join('')
        + '<nav class="sac-links" aria-label="Veja também">' + links.map(([t, h]) => `<a class="btn-secundario" href="${h}">${escHtml(t)} →</a>`).join('') + '</nav>'
        + '<p class="cat-nota">Documentos, cursos e idades mínimas mudam de uma diocese para outra: confirme sempre na secretaria da sua paróquia.</p>';
      document.title = s.nome + ' · Sacramentos';
    }
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = s ? s.nome : 'Guia dos sacramentos'; $('#oracoes').focus({ preventScroll: true }); }
  }

  // ---------- Quiz (bíblico e da catequese) ----------
  // Um só motor para as duas telas: as opções são embaralhadas a cada pergunta, a resposta certa
  // aparece com a explicação e o link para o versículo. O recorde do quiz bíblico fica só no aparelho.
  const QUIZ = window.QUIZ || [];
  const QUIZ_RODADA = 10;
  const embaralhar = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const partesRef = (ref) => { const m = /^(\S+) (\d+):(\d+)$/.exec(ref); return { id: m[1], c: +m[2], v: +m[3] }; };
  const nomeRef = (ref) => { const r = partesRef(ref); return `${r.id === 'PSA' ? 'Salmo' : POR_ID[r.id].nome} ${r.c},${r.v}`; };
  const linkRef = (ref) => { const r = partesRef(ref); return `#/${r.id}/${r.c}/${r.v}`; };
  const jogos = {}; // estado de cada quiz aberto, pela id do elemento
  function novoQuiz(el, perguntas, opcoes) {
    jogos[el.id] = { perguntas: perguntas.map((q) => ({ ...q, ordem: embaralhar(q.o.map((_, i) => i)) })), i: 0, acertos: 0, opcoes };
    desenharQuiz(el);
  }
  function desenharQuiz(el, foco) {
    const j = jogos[el.id];
    if (j.i >= j.perguntas.length) {
      const n = j.perguntas.length;
      const msg = j.acertos === n ? 'Perfeito! Você acertou todas!' : j.acertos >= n * 0.7 ? 'Muito bem!' : j.acertos >= n * 0.4 ? 'Bom trabalho! Continue lendo a Bíblia.' : 'Que tal tentar de novo? A Bíblia está cheia de histórias para descobrir.';
      const extra = j.opcoes.aoTerminar ? j.opcoes.aoTerminar(j.acertos, n) : '';
      el.innerHTML = `<div class="quiz-fim" tabindex="-1"><p class="quiz-placar"><strong>${j.acertos}</strong> de ${n}</p><p class="quiz-msg">${msg}</p>${extra}`
        + `<button type="button" class="btn-primario" data-quiz="denovo">${escHtml(j.opcoes.denovo || 'Jogar de novo')}</button></div>`;
      anunciar(`Fim do quiz: ${j.acertos} de ${n} acertos.`);
      el.querySelector('.quiz-fim').focus();
      return;
    }
    const q = j.perguntas[j.i];
    const respondida = q.escolha !== undefined;
    let h = `<div class="quiz-topo"><span>Pergunta ${j.i + 1} de ${j.perguntas.length}</span><span>${j.acertos} ${j.acertos === 1 ? 'acerto' : 'acertos'}</span></div>`
      + `<div class="quiz-barra" aria-hidden="true"><span style="width:${(j.i / j.perguntas.length) * 100}%"></span></div>`
      + `<p class="quiz-pergunta" id="${el.id}-p" tabindex="-1">${escHtml(q.p)}</p><div class="quiz-opcoes" role="group" aria-labelledby="${el.id}-p">`;
    q.ordem.forEach((k) => {
      let cls = '';
      if (respondida) cls = k === q.c ? ' certa' : k === q.escolha ? ' errada' : '';
      const marca = respondida && k === q.c ? '<span class="so-leitor"> (resposta certa)</span>' : respondida && k === q.escolha ? '<span class="so-leitor"> (sua resposta)</span>' : '';
      h += `<button type="button" class="quiz-opcao${cls}" data-quiz-op="${k}"${respondida ? ' aria-disabled="true"' : ''}>${escHtml(q.o[k])}${marca}</button>`;
    });
    h += '</div>';
    if (respondida) {
      const certo = q.escolha === q.c;
      h += `<div class="quiz-retorno ${certo ? 'ok' : 'nao'}" tabindex="-1"><p><strong>${certo ? 'Acertou!' : 'Não foi dessa vez.'}</strong> ${certo ? '' : 'A resposta é: ' + escHtml(q.o[q.c]) + '.'}</p>`
        + (q.exp ? `<p>${escHtml(q.exp)}</p>` : '')
        + `<a href="${linkRef(q.ref)}">Ler em ${escHtml(nomeRef(q.ref))} →</a></div>`
        + `<button type="button" class="btn-primario quiz-proxima" data-quiz="proxima">${j.i + 1 < j.perguntas.length ? 'Próxima pergunta' : 'Ver resultado'}</button>`;
    }
    el.innerHTML = h;
    if (foco === 'retorno') el.querySelector('.quiz-retorno').focus();
    else if (foco === 'pergunta') el.querySelector('.quiz-pergunta').focus();
  }
  function cliqueQuiz(e, el) {
    const j = jogos[el.id];
    if (!j) return false;
    const op = e.target.closest('[data-quiz-op]');
    if (op && el.contains(op)) {
      const q = j.perguntas[j.i];
      if (q.escolha !== undefined) return true;
      q.escolha = Number(op.dataset.quizOp);
      if (q.escolha === q.c) j.acertos++;
      desenharQuiz(el, 'retorno');
      return true;
    }
    const b = e.target.closest('[data-quiz]');
    if (b && el.contains(b)) {
      if (b.dataset.quiz === 'proxima') { j.i++; desenharQuiz(el, 'pergunta'); } else if (b.dataset.quiz === 'denovo') j.opcoes.reiniciar();
      return true;
    }
    return false;
  }
  function rodadaBiblica() { novoQuiz($('#quiz-jogo'), embaralhar(QUIZ).slice(0, QUIZ_RODADA), { aoTerminar: fimBiblico, reiniciar: rodadaBiblica }); $('#quiz-jogo .quiz-pergunta').focus(); }
  function fimBiblico(acertos, n) {
    const antes = ler('quizRecorde', 0);
    if (acertos > antes) guardarLocal('quizRecorde', acertos);
    return acertos > antes && antes > 0 ? '<p class="quiz-recorde">Novo recorde!</p>' : `<p class="quiz-recorde">Seu recorde: ${Math.max(antes, acertos)} de ${n}</p>`;
  }
  function mostrarQuiz() {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-quiz');
    $('#titulo-tela').textContent = 'Quiz bíblico';
    $('#menu-oracoes').removeAttribute('aria-current');
    const rec = ler('quizRecorde', 0);
    $('#ora-quiz').innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Quiz bíblico</h1>'
      + `<p class="ora-desc">Teste o que você sabe da Bíblia: cada rodada tem ${QUIZ_RODADA} perguntas sorteadas entre ${QUIZ.length}, do Gênesis ao Apocalipse. Depois de responder, veja a explicação e leia o versículo.</p>`
      + `<div id="quiz-jogo" class="quiz via-cartao"><p class="quiz-recorde">${rec ? `Seu recorde: ${rec} de ${QUIZ_RODADA}` : 'Pronto para começar?'}</p><button type="button" class="btn-primario" data-quiz-iniciar>Começar</button></div>`
      + '<p class="cat-nota">Para as crianças, há perguntas mais fáceis em cada lição da <a href="#/catequese">Catequese infantil</a>.</p>';
    delete jogos['quiz-jogo'];
    document.title = 'Quiz bíblico';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Quiz bíblico'; $('#oracoes').focus({ preventScroll: true }); }
  }
  $('#ora-quiz').addEventListener('click', (e) => {
    if (e.target.closest('[data-quiz-iniciar]')) { rodadaBiblica(); return; }
    const el = $('#quiz-jogo');
    if (el) cliqueQuiz(e, el);
  });

  // ---------- Catequese infantil ----------
  // Lições de dados/catequese.js para ler com as crianças: história, mensagem, oração, conversa
  // em família e três perguntas. As lições concluídas ficam marcadas só neste aparelho.
  const CATEQUESE = window.CATEQUESE || [];
  function mostrarCatequese(id) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-catequese');
    $('#titulo-tela').textContent = 'Catequese';
    $('#menu-oracoes').removeAttribute('aria-current');
    const el = $('#ora-catequese');
    const feitas = ler('catequeseFeitas', []);
    const i = CATEQUESE.findIndex((x) => x.id === id);
    delete jogos['cq-quiz'];
    if (i < 0) {
      const n = CATEQUESE.filter((x) => feitas.includes(x.id)).length;
      el.innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Catequese infantil</h1>'
        + '<p class="ora-desc">Histórias da Bíblia e da fé para ler com as crianças. Cada lição tem uma mensagem para lembrar, uma oração simples, uma pergunta para conversar em família e três perguntinhas.</p>'
        + (n ? `<p class="cq-progresso">${n} de ${CATEQUESE.length} lições concluídas</p>` : '')
        + '<section class="ora-cat"><ul>'
        + CATEQUESE.map((x, k) => {
          const ok = feitas.includes(x.id);
          return `<li><a href="#/catequese/${x.id}"><span class="cq-n${ok ? ' feita' : ''}" aria-hidden="true">${ok ? '✓' : k + 1}</span><span>${escHtml(x.titulo)}${ok ? '<span class="so-leitor"> (concluída)</span>' : ''}</span>${SETA_ORACAO}</a></li>`;
        }).join('')
        + '</ul></section>'
        + '<p class="cat-nota">Dica: leia a história em voz alta, deixe a criança fazer perguntas e termine rezando juntos. O botão “Ouvir” lê a história no celular.</p>';
      document.title = 'Catequese infantil';
    } else {
      const l = CATEQUESE[i];
      const ant = CATEQUESE[i - 1], prox = CATEQUESE[i + 1];
      el.innerHTML = '<a class="ora-voltar" href="#/catequese">← Lições</a>'
        + `<p class="sobrelinha">Lição ${i + 1} de ${CATEQUESE.length}</p><h1>${escHtml(l.titulo)}</h1>`
        + `<div class="cq-acoes">${botaoOuvir('#cq-historia', l.titulo)}<a class="btn-secundario" href="${linkRef(l.ref)}">Ler na Bíblia: ${escHtml(nomeRef(l.ref))}</a></div>`
        + `<div id="cq-historia" class="cq-historia">${l.historia.map((p) => `<p>${escHtml(p)}</p>`).join('')}</div>`
        + `<section class="cq-caixa cq-lembrar"><h2>Para lembrar</h2><p>${escHtml(l.lembrar)}</p></section>`
        + `<section class="cq-caixa cq-rezar"><h2>Vamos rezar</h2><p>${escHtml(l.oracao)}</p></section>`
        + `<section class="cq-caixa cq-conversa"><h2>Para conversar em família</h2><p>${escHtml(l.conversa)}</p></section>`
        + '<section class="cq-quiz-sec"><h2>Vamos ver se você entendeu?</h2>'
        + `<div id="cq-quiz" class="quiz via-cartao"><button type="button" class="btn-primario" data-cq-iniciar>Responder ${l.quiz.length} perguntas</button></div></section>`
        + '<nav class="cq-nav" aria-label="Outras lições">'
        + (ant ? `<a href="#/catequese/${ant.id}">← ${escHtml(ant.titulo)}</a>` : '<span></span>')
        + (prox ? `<a href="#/catequese/${prox.id}">${escHtml(prox.titulo)} →</a>` : '')
        + '</nav>';
      document.title = l.titulo + ' · Catequese';
    }
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = i < 0 ? 'Catequese infantil' : CATEQUESE[i].titulo; $('#oracoes').focus({ preventScroll: true }); }
  }
  function quizCatequese() {
    const l = CATEQUESE.find((x) => location.hash === '#/catequese/' + x.id);
    if (!l) return;
    novoQuiz($('#cq-quiz'), l.quiz, {
      denovo: 'Responder de novo',
      reiniciar: quizCatequese,
      aoTerminar: () => {
        const feitas = ler('catequeseFeitas', []);
        if (!feitas.includes(l.id)) guardarLocal('catequeseFeitas', [...feitas, l.id]);
        const k = CATEQUESE.indexOf(l);
        return '<p class="quiz-recorde">Lição concluída!</p>' + (CATEQUESE[k + 1] ? `<p><a href="#/catequese/${CATEQUESE[k + 1].id}">Próxima lição: ${escHtml(CATEQUESE[k + 1].titulo)} →</a></p>` : '');
      },
    });
    $('#cq-quiz .quiz-pergunta').focus();
  }
  $('#ora-catequese').addEventListener('click', (e) => {
    if (e.target.closest('[data-cq-iniciar]')) { quizCatequese(); return; }
    const el = $('#cq-quiz');
    if (el) cliqueQuiz(e, el);
  });

  // ---------- Catecismo ----------
  // Os temas vêm de dados/catecismo.js: resumos e perguntas e respostas escritos para o aplicativo,
  // com os parágrafos do Catecismo da Igreja Católica e o link para o texto oficial.
  const CATECISMO = window.CATECISMO || [];
  const CAT_TEMAS = CATECISMO.flatMap((p, ip) => p.temas.map((t) => ({ ...t, parte: p.parte, ip })));
  const CAT_OFICIAL = 'https://www.vatican.va/archive/cathechism_po/index_new/';
  const catBusca = CAT_TEMAS.map((t) => semAcento([t.titulo, t.resumo, ...t.qa.flat()].join(' ')));
  let catModo = ler('catModo', 'resumo') === 'qa' ? 'qa' : 'resumo';
  const paragrafosCat = (txt) => txt.split('\n\n').map((p) => `<p>${escHtml(p)}</p>`).join('');
  function listaTemasCat(filtro) {
    const f = semAcento(filtro.trim());
    if (!f) {
      return CATECISMO.map((p, ip) => `<section class="ora-cat"><h2>${ip + 1}. ${escHtml(p.parte)}</h2><p class="cat-parte-desc">${escHtml(p.desc)}</p><ul>`
        + p.temas.map((t) => `<li><a href="#/catecismo/${t.id}"><span>${escHtml(t.titulo)}<small class="cat-cic">§ ${escHtml(t.cic)}</small></span>${SETA_ORACAO}</a></li>`).join('')
        + '</ul></section>').join('');
    }
    const termos = f.split(/\s+/).filter(Boolean);
    const achados = CAT_TEMAS.filter((t, i) => termos.every((x) => catBusca[i].includes(x)));
    const noTitulo = (t) => termos.every((x) => semAcento(t.titulo).includes(x));
    achados.sort((a, b) => noTitulo(b) - noTitulo(a)); // os temas com a palavra no título vêm primeiro
    if (!achados.length) return `<p class="aviso">Nenhum tema encontrado para “${escHtml(filtro.trim())}”.</p>`;
    return `<section class="ora-cat"><h2>${achados.length} ${achados.length === 1 ? 'tema encontrado' : 'temas encontrados'}</h2><ul>`
      + achados.map((t) => {
        const q = t.qa.find(([p, r]) => termos.every((x) => semAcento(p + ' ' + r).includes(x)));
        return `<li><a href="#/catecismo/${t.id}${q ? '?qa' : ''}"><span>${escHtml(t.titulo)}<small class="cat-cic">${q ? escHtml(q[0]) : escHtml(t.parte)}</small></span>${SETA_ORACAO}</a></li>`;
      }).join('') + '</ul></section>';
  }
  function mostrarCatecismo(id, pedeQa) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-catecismo');
    $('#titulo-tela').textContent = 'Catecismo';
    $('#menu-oracoes').removeAttribute('aria-current');
    const el = $('#ora-catecismo');
    const i = CAT_TEMAS.findIndex((t) => t.id === id);
    if (i < 0) {
      const filtroAntes = $('#cat-filtro') ? $('#cat-filtro').value : '';
      el.innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Catecismo</h1>'
        + `<p class="ora-desc">A fé da Igreja em ${CAT_TEMAS.length} temas, nas quatro partes do Catecismo da Igreja Católica. Cada tema tem um resumo e perguntas e respostas, com os números dos parágrafos para consultar o texto oficial.</p>`
        + '<label class="so-leitor" for="cat-filtro">Buscar no Catecismo</label><input id="cat-filtro" class="ora-filtro" type="search" placeholder="Buscar tema ou palavra…" autocomplete="off">'
        + `<div id="cat-lista">${listaTemasCat(filtroAntes)}</div>`
        + `<p class="cat-nota">Os resumos e as perguntas foram escritos para este aplicativo com base no Catecismo e não substituem o texto oficial, que pode ser lido no <a href="${CAT_OFICIAL}prima-pagina-cic_po.html" target="_blank" rel="noopener">site do Vaticano</a>.</p>`;
      const campo = $('#cat-filtro');
      campo.value = filtroAntes;
      campo.addEventListener('input', () => { $('#cat-lista').innerHTML = listaTemasCat(campo.value); });
      document.title = 'Catecismo';
      window.scrollTo(0, 0);
      if (!primeira) { $('#anuncio').textContent = 'Catecismo'; $('#oracoes').focus({ preventScroll: true }); }
      return;
    }
    if (pedeQa) catModo = 'qa';
    const t = CAT_TEMAS[i], ant = CAT_TEMAS[i - 1], prox = CAT_TEMAS[i + 1];
    const corpo = catModo === 'resumo'
      ? `<div id="cat-corpo" class="cat-resumo">${paragrafosCat(t.resumo)}</div>`
      : '<div class="cat-qa-topo"><button type="button" class="btn-texto" data-cat="abrir">Mostrar todas as respostas</button></div>'
        + `<div id="cat-corpo" class="cat-qa">${t.qa.map(([p, r], n) => `<details><summary><span class="cat-qn">${n + 1}</span><span>${escHtml(p)}</span></summary><p>${escHtml(r)}</p></details>`).join('')}</div>`;
    el.innerHTML = '<a class="ora-voltar" href="#/catecismo">← Catecismo</a>'
      + `<div class="via-cartao cat-tema"><p class="sobrelinha">${t.ip + 1}ª parte · ${escHtml(t.parte)}</p><h1>${escHtml(t.titulo)}</h1>`
      + `<p class="cat-cic-grande">Catecismo, § ${escHtml(t.cic)}</p>`
      + '<div class="anot-abas cat-abas" role="tablist" aria-label="Forma de leitura">'
      + `<button type="button" role="tab" aria-selected="${catModo === 'resumo'}" data-modo="resumo">Resumo</button>`
      + `<button type="button" role="tab" aria-selected="${catModo === 'qa'}" data-modo="qa">Perguntas<span class="cat-longo"> e respostas</span> <span>${t.qa.length}</span></button></div>`
      + corpo
      + `<div class="cat-rodape">${catModo === 'resumo' ? botaoOuvir('#cat-corpo', t.titulo) : ''}<a class="btn-secundario" href="${CAT_OFICIAL}${t.pag}" target="_blank" rel="noopener">Ler no texto oficial ↗</a></div></div>`
      + '<nav class="cat-nav" aria-label="Outros temas">'
      + (ant ? `<a class="btn-secundario" href="#/catecismo/${ant.id}"><small>← Anterior</small><span>${escHtml(ant.titulo)}</span></a>` : '<span></span>')
      + (prox ? `<a class="btn-secundario" href="#/catecismo/${prox.id}"><small>Próximo →</small><span>${escHtml(prox.titulo)}</span></a>` : '<span></span>')
      + '</nav>';
    document.title = `${t.titulo} · Catecismo`;
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = t.titulo; $('#oracoes').focus({ preventScroll: true }); }
  }
  $('#ora-catecismo').addEventListener('click', (e) => {
    const m = e.target.closest('[data-modo]');
    if (m) {
      catModo = m.dataset.modo;
      guardarLocal('catModo', catModo);
      const id = /^#\/catecismo\/([a-z0-9-]+)/.exec(location.hash)?.[1];
      if (location.hash.includes('?qa')) history.replaceState(null, '', `#/catecismo/${id}`);
      mostrarCatecismo(id);
      $(`#ora-catecismo [data-modo="${catModo}"]`).focus();
      return;
    }
    const b = e.target.closest('[data-cat="abrir"]');
    if (b) {
      const ds = [...document.querySelectorAll('#cat-corpo details')];
      const abrir = ds.some((d) => !d.open);
      ds.forEach((d) => { d.open = abrir; });
      b.textContent = abrir ? 'Esconder as respostas' : 'Mostrar todas as respostas';
    }
  });

  // ---------- Minhas marcações e anotações ----------
  const posVers = (k) => { const [id, c, v] = k.split('.'); return [POR_ID[id] ? POR_ID[id].pos : 999, Number(c), Number(v)]; };
  const ordemVers = (a, b) => { const x = posVers(a), y = posVers(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };
  const refCurta = (id, c, v1, v2) => `${id === 'PSA' ? 'Sl' : POR_ID[id].abrev} ${c},${v1}${v2 > v1 ? '-' + v2 : ''}`;
  let anotAba = 'notas', anotCor = '';
  // Versículos marcados seguidos, na mesma cor, viram um item só (Jo 3,16-18).
  function gruposMarcas() {
    const chaves = Object.keys(marcas).filter((k) => CORES_MARCA.includes(marcas[k]) && POR_ID[k.split('.')[0]]).sort(ordemVers);
    const grupos = [];
    for (const k of chaves) {
      const [id, c, v] = k.split('.'), u = grupos[grupos.length - 1];
      if (u && u.id === id && u.c === Number(c) && u.v2 === Number(v) - 1 && u.cor === marcas[k]) u.v2 = Number(v);
      else grupos.push({ id, c: Number(c), v1: Number(v), v2: Number(v), cor: marcas[k] });
    }
    return grupos;
  }
  async function mostrarAnotacoes() {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-anotacoes');
    $('#titulo-tela').textContent = 'Marcações e anotações';
    $('#menu-oracoes').removeAttribute('aria-current');
    $('#menu-biblia').setAttribute('aria-current', 'page');
    document.title = 'Marcações e anotações';
    const el = $('#ora-anotacoes');
    const chavesNotas = Object.keys(notas).filter((k) => notas[k] && notas[k].t && POR_ID[k.split('.')[0]]).sort(ordemVers);
    const grupos = gruposMarcas();
    const contaCor = Object.fromEntries(CORES_MARCA.map((c) => [c, grupos.filter((g) => g.cor === c).length]));
    if (anotCor && !contaCor[anotCor]) anotCor = '';
    const visiveis = grupos.filter((g) => !anotCor || g.cor === anotCor);
    let html = '<a class="ora-voltar" href="#/biblia">← Bíblia</a><h1>Marcações e anotações</h1>'
      + '<p class="ora-desc">Para marcar ou anotar, toque num versículo durante a leitura e escolha “Marcar” ou “Anotar”.'
      + (usuario ? ' Tudo fica guardado na sua conta.' : ' Tudo fica guardado neste aparelho; entre na sua conta para levar a outros aparelhos.') + '</p>'
      + '<div class="anot-abas" role="tablist" aria-label="Mostrar">'
      + `<button type="button" role="tab" id="anot-aba-notas" aria-controls="anot-lista" aria-selected="${anotAba === 'notas'}" data-aba="notas">Anotações <span>${chavesNotas.length}</span></button>`
      + `<button type="button" role="tab" id="anot-aba-marcas" aria-controls="anot-lista" aria-selected="${anotAba === 'marcas'}" data-aba="marcas">Marcações <span>${grupos.length}</span></button></div>`;
    if (anotAba === 'marcas' && grupos.length) {
      html += '<div class="anot-cores" role="group" aria-label="Filtrar por cor">'
        + `<button type="button" data-filtro="" aria-pressed="${!anotCor}">Todas</button>`
        + CORES_MARCA.filter((c) => contaCor[c]).map((c) => `<button type="button" data-filtro="${c}" aria-pressed="${anotCor === c}"><span class="cor-marca cor-${c}" aria-hidden="true"></span>${NOME_MARCA[c]} <small>${contaCor[c]}</small></button>`).join('')
        + '</div>';
    }
    html += `<div id="anot-lista" role="tabpanel" aria-labelledby="anot-aba-${anotAba}">`;
    const vazio = anotAba === 'notas' ? !chavesNotas.length : !grupos.length;
    if (vazio) {
      html += `<p class="anot-vazio">${anotAba === 'notas' ? 'Nenhuma anotação ainda.' : 'Nenhuma marcação ainda.'} Abra a Bíblia, toque num versículo e use “${anotAba === 'notas' ? 'Anotar' : 'Marcar'}”.</p>`;
    } else {
      html += '<ul class="anot-itens">';
      if (anotAba === 'notas') {
        for (const k of chavesNotas) {
          const [id, c, v] = k.split('.'), nt = notas[k];
          html += `<li><a href="#/${id}/${c}/${v}"><span class="anot-topo"><strong>${escHtml(refCurta(id, c, Number(v), nt.ate || 0))}</strong>${nt.em ? `<small>${escHtml(dataBr(new Date(nt.em)))}</small>` : ''}</span>`
            + `<span class="anot-nota">${escHtml(nt.t)}</span><span class="anot-texto" data-vers="${id} ${c} ${v} ${nt.ate || v}"></span></a></li>`;
        }
      } else {
        for (const g of visiveis) {
          html += `<li><a href="#/${g.id}/${g.c}/${g.v1}"><span class="anot-topo"><strong><span class="cor-marca cor-${g.cor}" role="img" aria-label="${NOME_MARCA[g.cor]}"></span>${escHtml(refCurta(g.id, g.c, g.v1, g.v2))}</strong></span>`
            + `<span class="anot-texto" data-vers="${g.id} ${g.c} ${g.v1} ${g.v2}"></span></a></li>`;
        }
      }
      html += '</ul>';
    }
    el.innerHTML = html + '</div>';
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = 'Marcações e anotações'; $('#oracoes').focus({ preventScroll: true }); }
    // O texto dos versículos vem do índice da busca (baixado uma vez só).
    const alvos = el.querySelectorAll('[data-vers]');
    if (!alvos.length) return;
    let base;
    try { base = await carregarBusca(); } catch { return; }
    const mapa = new Map();
    for (const r of base) mapa.set(`${r.id} ${r.cap} ${r.v}`, r.texto);
    alvos.forEach((s) => {
      const [id, c, v1, v2] = s.dataset.vers.split(' ');
      const partes = [];
      for (let v = Number(v1); v <= Number(v2); v++) { const t = mapa.get(`${id} ${c} ${v}`); if (t) partes.push(t); }
      s.textContent = partes.join(' ');
    });
  }
  $('#ora-anotacoes').addEventListener('click', (e) => {
    const aba = e.target.closest('[data-aba]');
    if (aba) { anotAba = aba.dataset.aba; mostrarAnotacoes().then(() => $(`#anot-aba-${anotAba}`).focus()); return; }
    const f = e.target.closest('[data-filtro]');
    if (f) { anotCor = f.dataset.filtro; mostrarAnotacoes().then(() => $(`#ora-anotacoes [data-filtro="${anotCor}"]`)?.focus()); }
  });

  // ---------- Planos de leitura ----------
  // Os dias de cada plano vêm de dados/planos.js (gerado por ferramentas/gerar-planos.mjs).
  // O progresso fica em 'planos' = { ano: { inicio: 'AAAA-MM-DD', feitos: [1, 2, …] }, … }, sincronizado com a conta.
  const PLANOS = window.PLANOS || {};
  let planoLendo = null; // { plano, dia }: a leitura aberta a partir de um plano
  const lerPlanos = () => { const p = ler('planos', {}); return p && typeof p === 'object' ? p : {}; };
  const estadoPlano = (k) => { const e = lerPlanos()[k]; return e && e.inicio ? { inicio: e.inicio, feitos: new Set(e.feitos || []) } : null; };
  function guardarPlano(k, e) {
    const todos = lerPlanos();
    if (e) todos[k] = { inicio: e.inicio, feitos: [...e.feitos].sort((a, b) => a - b) }; else delete todos[k];
    guardar('planos', todos);
  }
  const diaDoPlano = (e) => { // em que dia do plano estamos hoje (1 = o dia em que começou)
    const [a, m, d] = e.inicio.split('-').map(Number), h = new Date();
    return Math.floor((Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) - Date.UTC(a, m - 1, d)) / 864e5) + 1;
  };
  const dataDoDia = (e, n) => { const [a, m, d] = e.inicio.split('-').map(Number); return new Date(a, m - 1, d + n - 1); };
  // "MAT 5:27-6:4" → { id, c1, v1, c2, v2 } (v1/v2 nulos quando são capítulos inteiros)
  function lerTrecho(t) {
    const [id, r] = t.split(' ');
    const m = /^(\d+)(?::(\d+))?(?:-(\d+)(?::(\d+))?)?$/.exec(r);
    const c1 = Number(m[1]);
    if (!m[2]) return { id, c1, c2: m[3] ? Number(m[3]) : c1, v1: null, v2: null };
    if (m[4]) return { id, c1, v1: Number(m[2]), c2: Number(m[3]), v2: Number(m[4]) };
    return { id, c1, v1: Number(m[2]), c2: c1, v2: m[3] ? Number(m[3]) : Number(m[2]) };
  }
  function nomeTrecho(t, curto) {
    const x = lerTrecho(t), l = POR_ID[x.id];
    const nome = curto ? l.abrev : x.id === 'PSA' ? (x.c1 === x.c2 && !x.v1 ? 'Salmo' : 'Salmos') : l.nome;
    if (!x.v1) return `${nome} ${x.c1}${x.c2 !== x.c1 ? '–' + x.c2 : ''}`;
    if (x.c1 === x.c2) return `${nome} ${x.c1},${x.v1}${x.v2 !== x.v1 ? '-' + x.v2 : ''}`;
    return `${nome} ${x.c1},${x.v1}–${x.c2},${x.v2}`;
  }
  const linkTrecho = (t) => { const x = lerTrecho(t); return `#/${x.id}/${x.c1}${x.v1 ? '/' + x.v1 : ''}`; };
  const capsDoDia = (k, n) => PLANOS[k].dias[n - 1].flatMap((t) => { const x = lerTrecho(t); const r = []; for (let c = x.c1; c <= x.c2; c++) r.push(`${x.id}.${c}`); return r; });
  function resumoPlano(k) {
    const p = PLANOS[k], e = estadoPlano(k);
    if (!e) return { iniciado: false, texto: `${p.dias.length} dias · não iniciado` };
    const total = p.dias.length, lidos = e.feitos.size, pct = Math.round((lidos / total) * 100);
    const hoje = Math.min(Math.max(diaDoPlano(e), 1), total);
    let atraso = 0;
    for (let n = 1; n <= hoje; n++) if (!e.feitos.has(n)) atraso++;
    const situacao = lidos === total ? 'Plano concluído!' : atraso <= 1 ? 'Em dia' : `${atraso} dias de leitura pendentes`;
    return { iniciado: true, lidos, total, pct, hoje, atraso, situacao, texto: `${lidos} de ${total} dias · ${pct}%` };
  }
  const barraPlano = (pct) => `<span class="plano-barra" aria-hidden="true"><span style="width:${pct}%"></span></span>`;
  function proximoDia(k) {
    const e = estadoPlano(k), total = PLANOS[k].dias.length;
    if (!e) return 1;
    for (let n = 1; n <= total; n++) if (!e.feitos.has(n)) return n;
    return total;
  }
  function mostrarPlanos(k, dia) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-planos');
    $('#titulo-tela').textContent = 'Planos de leitura';
    $('#menu-oracoes').removeAttribute('aria-current');
    $('#menu-biblia').setAttribute('aria-current', 'page');
    const el = $('#ora-planos');
    const p = PLANOS[k];
    if (!p) {
      let html = '<a class="ora-voltar" href="#/">← Início</a><h1>Planos de leitura</h1>'
        + '<p class="ora-desc">Leia a Palavra de Deus um pouco a cada dia e acompanhe o seu progresso.'
        + (usuario ? ' O progresso fica guardado na sua conta.' : ' O progresso fica guardado neste aparelho; entre na sua conta para levá-lo a outros aparelhos.') + '</p><ul class="planos-lista">';
      for (const [chave, pl] of Object.entries(PLANOS)) {
        const r = resumoPlano(chave);
        html += `<li><a class="plano-cartao" href="#/planos/${chave}"><strong>${escHtml(pl.nome)}</strong><span class="plano-desc">${escHtml(pl.desc)}</span>`
          + (r.iniciado ? `${barraPlano(r.pct)}<span class="plano-info">${escHtml(r.texto)} · ${escHtml(r.situacao)}</span>` : `<span class="plano-info">${pl.dias.length} dias · toque para começar</span>`)
          + `${SETA_ORACAO}</a></li>`;
      }
      el.innerHTML = html + '</ul>';
      document.title = 'Planos de leitura';
      window.scrollTo(0, 0);
      if (!primeira) { $('#anuncio').textContent = 'Planos de leitura'; $('#oracoes').focus({ preventScroll: true }); }
      return;
    }
    const e = estadoPlano(k), total = p.dias.length, r = resumoPlano(k);
    let n = Number(dia);
    const diaPedido = n >= 1 && n <= total;
    if (!diaPedido) n = proximoDia(k);
    const lido = !!(e && e.feitos.has(n));
    let html = '<a class="ora-voltar" href="#/planos">← Planos de leitura</a>'
      + `<h1>${escHtml(p.nome)}</h1><p class="ora-desc">${escHtml(p.desc)}</p>`;
    if (!e) {
      html += '<div class="via-cartao plano-comecar"><p>Comece hoje e leia um trecho por dia. Se atrasar, é só continuar de onde parou.</p>'
        + '<button type="button" class="btn-primario" data-plano-acao="comecar">Começar hoje</button></div>';
    } else {
      html += `<div class="plano-progresso">${barraPlano(r.pct)}<p><strong>${r.lidos} de ${total} dias lidos (${r.pct}%)</strong>`
        + `<span>Começou em ${escHtml(dataBr(dataDoDia(e, 1)))} · ${escHtml(r.situacao)}</span></p></div>`;
    }
    html += `<section class="via-cartao plano-dia" aria-labelledby="plano-dia-h"><p class="sobrelinha">${e ? `Previsto para ${escHtml(dataBr(dataDoDia(e, n)))}` : 'Primeira leitura'}${e && n === r.hoje && !lido ? ' · hoje' : ''}</p>`
      + `<h2 id="plano-dia-h" tabindex="-1">Dia ${n}${lido ? ' <span class="plano-ok">✓ lido</span>' : ''}</h2><ul class="plano-trechos">`
      + p.dias[n - 1].map((t) => `<li><a href="${linkTrecho(t)}" data-plano-ler="${n}">${escHtml(nomeTrecho(t))}${SETA_ORACAO}</a></li>`).join('') + '</ul>'
      + (e ? `<button type="button" class="${lido ? 'btn-secundario' : 'btn-primario'} plano-marcar" data-plano-acao="marcar" data-dia="${n}" aria-pressed="${lido}">${lido ? '✓ Lido · desmarcar' : 'Marcar como lido'}</button>` : '')
      + '<div class="plano-nav">'
      + (n > 1 ? `<a class="btn-secundario" href="#/planos/${k}/${n - 1}" aria-label="Dia anterior: dia ${n - 1}">← Dia ${n - 1}</a>` : '<span></span>')
      + (n < total ? `<a class="btn-secundario" href="#/planos/${k}/${n + 1}" aria-label="Dia seguinte: dia ${n + 1}">Dia ${n + 1} →</a>` : '<span></span>')
      + '</div></section>';
    // Todos os dias, em blocos de 30
    html += '<h2 class="plano-todos-h">Todos os dias</h2><div class="plano-blocos">';
    for (let ini = 1; ini <= total; ini += 30) {
      const fim = Math.min(ini + 29, total);
      let feitos = 0, lis = '';
      for (let d = ini; d <= fim; d++) {
        const ok = !!(e && e.feitos.has(d));
        if (ok) feitos++;
        lis += `<li${d === n ? ' class="atual"' : ''}>`
          + (e ? `<input type="checkbox" id="pl-${d}" data-dia="${d}"${ok ? ' checked' : ''} aria-label="Dia ${d} lido">` : '')
          + `<a href="#/planos/${k}/${d}"><span class="plano-n">Dia ${d}</span><span class="plano-t">${escHtml(p.dias[d - 1].map((t) => nomeTrecho(t, true)).join(' · '))}</span></a></li>`;
      }
      html += `<details${n >= ini && n <= fim ? ' open' : ''}><summary>Dias ${ini}–${fim}${e ? ` <span>${feitos}/${fim - ini + 1}</span>` : ''}</summary><ul class="plano-dias">${lis}</ul></details>`;
    }
    html += '</div>';
    if (e) html += '<p class="plano-recomecar"><button type="button" class="btn-texto" data-plano-acao="recomecar">Recomeçar o plano do zero</button></p>';
    el.innerHTML = html;
    el.dataset.plano = k;
    document.title = `${p.nome} · Dia ${n}`;
    if (diaPedido && !primeira) { const h = $('#plano-dia-h'); window.scrollTo(0, 0); h.focus({ preventScroll: true }); $('#anuncio').textContent = `Dia ${n}`; }
    else { window.scrollTo(0, 0); if (!primeira) { $('#anuncio').textContent = p.nome; $('#oracoes').focus({ preventScroll: true }); } }
  }
  function marcarDia(k, n, sim) {
    const e = estadoPlano(k);
    if (!e) return;
    if (sim) e.feitos.add(n); else e.feitos.delete(n);
    guardarPlano(k, e);
  }
  $('#ora-planos').addEventListener('click', (ev) => {
    const k = $('#ora-planos').dataset.plano;
    const leitura = ev.target.closest('[data-plano-ler]');
    if (leitura && k) { planoLendo = { plano: k, dia: Number(leitura.dataset.planoLer) }; return; }
    const b = ev.target.closest('[data-plano-acao]');
    if (!b || !k) return;
    const acao = b.dataset.planoAcao;
    if (acao === 'comecar') { guardarPlano(k, { inicio: dataIso(new Date()), feitos: new Set() }); mostrarPlanos(k, 1); anunciar('Plano iniciado'); }
    if (acao === 'recomecar' && confirm('Recomeçar o plano? O progresso marcado até agora será apagado.')) { guardarPlano(k, null); location.hash = `#/planos/${k}`; mostrarPlanos(k); }
    if (acao === 'marcar') {
      const n = Number(b.dataset.dia), sim = b.getAttribute('aria-pressed') !== 'true';
      marcarDia(k, n, sim);
      const prox = sim ? proximoDia(k) : n;
      if (sim && prox !== n) location.hash = `#/planos/${k}/${prox}`; else mostrarPlanos(k, n);
      anunciar(sim ? `Dia ${n} marcado como lido` : `Dia ${n} desmarcado`);
    }
  });
  $('#ora-planos').addEventListener('change', (ev) => {
    const c = ev.target.closest('input[data-dia]'), k = $('#ora-planos').dataset.plano;
    if (!c || !k) return;
    marcarDia(k, Number(c.dataset.dia), c.checked);
    const r = resumoPlano(k); // atualiza só os números, sem redesenhar a lista (o foco fica no lugar)
    const prog = $('#ora-planos .plano-progresso');
    if (prog) prog.innerHTML = `${barraPlano(r.pct)}<p><strong>${r.lidos} de ${r.total} dias lidos (${r.pct}%)</strong><span>Começou em ${escHtml(dataBr(dataDoDia(estadoPlano(k), 1)))} · ${escHtml(r.situacao)}</span></p>`;
    const det = c.closest('details'), sp = det && det.querySelector('summary span');
    if (sp) sp.textContent = `${det.querySelectorAll('input:checked').length}/${det.querySelectorAll('input').length}`;
    anunciar(c.checked ? `Dia ${c.dataset.dia} lido` : `Dia ${c.dataset.dia} desmarcado`);
  });
  // Na Bíblia: ao abrir uma leitura do plano, uma faixa no fim do capítulo leva de volta e marca o dia.
  function faixaPlano(id, cap) {
    const f = $('#faixa-plano');
    const lp = planoLendo;
    if (!lp || !PLANOS[lp.plano] || !estadoPlano(lp.plano) || !capsDoDia(lp.plano, lp.dia).includes(`${id}.${cap}`)) { f.hidden = true; return; }
    const caps = capsDoDia(lp.plano, lp.dia), ultimo = caps[caps.length - 1] === `${id}.${cap}`;
    const lido = estadoPlano(lp.plano).feitos.has(lp.dia);
    f.innerHTML = `<p><span class="sobrelinha">${escHtml(PLANOS[lp.plano].nome)} · Dia ${lp.dia}</span>`
      + `<span>${escHtml(PLANOS[lp.plano].dias[lp.dia - 1].map((t) => nomeTrecho(t)).join(' · '))}</span></p><div class="faixa-plano-acoes">`
      + (lido ? '<span class="plano-ok">✓ Dia lido</span>' : `<button type="button" class="${ultimo ? 'btn-primario' : 'btn-secundario'}" data-faixa="marcar">Marcar o dia como lido</button>`)
      + `<a class="btn-secundario" href="#/planos/${lp.plano}/${lp.dia}">Voltar ao plano</a></div>`;
    f.hidden = false;
  }
  $('#faixa-plano').addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-faixa="marcar"]') || !planoLendo) return;
    marcarDia(planoLendo.plano, planoLendo.dia, true);
    anunciar(`Dia ${planoLendo.dia} marcado como lido`);
    location.hash = `#/planos/${planoLendo.plano}/${proximoDia(planoLendo.plano)}`;
  });
  function cartaoPlanos() {
    const ativos = Object.keys(PLANOS).filter((k) => estadoPlano(k));
    const sub = $('#cartao-planos-sub');
    if (!sub) return;
    if (!ativos.length) { sub.textContent = 'Bíblia em um ano e Evangelhos em 90 dias'; return; }
    sub.textContent = ativos.map((k) => { const r = resumoPlano(k); return `${PLANOS[k].nome}: ${r.pct}%`; }).join(' · ');
  }

  // ---------- Busca por palavra em toda a Bíblia ----------
  // O texto puro dos versículos vem de dados/busca.js (gerado por ferramentas/gerar-busca.mjs),
  // baixado só na primeira busca.
  const TROCA_ACENTO = {};
  [['áàâãäå', 'a'], ['éèêë', 'e'], ['íìîï', 'i'], ['óòôõö', 'o'], ['úùûü', 'u'], ['ç', 'c'], ['ñ', 'n'], ['ý', 'y']]
    .forEach(([de, para]) => { for (const c of de) { TROCA_ACENTO[c] = para; TROCA_ACENTO[c.toUpperCase()] = para; } });
  // Tira acentos e põe em minúsculas sem mudar o tamanho do texto, para as posições servirem ao destaque.
  const normalizar = (s) => s.replace(/[À-ÿ]/g, (c) => TROCA_ACENTO[c] || c).toLowerCase();
  const LIVROS_NT = new Set(INDICE[1].grupos.flatMap((g) => g.livros.map((l) => l.id)));
  const ESCOPO_BUSCA = {
    tudo: () => true,
    at: (id) => !LIVROS_NT.has(id),
    nt: (id) => LIVROS_NT.has(id),
    evangelhos: (id) => ['MAT', 'MRK', 'LUK', 'JHN'].includes(id),
    salmos: (id) => id === 'PSA',
  };
  let baseBusca = null;
  function carregarBusca() {
    if (!baseBusca) {
      baseBusca = new Promise((ok, erro) => {
        const s = document.createElement('script');
        s.src = 'dados/busca.js?v=20261223';
        s.onload = () => {
          const bruto = window.BUSCA_BIBLIA;
          if (!bruto) { erro(new Error('Busca vazia')); return; }
          const linhas = bruto.split('\n');
          const norm = normalizar(bruto).split('\n');
          delete window.BUSCA_BIBLIA;
          ok(linhas.map((l, i) => {
            const a = l.indexOf(' '), b = l.indexOf(' ', a + 1);
            const [cap, v] = l.slice(a + 1, b).split(':');
            return { id: l.slice(0, a), cap: Number(cap), v: Number(v), texto: l.slice(b + 1), norm: norm[i].slice(b + 1) };
          }));
        };
        s.onerror = () => { baseBusca = null; erro(new Error('Falha ao baixar')); };
        document.head.append(s);
      });
    }
    return baseBusca;
  }
  // "pão vivo" entre aspas é procurado como frase; as outras palavras, cada uma em qualquer parte do versículo.
  function termosBusca(q) {
    const termos = [];
    q = normalizar(q).replace(/[“”]/g, '"').replace(/"([^"]+)"?/g, (_, f) => { termos.push(f.trim()); return ' '; });
    for (const p of q.split(/[\s,.;:!?()]+/)) if (p) termos.push(p);
    return [...new Set(termos.map((t) => t.replace(/\s+/g, ' ')).filter((t) => t.replace(/[^\p{L}\d]/gu, '').length))];
  }
  const regexTermo = (t, exata) => new RegExp(`(?<![\\p{L}\\d])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${exata ? '(?![\\p{L}\\d])' : ''}`, 'gu');
  function destacarBusca(r, regs) {
    const faixas = [];
    for (const re of regs) { re.lastIndex = 0; let m; while ((m = re.exec(r.norm))) faixas.push([m.index, m.index + m[0].length]); }
    faixas.sort((a, b) => a[0] - b[0]);
    let html = '', pos = 0;
    for (const [i, f] of faixas) {
      if (f <= pos) continue;
      const ini = Math.max(i, pos);
      html += escHtml(r.texto.slice(pos, ini)) + '<mark>' + escHtml(r.texto.slice(ini, f)) + '</mark>';
      pos = f;
    }
    return html + escHtml(r.texto.slice(pos));
  }
  const refBusca = (r) => `${r.id === 'PSA' ? 'Sl' : POR_ID[r.id].abrev} ${r.cap},${r.v}`;
  const BUSCA_LOTE = 50;
  let buscaAtual = null; // { chave, achados, regs, mostrados, rolagem }
  function mostrarMaisBusca(ate) {
    const b = buscaAtual;
    let html = '';
    const fim = Math.min(ate, b.achados.length);
    for (let i = b.mostrados; i < fim; i++) {
      const r = b.achados[i];
      html += `<li><a href="#/${r.id}/${r.cap}/${r.v}"><strong class="busca-ref">${escHtml(refBusca(r))}</strong>`
        + `<span class="busca-texto">${destacarBusca(r, b.regs)}</span></a></li>`;
    }
    $('#busca-res').insertAdjacentHTML('beforeend', html);
    b.mostrados = fim;
    const resta = b.achados.length - fim;
    $('#busca-mais').hidden = resta <= 0;
    $('#busca-mais').textContent = `Mostrar mais ${Math.min(resta, BUSCA_LOTE)} de ${resta.toLocaleString('pt-BR')}`;
  }
  const numBr = (n) => n.toLocaleString('pt-BR');
  async function mostrarBusca(pedido) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-busca');
    $('#titulo-tela').textContent = 'Buscar na Bíblia';
    $('#menu-oracoes').removeAttribute('aria-current');
    $('#menu-biblia').setAttribute('aria-current', 'page');
    document.title = 'Buscar na Bíblia';
    let q = '';
    try { q = decodeURIComponent(pedido || '').trim(); } catch { q = ''; }
    const campo = $('#busca-campo');
    if (document.activeElement !== campo) campo.value = q;
    const escopo = $('#busca-onde').value, exata = !$('#busca-variacoes').checked;
    const estado = $('#busca-estado');
    const termos = termosBusca(q);
    const chave = JSON.stringify([termos, escopo, exata]);
    if (!termos.length) {
      buscaAtual = null;
      $('#busca-res').innerHTML = '';
      $('#busca-mais').hidden = true;
      estado.textContent = q ? 'Digite ao menos uma letra ou número.' : '';
      window.scrollTo(0, 0);
      if (!primeira) campo.focus();
      return;
    }
    if (buscaAtual && buscaAtual.chave === chave && $('#busca-res').children.length) { // volta de um versículo: mantém a lista
      window.scrollTo(0, buscaAtual.rolagem || 0);
      return;
    }
    estado.textContent = 'Carregando o texto da Bíblia…';
    $('#busca-res').innerHTML = '';
    $('#busca-mais').hidden = true;
    let base;
    try { base = await carregarBusca(); } catch {
      estado.textContent = 'Não foi possível carregar o texto da Bíblia. Verifique a conexão e tente de novo.';
      return;
    }
    if (location.hash !== '#/busca/' + (pedido || '')) return; // a pessoa já saiu daqui
    const regs = termos.map((t) => regexTermo(t, exata));
    const filtro = ESCOPO_BUSCA[escopo] || ESCOPO_BUSCA.tudo;
    const achados = base.filter((r) => filtro(r.id) && regs.every((re) => { re.lastIndex = 0; return re.test(r.norm); }));
    buscaAtual = { chave, achados, regs, mostrados: 0, rolagem: 0 };
    const nt = achados.filter((r) => LIVROS_NT.has(r.id)).length;
    const onde = { at: 'no Antigo Testamento', nt: 'no Novo Testamento', evangelhos: 'nos Evangelhos', salmos: 'nos Salmos' }[escopo] || 'em toda a Bíblia';
    if (!achados.length) {
      estado.textContent = `Nenhum versículo encontrado para “${q}” ${onde}.`;
    } else {
      estado.textContent = `${numBr(achados.length)} ${achados.length === 1 ? 'versículo encontrado' : 'versículos encontrados'}`
        + (escopo === 'tudo' ? ` (Antigo Testamento: ${numBr(achados.length - nt)} · Novo Testamento: ${numBr(nt)})` : ` ${onde}`) + '.';
    }
    mostrarMaisBusca(BUSCA_LOTE);
    window.scrollTo(0, 0);
  }
  $('#busca-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = $('#busca-campo').value.trim();
    buscaAtual = null;
    const h = '#/busca/' + encodeURIComponent(q);
    if (location.hash === h) mostrarBusca(encodeURIComponent(q)); else location.hash = h;
    $('#busca-campo').blur(); // fecha o teclado do celular
  });
  ['#busca-onde', '#busca-variacoes'].forEach((s) => $(s).addEventListener('change', () => {
    if ($('#busca-campo').value.trim()) $('#busca-form').requestSubmit();
  }));
  $('#busca-mais').addEventListener('click', () => mostrarMaisBusca(buscaAtual.mostrados + BUSCA_LOTE));
  $('#busca-res').addEventListener('click', (e) => { if (e.target.closest('a') && buscaAtual) buscaAtual.rolagem = window.scrollY; });

  // ---------- Versículo do dia ----------
  // Um versículo por dia, em sequência: a lista inteira passa antes de algum se repetir. O texto vem da própria Bíblia do aplicativo.
  const VERSICULOS = [
    'GEN 1,1', 'GEN 1,27', 'GEN 28,15', 'EXO 14,14', 'EXO 15,2', 'NUM 6,24-26', 'DEU 6,5', 'DEU 31,6', 'JOS 1,9', 'RUT 1,16',
    '1SA 16,7', 'NEH 8,10', 'JOB 19,25', 'PSA 4,8', 'PSA 16,11', 'PSA 18,2', 'PSA 19,1', 'PSA 23,1', 'PSA 23,4', 'PSA 25,4',
    'PSA 27,1', 'PSA 27,14', 'PSA 30,5', 'PSA 31,5', 'PSA 32,8', 'PSA 34,8', 'PSA 34,18', 'PSA 37,4', 'PSA 42,1', 'PSA 46,1',
    'PSA 46,10', 'PSA 51,10', 'PSA 55,22', 'PSA 56,3', 'PSA 62,1', 'PSA 63,1', 'PSA 86,5', 'PSA 90,12', 'PSA 91,1', 'PSA 91,11',
    'PSA 100,4', 'PSA 103,1-2', 'PSA 103,8', 'PSA 107,1', 'PSA 118,24', 'PSA 119,105', 'PSA 121,1-2', 'PSA 126,5', 'PSA 127,1', 'PSA 139,14',
    'PSA 143,8', 'PSA 145,18', 'PSA 147,3', 'PSA 150,6', 'PRO 3,5-6', 'PRO 16,3', 'PRO 17,17', 'PRO 18,10', 'SNG 8,7', 'WIS 3,1',
    'SIR 2,6', 'SIR 6,14', 'ISA 6,8', 'ISA 9,6', 'ISA 26,3', 'ISA 40,31', 'ISA 41,10', 'ISA 43,1', 'ISA 49,15', 'ISA 53,5',
    'ISA 55,8', 'ISA 60,1', 'JER 29,11', 'JER 31,3', 'LAM 3,22-23', 'EZK 36,26', 'JOL 2,13', 'MIC 6,8', 'ZEP 3,17', 'ZEC 9,9',
    'MAT 5,3', 'MAT 5,8', 'MAT 5,9', 'MAT 5,14', 'MAT 6,6', 'MAT 6,21', 'MAT 6,33', 'MAT 6,34', 'MAT 7,7', 'MAT 7,12',
    'MAT 11,28', 'MAT 11,29', 'MAT 16,18', 'MAT 18,20', 'MAT 19,26', 'MAT 22,37', 'MAT 25,40', 'MAT 28,20', 'MRK 9,23', 'MRK 10,45',
    'MRK 11,24', 'MRK 12,31', 'LUK 1,37', 'LUK 1,38', 'LUK 1,46-47', 'LUK 2,11', 'LUK 6,31', 'LUK 6,36', 'LUK 9,23', 'LUK 11,28',
    'LUK 15,7', 'LUK 23,46', 'JHN 1,1', 'JHN 1,14', 'JHN 3,16', 'JHN 6,35', 'JHN 8,12', 'JHN 8,32', 'JHN 10,10', 'JHN 10,11',
    'JHN 11,25', 'JHN 13,34', 'JHN 14,1', 'JHN 14,6', 'JHN 14,27', 'JHN 15,5', 'JHN 15,12', 'JHN 15,13', 'JHN 16,33', 'JHN 20,29',
    'ACT 1,8', 'ACT 2,42', 'ACT 4,12', 'ACT 20,35', 'ROM 5,8', 'ROM 8,28', 'ROM 8,31', 'ROM 8,38-39', 'ROM 12,2', 'ROM 12,21',
    'ROM 15,13', '1CO 10,13', '1CO 13,4-7', '1CO 13,13', '1CO 16,14', '2CO 5,17', '2CO 9,7', '2CO 12,9', 'GAL 2,20', 'GAL 5,22-23',
    'GAL 6,9', 'EPH 4,32', 'EPH 6,10', 'PHP 1,6', 'PHP 4,4', 'PHP 4,6', 'PHP 4,7', 'PHP 4,13', 'PHP 4,19', 'COL 3,14',
    '1TH 5,16-18', '2TI 1,7', '2TI 4,7', 'HEB 11,1', 'HEB 13,8', 'JAS 1,5', 'JAS 4,8', '1PE 5,7', '1JN 1,9', '1JN 4,8',
    '1JN 4,18', '1JN 4,19', 'REV 3,20', 'REV 21,4', 'REV 21,5',
  ];
  // Tira aspas que abrem ou fecham fora do trecho (o versículo começa ou termina no meio de uma fala).
  function limparAspas(t) {
    const conta = (c) => t.split(c).length - 1;
    for (const [a, f] of [['“', '”'], ['‘', '’']]) {
      if (conta(a) > conta(f)) t = t.replace(new RegExp(a + '(?!.*' + a + ')'), '');
      if (conta(f) > conta(a) && t.indexOf(f) < (t.indexOf(a) < 0 ? Infinity : t.indexOf(a))) t = t.replace(f, '');
    }
    t = t.replace(/\s+([,.;:!?])/g, '$1').trim().replace(/[,;:]$/, "…");
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  let versiculoHoje = null;
  async function versiculoDoDia(d) {
    const dia = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    const ref = VERSICULOS[((dia % VERSICULOS.length) + VERSICULOS.length) % VERSICULOS.length];
    const [, id, cap, ini, fim] = /^(\w{3}) (\d+),(\d+)(?:-(\d+))?$/.exec(ref);
    const dados = await carregarLivro(id);
    const tpl = document.createElement('template');
    tpl.innerHTML = dados.capitulos[Number(cap) - 1].html;
    const partes = [];
    for (let v = Number(ini); v <= Number(fim || ini); v++) {
      tpl.content.querySelectorAll(`.v[data-v="${v}"]`).forEach((s) => { const c = s.cloneNode(true); c.querySelectorAll('.vn, .fn').forEach((x) => x.remove()); partes.push(c.textContent.trim()); });
    }
    const texto = limparAspas(partes.filter(Boolean).join(' ').replace(/\s+/g, ' '));
    if (!texto) throw new Error('Versículo vazio');
    const livro = POR_ID[id];
    return { texto, ref: `${id === 'PSA' ? 'Salmo' : livro.nome} ${cap},${ini}${fim ? '-' + fim : ''}`, destino: `#/${id}/${cap}/${ini}` };
  }
  async function mostrarVersiculo() {
    try {
      const v = await versiculoDoDia(new Date());
      versiculoHoje = v;
      $('#vers-texto').textContent = v.texto;
      $('#vers-ref').textContent = v.ref;
      $('#vers-ler').href = v.destino;
      $('#versiculo').hidden = false;
    } catch { $('#versiculo').hidden = true; } // sem o livro (sem internet na primeira visita), o cartão não aparece
  }
  $('#vers-compartilhar').addEventListener('click', async () => {
    const v = versiculoHoje;
    if (!v) return;
    const link = new URL(v.destino, location.href.split('#')[0]).href;
    const texto = `Versículo do dia\n\n“${v.texto}” (${v.ref})\n\n${link}`;
    if (navigator.share) { try { await navigator.share({ text: texto }); } catch { /* a pessoa desistiu */ } return; }
    try { await navigator.clipboard.writeText(texto); } catch {
      const a = document.createElement('textarea'); a.value = texto; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
    }
    const rot = $('#vers-compartilhar span');
    rot.textContent = 'Copiado ✓'; anunciar('Versículo copiado');
    setTimeout(() => { rot.textContent = 'Compartilhar'; }, 1600);
  });

  // ---------- Calendário litúrgico ----------
  // Calculado no aparelho, pelas normas do calendário romano com as adaptações da CNBB para o Brasil
  // (Epifania, Ascensão, São Pedro e São Paulo, Assunção e Todos os Santos no domingo).
  const novaData = (a, m, d) => new Date(a, m - 1, d);
  const somarDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const diasEntre = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const domingoAntes = (d) => somarDias(d, -d.getDay()); // o próprio dia, se for domingo
  const domingoDepois = (d) => somarDias(d, (7 - d.getDay()) % 7); // o próprio dia, se for domingo
  const DIAS_SEMANA = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const COR_FEM = { roxo: 'roxa', verde: 'verde', branco: 'branca', vermelho: 'vermelha', rosa: 'rosa (ou roxa)', preto: 'roxa ou preta' }; // “cor roxa”
  const NOME_COR = { roxo: 'Roxo', verde: 'Verde', branco: 'Branco', vermelho: 'Vermelho', rosa: 'Rosa (ou roxo)', preto: 'Roxo ou preto' };
  function pascoa(a) { // algoritmo de Meeus/Jones/Butcher (calendário gregoriano)
    const x = a % 19, b = Math.floor(a / 100), c = a % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * x + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((x + 11 * h + 22 * l) / 451);
    const n = h + l - 7 * m + 114;
    return novaData(a, Math.floor(n / 31), (n % 31) + 1);
  }
  const primeiroAdvento = (a) => somarDias(domingoAntes(novaData(a, 12, 24)), -21);
  function epifaniaBatismo(a) { // no Brasil, a Epifania é no domingo entre 2 e 8 de janeiro
    const epi = domingoDepois(novaData(a, 1, 2));
    return { epi, bat: epi.getDate() >= 7 ? somarDias(epi, 1) : somarDias(epi, 7) };
  }
  // Prioridade (menor vence): 1 Tríduo, Natal, Páscoa e dias equivalentes; 2 solenidade; 3 festa do Senhor; 4 festa; 5 memória.
  const GRAU = { 1: 'Solenidade', 2: 'Solenidade', 3: 'Festa', 4: 'Festa', 5: 'Memória' };
  const FIXAS = [
    ['01-01', 'Santa Maria, Mãe de Deus', 2, 'branco', true], ['01-25', 'Conversão de São Paulo', 4, 'branco'], ['02-02', 'Apresentação do Senhor', 3, 'branco'],
    ['02-22', 'Cátedra de São Pedro', 4, 'branco'], ['04-25', 'São Marcos, evangelista', 4, 'vermelho'], ['05-03', 'São Filipe e São Tiago, apóstolos', 4, 'vermelho'],
    ['05-14', 'São Matias, apóstolo', 4, 'vermelho'], ['05-31', 'Visitação de Nossa Senhora', 4, 'branco'], ['06-24', 'Natividade de São João Batista', 2, 'branco'],
    ['07-03', 'São Tomé, apóstolo', 4, 'vermelho'], ['07-22', 'Santa Maria Madalena', 4, 'branco'], ['07-25', 'São Tiago, apóstolo', 4, 'vermelho'],
    ['08-06', 'Transfiguração do Senhor', 3, 'branco'], ['08-10', 'São Lourenço, diácono e mártir', 4, 'vermelho'], ['08-24', 'São Bartolomeu, apóstolo', 4, 'vermelho'],
    ['09-08', 'Natividade de Nossa Senhora', 4, 'branco'], ['09-14', 'Exaltação da Santa Cruz', 3, 'vermelho'], ['09-21', 'São Mateus, apóstolo e evangelista', 4, 'vermelho'],
    ['09-29', 'Santos Arcanjos Miguel, Gabriel e Rafael', 4, 'branco'], ['10-12', 'Nossa Senhora da Conceição Aparecida, Padroeira do Brasil', 2, 'branco'],
    ['10-18', 'São Lucas, evangelista', 4, 'vermelho'], ['10-28', 'São Simão e São Judas Tadeu, apóstolos', 4, 'vermelho'],
    ['11-02', 'Comemoração de Todos os Fiéis Defuntos', 2, 'preto'], ['11-09', 'Dedicação da Basílica do Latrão', 3, 'branco'], ['11-30', 'Santo André, apóstolo', 4, 'vermelho'],
    ['12-12', 'Nossa Senhora de Guadalupe, Padroeira da América Latina', 4, 'branco'], ['12-25', 'Natal do Senhor', 1, 'branco', true],
    ['12-26', 'Santo Estêvão, primeiro mártir', 4, 'vermelho'], ['12-27', 'São João, apóstolo e evangelista', 4, 'branco'], ['12-28', 'Santos Inocentes, mártires', 4, 'vermelho'],
  ];
  const anosCalendario = {};
  function celebracoesDoAno(a) {
    if (anosCalendario[a]) return anosCalendario[a];
    const mapa = {};
    const por = (d, nome, prio, cor, extra) => { const k = dataIso(d); (mapa[k] = mapa[k] || []).push({ nome, prio, cor, ...extra }); };
    const E = pascoa(a), ramos = somarDias(E, -7), adv = primeiroAdvento(a), { epi, bat } = epifaniaBatismo(a);
    const naSemanaSanta = (d) => d >= ramos && d <= somarDias(E, 7); // de Ramos ao 2º Domingo da Páscoa
    FIXAS.forEach(([md, nome, prio, cor, preceito]) => { const [m, d] = md.split('-').map(Number); por(novaData(a, m, d), nome, prio, cor, { preceito: !!preceito }); });
    // Solenidades com regras de transferência
    let jose = novaData(a, 3, 19);
    if (jose >= ramos && jose <= E) jose = somarDias(ramos, -1); else if (jose.getDay() === 0) jose = somarDias(jose, 1);
    por(jose, 'São José, esposo da Virgem Maria', 2, 'branco');
    let anunc = novaData(a, 3, 25);
    if (naSemanaSanta(anunc)) anunc = somarDias(E, 8); else if (anunc.getDay() === 0) anunc = somarDias(anunc, 1);
    por(anunc, 'Anunciação do Senhor', 2, 'branco');
    const imac = novaData(a, 12, 8), imacDom = imac.getDay() === 0; // domingo do Advento: passa para segunda
    por(imacDom ? somarDias(imac, 1) : imac, 'Imaculada Conceição de Nossa Senhora', 2, 'branco', { preceito: !imacDom });
    por(domingoDepois(novaData(a, 6, 29)), 'São Pedro e São Paulo, apóstolos', 2, 'vermelho');
    por(domingoDepois(novaData(a, 8, 15)), 'Assunção de Nossa Senhora', 2, 'branco');
    const nov1 = novaData(a, 11, 1);
    por(nov1.getDay() === 6 ? nov1 : domingoDepois(nov1), 'Todos os Santos', 2, 'branco'); // se 1º/11 é sábado, o domingo é de Finados
    // Tempo do Natal e Tempo Comum
    por(epi, 'Epifania do Senhor', 1, 'branco');
    por(bat, 'Batismo do Senhor', 3, 'branco');
    const sf = domingoDepois(novaData(a, 12, 26));
    por(sf.getMonth() === 11 ? sf : novaData(a, 12, 30), 'Sagrada Família de Jesus, Maria e José', 3, 'branco');
    por(somarDias(adv, -7), 'Nosso Senhor Jesus Cristo, Rei do Universo', 2, 'branco');
    // Quaresma, Tríduo e Páscoa
    por(somarDias(E, -46), 'Quarta-feira de Cinzas', 1, 'roxo', { grau: '', jejum: 'Jejum e abstinência' });
    por(ramos, 'Domingo de Ramos e da Paixão do Senhor', 1, 'vermelho', { grau: '' });
    por(somarDias(E, -3), 'Quinta-feira Santa · Missa da Ceia do Senhor', 1, 'branco', { grau: 'Tríduo Pascal' });
    por(somarDias(E, -2), 'Sexta-feira da Paixão do Senhor', 1, 'vermelho', { grau: 'Tríduo Pascal', jejum: 'Jejum e abstinência' });
    por(somarDias(E, -1), 'Sábado Santo · à noite, Vigília Pascal', 1, 'branco', { grau: 'Tríduo Pascal' });
    por(E, 'Domingo da Páscoa da Ressurreição do Senhor', 1, 'branco');
    por(somarDias(E, 7), '2º Domingo da Páscoa ou da Divina Misericórdia', 1, 'branco', { grau: '' });
    por(somarDias(E, 42), 'Ascensão do Senhor', 1, 'branco');
    por(somarDias(E, 49), 'Pentecostes', 1, 'vermelho');
    por(somarDias(E, 50), 'Bem-aventurada Virgem Maria, Mãe da Igreja', 5, 'branco');
    por(somarDias(E, 56), 'Santíssima Trindade', 2, 'branco');
    const corpus = somarDias(E, 60), coracao = somarDias(E, 68);
    por(corpus, 'Santíssimo Corpo e Sangue de Cristo', 2, 'branco', { preceito: true });
    por(coracao, 'Sagrado Coração de Jesus', 2, 'branco');
    por(somarDias(E, 69), 'Imaculado Coração de Maria', 5, 'branco');
    // Natividade de São João Batista: cede o dia ao Corpo de Cristo ou ao Sagrado Coração
    const joao = mapa[`${a}-06-24`].find((c) => c.nome.startsWith('Natividade de São João'));
    if (dataIso(corpus) === `${a}-06-24` || dataIso(coracao) === `${a}-06-24`) {
      mapa[`${a}-06-24`] = mapa[`${a}-06-24`].filter((c) => c !== joao);
      por(dataIso(corpus) === `${a}-06-24` ? novaData(a, 6, 25) : novaData(a, 6, 23), joao.nome, 2, 'branco');
    }
    return (anosCalendario[a] = { mapa, E, ramos, adv, epi, bat });
  }
  function diaLiturgico(d) {
    const a = d.getFullYear(), ano = celebracoesDoAno(a), { E, ramos, adv, epi, bat } = ano;
    const cinzas = somarDias(E, -46), pent = somarDias(E, 49), dom = d.getDay() === 0, ds = DIAS_SEMANA[d.getDay()];
    let tempo, cor, nome, prio = 9;
    if (d >= novaData(a, 12, 25) || d <= bat) {
      tempo = 'Tempo do Natal'; cor = 'branco';
      if (d.getMonth() === 11) nome = `${d.getDate()} de dezembro · Oitava do Natal`;
      else nome = d < epi ? `${d.getDate()} de janeiro · Tempo do Natal` : `${ds} depois da Epifania`;
      if (dom) prio = 3.5;
    } else if (d >= adv) {
      const s = Math.floor(diasEntre(adv, d) / 7) + 1;
      tempo = 'Tempo do Advento'; cor = dom && s === 3 ? 'rosa' : 'roxo';
      nome = dom ? `${s}º Domingo do Advento` : `${ds} da ${s}ª Semana do Advento`;
      if (dom) prio = 1.5;
    } else if (d < cinzas || d > pent) {
      tempo = 'Tempo Comum'; cor = 'verde';
      const s = d < cinzas ? Math.floor(diasEntre(domingoAntes(bat), d) / 7) + 1 : 34 - Math.floor(diasEntre(domingoAntes(d), somarDias(adv, -7)) / 7);
      nome = dom ? `${s}º Domingo do Tempo Comum` : `${ds} da ${s}ª Semana do Tempo Comum`;
      if (dom) prio = 3.5;
    } else if (d < somarDias(E, -3)) {
      tempo = 'Tempo da Quaresma'; cor = 'roxo';
      const s = Math.floor(diasEntre(somarDias(cinzas, 4), d) / 7) + 1;
      if (d < somarDias(cinzas, 4)) nome = `${ds} depois das Cinzas`;
      else if (d >= ramos) { nome = `${ds} Santa`; prio = 1.6; } else nome = dom ? `${s}º Domingo da Quaresma` : `${ds} da ${s}ª Semana da Quaresma`;
      if (dom) { prio = 1.5; if (s === 4) cor = 'rosa'; }
    } else if (d < E) {
      tempo = 'Tríduo Pascal'; cor = 'roxo'; nome = ds; prio = 1.1;
    } else {
      tempo = 'Tempo da Páscoa'; cor = 'branco';
      const s = Math.floor(diasEntre(E, d) / 7) + 1;
      if (s === 1) { nome = `${ds} da Oitava da Páscoa`; prio = 1.6; } else nome = dom ? `${s}º Domingo da Páscoa` : `${ds} da ${s}ª Semana da Páscoa`;
      if (dom) prio = 1.5;
    }
    const cand = (ano.mapa[dataIso(d)] || []).filter((c) => c.prio < prio).sort((x, y) => x.prio - y.prio)[0];
    const r = { data: d, iso: dataIso(d), tempo, cor, nome, grau: dom ? 'Domingo' : '', preceito: dom, jejum: '' };
    if (cand) { r.nome = cand.nome; r.cor = cand.cor; r.grau = cand.grau ?? GRAU[cand.prio]; r.preceito = dom || !!cand.preceito; r.jejum = cand.jejum || ''; r.destaque = cand.prio <= 4; }
    if (tempo === 'Tempo da Quaresma' && d.getDay() === 5 && !r.jejum && r.grau !== 'Solenidade') r.jejum = 'Abstinência de carne';
    const inicio = d >= adv ? a : a - 1; // o ano litúrgico começa no 1º Domingo do Advento
    r.ciclo = `Ano ${['C', 'A', 'B'][(inicio + 1) % 3]} (domingos) · Ano ${(inicio + 1) % 2 ? 'I' : 'II'} (dias de semana)`;
    return r;
  }
  const amostraCor = (cor) => `<span class="cal-cor cal-cor-${cor}" aria-hidden="true"></span>`;
  function cartaoDia(r, hoje) {
    const marcas = [r.grau && r.grau !== 'Domingo' ? r.grau : '', r.preceito ? 'Dia de preceito' : '', r.jejum].filter(Boolean);
    return `<div class="cal-dia cal-fundo-${r.cor}"><p class="sobrelinha">${DIAS_SEMANA[r.data.getDay()]}, ${dataBr(r.data)}${hoje ? ' · hoje' : ''}</p>`
      + `<h2>${escHtml(r.nome)}</h2><dl class="papa-dados cal-dados"><div><dt>Tempo</dt><dd>${r.tempo}</dd></div><div><dt>Cor litúrgica</dt><dd>${amostraCor(r.cor)}${NOME_COR[r.cor]}</dd></div></dl>`
      + (marcas.length ? `<p class="cal-marcas">${marcas.map((m) => `<span>${m}</span>`).join('')}</p>` : '')
      + `<p class="cal-ciclo">${r.ciclo}</p><a class="btn-secundario cal-ler" href="#/liturgia/${r.iso}">Ler a liturgia deste dia →</a></div>`;
  }
  let calSelecionado = null;
  function mostrarCalendario(pedido) {
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-calendario');
    $('#titulo-tela').textContent = 'Calendário litúrgico';
    $('#menu-oracoes').removeAttribute('aria-current');
    const hoje = new Date(), hojeIso = dataIso(hoje);
    const m = /^(\d{4})-(\d{2})$/.exec(pedido || '');
    const ano = m && Number(m[1]) >= 1900 && Number(m[1]) <= 2200 ? Number(m[1]) : hoje.getFullYear();
    const mes = m && Number(m[2]) >= 1 && Number(m[2]) <= 12 ? Number(m[2]) : (m ? 1 : hoje.getMonth() + 1);
    const chaveMes = (a, mm) => `${a}-${String(mm).padStart(2, '0')}`;
    const ant = mes === 1 ? chaveMes(ano - 1, 12) : chaveMes(ano, mes - 1), prox = mes === 12 ? chaveMes(ano + 1, 1) : chaveMes(ano, mes + 1);
    const total = new Date(ano, mes, 0).getDate(), dias = [];
    for (let i = 1; i <= total; i++) dias.push(diaLiturgico(novaData(ano, mes, i)));
    if (!calSelecionado || calSelecionado.slice(0, 7) !== chaveMes(ano, mes)) calSelecionado = hojeIso.slice(0, 7) === chaveMes(ano, mes) ? hojeIso : dias[0].iso;
    let grade = '<div class="cal-grade" role="group" aria-label="Dias do mês">' + ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => `<span class="cal-sem" aria-hidden="true" title="${DIAS_SEMANA[i]}">${x}</span>`).join('');
    grade += '<span></span>'.repeat(dias[0].data.getDay());
    grade += dias.map((r) => `<button type="button" class="cal-cel${r.iso === hojeIso ? ' hoje' : ''}${r.destaque ? ' festa' : ''}" data-dia="${r.iso}" aria-pressed="${r.iso === calSelecionado}"`
      + ` aria-label="${r.data.getDate()} de ${MESES[mes - 1]}, ${escHtml(r.nome)}, cor ${COR_FEM[r.cor]}${r.preceito ? ', dia de preceito' : ''}">`
      + `<span class="cal-num">${r.data.getDate()}</span><span class="cal-barra cal-cor-${r.cor}"></span>${r.preceito && r.data.getDay() !== 0 ? '<span class="cal-p" aria-hidden="true">P</span>' : ''}</button>`).join('') + '</div>';
    const doMes = dias.filter((r) => r.destaque || (r.preceito && r.data.getDay() !== 0) || r.jejum === 'Jejum e abstinência');
    const preceitos = [];
    for (let d = novaData(ano, 1, 1); d.getFullYear() === ano; d = somarDias(d, 1)) { if (d.getDay() !== 0) { const r = diaLiturgico(d); if (r.preceito) preceitos.push(r); } }
    const linha = (r) => `<li><a href="#/calendario/${r.iso.slice(0, 7)}" data-dia="${r.iso}">${amostraCor(r.cor)}<span class="papa-nome"><strong>${escHtml(r.nome)}</strong>`
      + `<small>${DIAS_SEMANA[r.data.getDay()]}, ${dataBr(r.data)}${r.grau && r.grau !== 'Domingo' ? ' · ' + r.grau : ''}${r.jejum ? ' · ' + r.jejum : ''}</small></span></a></li>`;
    $('#ora-calendario').innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Calendário litúrgico</h1>'
      + `<div id="cal-detalhe" aria-live="polite">${cartaoDia(diaLiturgico(new Date(`${calSelecionado}T12:00:00`)), calSelecionado === hojeIso)}</div>`
      + `<nav class="cal-mes" aria-label="Meses"><a class="btn-secundario" href="#/calendario/${ant}" aria-label="Mês anterior">←</a><h2>${MESES[mes - 1][0].toUpperCase() + MESES[mes - 1].slice(1)} de ${ano}</h2><a class="btn-secundario" href="#/calendario/${prox}" aria-label="Próximo mês">→</a></nav>`
      + grade
      + `<p class="cal-legenda">${['roxo', 'verde', 'branco', 'vermelho', 'rosa'].map((c) => `<span>${amostraCor(c)}${NOME_COR[c].replace(' (ou roxo)', '')}</span>`).join('')}<span><b class="cal-p-leg">P</b> Dia de preceito</span><span><b class="cal-festa-leg"></b> Solenidade ou festa</span></p>`
      + (hojeIso.slice(0, 7) !== chaveMes(ano, mes) ? `<p class="santo-hoje"><a href="#/calendario">Voltar para hoje</a></p>` : '')
      + `<section class="ora-cat cal-lista"><h2>Solenidades e festas do mês</h2>${doMes.length ? `<ul>${doMes.map(linha).join('')}</ul>` : '<p class="ora-desc">Nenhuma neste mês.</p>'}</section>`
      + `<section class="ora-cat cal-lista"><h2>Dias de preceito em ${ano}</h2><p class="ora-desc">Além de todos os domingos, são dias de preceito no Brasil, com obrigação de participar da Missa:</p><ul>${preceitos.map(linha).join('')}</ul></section>`
      + '<p class="papas-nota">Calendário calculado no aparelho, segundo as normas litúrgicas e as adaptações da CNBB para o Brasil. As memórias dos santos aparecem no Santo do dia. Em caso de dúvida, siga o calendário da sua diocese.</p>';
    document.title = `Calendário litúrgico — ${MESES[mes - 1]} de ${ano}`;
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = `Calendário litúrgico, ${MESES[mes - 1]} de ${ano}`; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }
  $('#ora-calendario').addEventListener('click', (e) => {
    const b = e.target.closest('[data-dia]');
    if (!b) return;
    const iso = b.dataset.dia;
    if (b.tagName === 'A' && iso.slice(0, 7) !== calSelecionado?.slice(0, 7)) { calSelecionado = iso; return; } // muda de mês pelo link
    e.preventDefault();
    calSelecionado = iso;
    document.querySelectorAll('#ora-calendario .cal-cel').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.dia === iso)));
    $('#cal-detalhe').innerHTML = cartaoDia(diaLiturgico(new Date(`${iso}T12:00:00`)), iso === dataIso(new Date()));
    if (b.tagName === 'A') $('#cal-detalhe').scrollIntoView({ block: 'nearest' });
  });

  // ---------- Papas da Igreja ----------
  const PAPAS = window.PAPAS || []; // [nome, origem, início, fim, história]; posição + 1 = número do papa
  const ROMANOS_SEC = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  const eIso = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);
  const anoPapa = (v) => Number(String(v).match(/\d+/)[0]);
  const dataPapa = (v) => (eIso(v) ? dataBr(v) : v); // 'AAAA-MM-DD' → dd/mm/aaaa; ano ou 'c. 88' ficam como estão
  const anosPapa = (p) => { const a = eIso(p[2]) ? p[2].slice(0, 4) : p[2], f = !p[3] ? 'hoje' : eIso(p[3]) ? p[3].slice(0, 4) : p[3]; return a === f ? a : `${a}–${f}`; };
  const seculoPapa = (p) => Math.floor((anoPapa(p[2]) - 1) / 100) + 1;
  // Duração só quando as duas datas são exatas: "33 dias", "26 anos e 5 meses"…
  function duracaoPapa(p) {
    if (!eIso(p[2]) || (p[3] && !eIso(p[3]))) return '';
    const [a1, m1, d1] = p[2].split('-').map(Number);
    const fim = p[3] ? p[3].split('-').map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()];
    const dias = Math.round((Date.UTC(fim[0], fim[1] - 1, fim[2]) - Date.UTC(a1, m1 - 1, d1)) / 864e5);
    if (dias < 62) return `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    let meses = (fim[0] - a1) * 12 + (fim[1] - m1) - (fim[2] < d1 ? 1 : 0);
    const anos = Math.floor(meses / 12); meses %= 12;
    const t = [anos ? `${anos} ${anos === 1 ? 'ano' : 'anos'}` : '', meses ? `${meses} ${meses === 1 ? 'mês' : 'meses'}` : ''].filter(Boolean);
    return t.join(' e ');
  }
  let papasMontados = false;
  function montarListaPapas() {
    const atual = PAPAS.length;
    let html = '', sec = 0;
    PAPAS.forEach((p, i) => {
      const s = seculoPapa(p);
      if (s !== sec) { html += `${sec ? '</ul></section>' : ''}<section class="ora-cat papas-sec" aria-labelledby="papas-sec-${s}"><h2 id="papas-sec-${s}">Século ${ROMANOS_SEC[s - 1]}</h2><ul>`; sec = s; }
      html += `<li data-busca="${escHtml(semAcento(`${i + 1} ${p[0]} ${p[1]} ${anosPapa(p)}`))}"><a href="#/papas/${i + 1}"><span class="papa-n">${i + 1}</span>`
        + `<span class="papa-nome"><strong>${escHtml(p[0])}</strong><small>${escHtml(anosPapa(p))}${i + 1 === atual ? ' · papa atual' : ''}</small></span>${SETA_ORACAO}</a></li>`;
    });
    const p = PAPAS[atual - 1];
    $('#ora-papas').innerHTML = '<a class="ora-voltar" href="#/">← Início</a><h1>Papas da Igreja</h1>'
      + `<p class="ora-desc">A sucessão dos ${atual} papas, de São Pedro a ${escHtml(p[0])}, com a data em que cada um foi eleito e um pouco da sua história.</p>`
      + `<a class="papa-atual" href="#/papas/${atual}"><span class="sobrelinha">Papa atual · ${atual}º</span><strong>${escHtml(p[0])}</strong><span>Eleito em ${escHtml(dataPapa(p[2]))}</span></a>`
      + '<label class="so-leitor" for="papas-filtro">Buscar papa</label><input id="papas-filtro" class="ora-filtro papas-filtro" type="search" placeholder="Buscar por nome, número ou ano" autocomplete="off">'
      + `<div id="papas-lista">${html}</ul></section></div><p id="papas-nada" class="aviso" hidden>Nenhum papa encontrado.</p>`
      + '<p class="papas-nota">Lista oficial do Anuário Pontifício. Para os primeiros séculos, as datas são aproximadas, conforme a tradição.</p>';
    $('#papas-filtro').addEventListener('input', (e) => {
      const f = semAcento(e.target.value.trim());
      let algum = false;
      document.querySelectorAll('#papas-lista section').forEach((secao) => {
        let vis = 0;
        secao.querySelectorAll('li').forEach((li) => { const ok = !f || li.dataset.busca.includes(f); li.hidden = !ok; if (ok) vis++; });
        secao.hidden = !vis; if (vis) algum = true;
      });
      $('#papas-nada').hidden = algum;
      $('.papa-atual').hidden = !!f;
    });
    papasMontados = true;
  }
  function mostrarPapas(pedido) {
    if (!PAPAS.length) { mostrarInicio(); return; }
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-papas');
    $('#titulo-tela').textContent = 'Papas';
    $('#menu-oracoes').removeAttribute('aria-current');
    const n = Number(pedido);
    const p = n >= 1 && n <= PAPAS.length ? PAPAS[n - 1] : null;
    if (!p) {
      if (!papasMontados || !$('#papas-lista')) montarListaPapas();
      document.title = 'Papas da Igreja';
      window.scrollTo(0, 0);
      if (!primeira) { $('#anuncio').textContent = 'Papas da Igreja'; $('#oracoes').focus({ preventScroll: true }); }
      primeira = false;
      return;
    }
    papasMontados = false; // o painel passa a mostrar um papa; a lista é refeita ao voltar
    const atual = n === PAPAS.length, dur = duracaoPapa(p);
    const fim = !p[3] ? 'até hoje' : dataPapa(p[3]);
    const dados = [[n === 1 ? 'Chamado por Jesus' : 'Eleito em', dataPapa(p[2])], ['Pontificado', dataPapa(p[2]) === fim ? fim : `${dataPapa(p[2])} – ${fim}`], dur ? ['Duração', dur] : null, ['Origem', p[1]]].filter(Boolean);
    $('#ora-papas').innerHTML = '<a class="ora-voltar" href="#/papas">← Todos os papas</a>'
      + `<div class="via-cartao"><p class="sobrelinha">${n}º papa · Século ${ROMANOS_SEC[seculoPapa(p) - 1]}${atual ? ' · papa atual' : ''}</p>`
      + `<h1>${escHtml(p[0])}</h1><dl class="papa-dados">${dados.map(([r, v]) => `<div><dt>${r}</dt><dd>${escHtml(v)}</dd></div>`).join('')}</dl>`
      + `<p class="ora-acoes">${botaoOuvir('#ora-papas .via-cartao', p[0])}</p><div class="ora-texto">${htmlOracao(`# História\n\n${p[4]}`)}</div></div>`
      + `<nav class="terco-acoes via-acoes" aria-label="Outros papas">${n > 1 ? `<a class="btn-secundario" href="#/papas/${n - 1}" aria-label="Papa anterior">← ${n - 1}º</a>` : ''}`
      + `${n < PAPAS.length ? `<a class="btn-primario" href="#/papas/${n + 1}" aria-label="Próximo papa">${n + 1}º →</a>` : '<a class="btn-primario" href="#/papas">Todos os papas</a>'}</nav>`;
    document.title = `${p[0]} — Papas da Igreja`;
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = `${n}º papa: ${p[0]}`; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }

  // ---------- Santo do dia ----------
  const SANTOS = window.SANTOS || {}; // 'MM-DD' → [nome, quem foi, biografia, oração]
  const chaveSanto = (d) => `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function mostrarSanto(pedido) {
    const hoje = chaveSanto(new Date());
    const chave = SANTOS[pedido] ? pedido : hoje;
    const s = SANTOS[chave];
    if (!s) { mostrarInicio(); return; }
    pararAudio();
    limparSelecao();
    alternarTela('oracoes');
    painelOracoes('ora-santo');
    $('#titulo-tela').textContent = 'Santo do dia';
    $('#menu-oracoes').removeAttribute('aria-current');
    // 2024 é bissexto: o calendário percorre também o 29 de fevereiro.
    const [mes, dia] = chave.split('-').map(Number);
    const vizinho = (delta) => chaveSanto(new Date(2024, mes - 1, dia + delta));
    const porExtenso = new Date(2024, mes - 1, dia).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    const texto = ['# Quem foi', s[2], '# Oração', `${s[3]} Por Cristo, nosso Senhor. Amém.`].join('\n\n');
    $('#ora-santo').innerHTML = '<a class="ora-voltar" href="#/">← Início</a>'
      + `<div class="via-cartao"><p class="sobrelinha">${escHtml(porExtenso)}${chave === hoje ? ' · hoje' : ''}</p>`
      + `<h1>${escHtml(s[0])}</h1><p class="santo-quem">${escHtml(s[1])}</p>`
      + `<p class="ora-acoes">${botaoOuvir('#ora-santo .via-cartao', s[0])}</p><div class="ora-texto">${htmlOracao(texto)}</div></div>`
      + `<nav class="terco-acoes via-acoes" aria-label="Outros dias"><a class="btn-secundario" href="#/santo/${vizinho(-1)}" aria-label="Dia anterior">← Anterior</a><a class="btn-primario" href="#/santo/${vizinho(1)}" aria-label="Dia seguinte">Seguinte →</a></nav>`
      + (chave === hoje ? '' : '<p class="santo-hoje"><a href="#/santo">Voltar para o santo de hoje</a></p>');
    document.title = `${s[0]} — Santo do dia`;
    window.scrollTo(0, 0);
    if (!primeira) { $('#anuncio').textContent = `${porExtenso}: ${s[0]}`; $('#oracoes').focus({ preventScroll: true }); }
    primeira = false;
  }

  function mostrarInicio() {
    pararAudio();
    limparSelecao();
    alternarTela('inicio');
    atualizarCartao();
    carregarNoticias();
    mostrarVersiculo();
    cartaoPlanos();
    const agora = new Date();
    const h = agora.getHours();
    $('#saudacao').textContent = h < 5 ? 'Boa noite' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    $('#inicio-data').textContent = agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    const santoHoje = SANTOS[chaveSanto(agora)];
    const litHoje = diaLiturgico(agora);
    $('#cartao-cal-sub').textContent = `${litHoje.tempo} · cor ${COR_FEM[litHoje.cor]}`;
    $('#santo-banner').hidden = !santoHoje;
    if (santoHoje) {
      $('#santo-banner-data').textContent = dataBr(agora);
      $('#santo-banner-nome').textContent = santoHoje[0];
      $('#santo-banner-quem').textContent = santoHoje[1];
      $('#santo-banner-resumo').textContent = santoHoje[2];
    }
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
    if (!/^#\/(terco|via-sacra|lectio|missa)(\/|$)/.test(location.hash)) soltarTela();
    if (!/^#\/lectio(\/|$)/.test(location.hash)) pararSilencio();
    const lit = /^#\/liturgia(?:\/(\d{4}-\d{2}-\d{2}))?$/.exec(location.hash);
    if (lit) { mostrarLiturgia(lit[1]); return; }
    const cal = /^#\/calendario(?:\/(\d{4}-\d{2}))?$/.exec(location.hash);
    if (cal) { mostrarCalendario(cal[1]); return; }
    if (location.hash === '#/terco') { mostrarTerco(); return; }
    if (location.hash === '#/anotacoes') { mostrarAnotacoes(); return; }
    if (location.hash === '#/missa') { mostrarMissa(); return; }
    if (location.hash === '#/quiz') { mostrarQuiz(); return; }
    const sac = /^#\/sacramentos(?:\/([a-z]+))?$/.exec(location.hash);
    if (sac) { mostrarSacramentos(sac[1]); return; }
    const cq = /^#\/catequese(?:\/([a-z]+))?$/.exec(location.hash);
    if (cq) { mostrarCatequese(cq[1]); return; }
    const cat = /^#\/catecismo(?:\/([a-z0-9-]+))?(\?qa)?$/.exec(location.hash);
    if (cat) { mostrarCatecismo(cat[1], !!cat[2]); return; }
    const pla = /^#\/planos(?:\/([a-z]+)(?:\/(\d{1,3}))?)?$/.exec(location.hash);
    if (pla) { mostrarPlanos(pla[1], pla[2]); return; }
    const bus = /^#\/busca(?:\/(.*))?$/.exec(location.hash);
    if (bus) { mostrarBusca(bus[1]); return; }
    const pap = /^#\/papas(?:\/(\d{1,3}))?$/.exec(location.hash);
    if (pap) { mostrarPapas(pap[1]); return; }
    const sto = /^#\/santo(?:\/(\d{2}-\d{2}))?$/.exec(location.hash);
    if (sto) { mostrarSanto(sto[1]); return; }
    const exa = /^#\/exame(?:\/(\d{1,2}))?$/.exec(location.hash);
    if (exa) { mostrarExame(exa[1]); return; }
    const lec = /^#\/lectio(?:\/(\d))?$/.exec(location.hash);
    if (lec) { mostrarLectio(lec[1]); return; }
    const via = /^#\/via-sacra(?:\/(\d{1,2}))?$/.exec(location.hash);
    if (via) { mostrarVia(via[1]); return; }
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
    faixaPlano(alvo.id, alvo.cap);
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
    pintarCapitulo();

    document.title = `${nomeCap(alvo.id, alvo.cap)} — Bíblia Sagrada`;
    $('#ref-longa').textContent = nomeCap(alvo.id, alvo.cap);
    $('#ref-curta').textContent = `${livro.abrev} ${alvo.cap}`; // no celular, a abreviatura deixa espaço para o nome da conta
    ajustarTopo();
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
      c.querySelectorAll('.vn, .fn, .nota-ic').forEach((x) => x.remove());
      return c.textContent.trim();
    }).filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/ ([,.;:!?])/g, '$1'); // sem o número da nota, sobrava um espaço antes da pontuação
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
    const pre = `${atual.id}.${atual.cap}.`;
    const corComum = nums.every((n) => marcas[pre + n] === marcas[pre + nums[0]]) ? marcas[pre + nums[0]] || '' : null;
    document.querySelectorAll('#paleta-marca [data-cor]').forEach((b) => b.setAttribute('aria-pressed', String(corComum && b.dataset.cor === corComum)));
    $('#acao-anotar').textContent = nums.some((n) => notaDe(n)) ? 'Ver anotação' : 'Anotar';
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
    $('#paleta-marca').hidden = true;
    $('#acao-destacar').setAttribute('aria-expanded', 'false');
    elCap.querySelectorAll('.selecionado').forEach((s) => s.classList.remove('selecionado'));
    atualizarBarra();
  }
  const textoSelecao = () => {
    const nums = selecionados();
    return `${nums.map(textoVersiculo).join(' ')} (${referencia(nums)})`;
  };
  const anunciar = (t) => { const a = $('#anuncio'); a.textContent = ''; setTimeout(() => { a.textContent = t; }, 30); };

  elCap.addEventListener('click', (e) => {
    const ic = e.target.closest('.nota-ic');
    if (ic) { abrirNota(Number(ic.dataset.nota)); return; }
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
  // ---------- Marcações coloridas e anotações ----------
  // Versículo onde começa a anotação que inclui o versículo n (uma anotação pode valer para Jo 3,16-18).
  function notaDe(n) {
    const pre = `${atual.id}.${atual.cap}.`;
    if (notas[pre + n]) return n;
    for (const [k, nt] of Object.entries(notas)) {
      if (!k.startsWith(pre) || !nt || !nt.ate) continue;
      const ini = Number(k.slice(pre.length));
      if (ini <= n && n <= nt.ate) return ini;
    }
    return 0;
  }
  const ICONE_NOTA = '<svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v12l-4 4H5z"/><path d="M15 20v-4h4M8.500 9h7M8.500 12.500h5"/></svg>';
  function pintarCapitulo() {
    if (!atual) return;
    elCap.querySelectorAll('.v').forEach((s) => CORES_MARCA.forEach((c) => s.classList.remove('marca-' + c)));
    elCap.querySelectorAll('.nota-ic').forEach((b) => b.remove());
    const pre = `${atual.id}.${atual.cap}.`;
    for (const [k, c] of Object.entries(marcas)) {
      if (k.startsWith(pre) && CORES_MARCA.includes(c)) spans(Number(k.slice(pre.length))).forEach((s) => s.classList.add('marca-' + c));
    }
    for (const [k, nt] of Object.entries(notas)) {
      if (!k.startsWith(pre) || !nt) continue;
      const n = Number(k.slice(pre.length));
      const partes = spans(nt.ate || n).length ? spans(nt.ate || n) : spans(n);
      const alvo = partes[partes.length - 1];
      if (!alvo) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'nota-ic';
      b.dataset.nota = n;
      b.setAttribute('aria-label', 'Anotação em ' + referencia(Array.from({ length: Math.max((nt.ate || n) - n, 0) + 1 }, (_, i) => n + i)));
      b.innerHTML = ICONE_NOTA;
      alvo.append(b);
    }
  }
  $('#acao-destacar').addEventListener('click', () => {
    const p = $('#paleta-marca');
    p.hidden = !p.hidden;
    $('#acao-destacar').setAttribute('aria-expanded', String(!p.hidden));
    if (!p.hidden) p.querySelector('[aria-pressed="true"], [data-cor]').focus();
  });
  $('#paleta-marca').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cor]');
    if (!b) return;
    const cor = b.dataset.cor, nums = selecionados(), pre = `${atual.id}.${atual.cap}.`;
    nums.forEach((n) => { if (cor) marcas[pre + n] = cor; else delete marcas[pre + n]; });
    guardar('marcas', marcas);
    pintarCapitulo();
    anunciar(cor ? `Marcado em ${NOME_MARCA[cor].toLowerCase()}` : 'Marcação removida');
    limparSelecao();
  });
  const dlgNota = $('#dlg-nota');
  let notaAberta = null; // { chave, n, ate }
  function abrirNota(n, ate) {
    const pre = `${atual.id}.${atual.cap}.`, chave = pre + n, ja = notas[chave];
    ate = ja ? ja.ate || n : Math.max(ate || n, n);
    const faixa = [];
    for (let v = n; v <= ate; v++) if (spans(v).length) faixa.push(v);
    notaAberta = { chave, n, ate };
    const ref = referencia(faixa.length ? faixa : [n]);
    $('#dlg-nota-titulo').textContent = 'Anotação · ' + ref;
    $('#nota-versiculo').textContent = (faixa.length ? faixa : [n]).map(textoVersiculo).join(' ');
    $('#nota-texto').value = ja ? ja.t : '';
    $('#nota-quando').textContent = ja && ja.em ? 'Última alteração em ' + dataBr(new Date(ja.em)) : '';
    $('#nota-excluir').hidden = !ja;
    dlgNota.showModal();
    $('#nota-texto').focus();
  }
  $('#acao-anotar').addEventListener('click', () => {
    const nums = selecionados();
    const comNota = nums.map(notaDe).find(Boolean);
    if (comNota) abrirNota(comNota); else abrirNota(nums[0], nums[nums.length - 1]);
  });
  $('#form-nota').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!notaAberta) return;
    const t = $('#nota-texto').value.trim();
    const { chave, n, ate } = notaAberta;
    const existia = !!notas[chave];
    if (t) notas[chave] = ate > n ? { t, ate, em: Date.now() } : { t, em: Date.now() }; else delete notas[chave];
    guardar('notas', notas);
    pintarCapitulo();
    dlgNota.close();
    limparSelecao();
    anunciar(t ? 'Anotação salva' : existia ? 'Anotação excluída' : 'Nada foi anotado');
  });
  $('#nota-excluir').addEventListener('click', () => {
    if (!notaAberta || !confirm('Excluir esta anotação?')) return;
    delete notas[notaAberta.chave];
    guardar('notas', notas);
    pintarCapitulo();
    dlgNota.close();
    limparSelecao();
    anunciar('Anotação excluída');
  });
  dlgNota.addEventListener('close', () => { notaAberta = null; });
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

  // ---------- Versículo como imagem (WhatsApp, Instagram) ----------
  // A imagem é desenhada aqui mesmo, num <canvas>, e compartilhada como arquivo PNG.
  const FORMATOS_IMG = { post: [1080, 1350], quadrado: [1080, 1080], story: [1080, 1920] };
  const FUNDOS_IMG = {
    vinho: { a: '#8a2636', b: '#2e0a12', texto: '#fbf3ea', ref: '#e8c77a', suave: 'rgba(251,243,234,.62)' },
    noite: { a: '#24345e', b: '#0a1024', texto: '#f2f4fb', ref: '#e2c47a', suave: 'rgba(242,244,251,.6)' },
    oliva: { a: '#3c5a45', b: '#142219', texto: '#f3f1e6', ref: '#e6cd86', suave: 'rgba(243,241,230,.6)' },
    ceu: { a: '#7fa7cf', b: '#2f557f', texto: '#ffffff', ref: '#fff1c4', suave: 'rgba(255,255,255,.72)' },
    creme: { a: '#fbf5e8', b: '#ead7ae', texto: '#3a2a1a', ref: '#8a2636', suave: 'rgba(58,42,26,.6)' },
  };
  const NOME_FUNDO = { vinho: 'Vinho', noite: 'Azul noite', oliva: 'Verde oliva', ceu: 'Céu', creme: 'Creme' };
  let imgDados = null, imgCortado = false; // { texto, ref, rotulo }
  let imgFormato = ler('imgFormato', 'post'), imgFundo = ler('imgFundo', 'vinho');
  if (!FORMATOS_IMG[imgFormato]) imgFormato = 'post';
  if (!FUNDOS_IMG[imgFundo]) imgFundo = 'vinho';
  const FONTE_IMG = 'Georgia, "Iowan Old Style", "Noto Serif", "Times New Roman", serif';
  const UI_IMG = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  function quebrarLinhas(ctx, texto, largura) {
    const linhas = [];
    let linha = '';
    for (const p of texto.split(/\s+/)) {
      const tenta = linha ? linha + ' ' + p : p;
      if (ctx.measureText(tenta).width > largura && linha) { linhas.push(linha); linha = p; } else linha = tenta;
    }
    if (linha) linhas.push(linha);
    return linhas;
  }
  function desenharImagem(cv) {
    const [W, H] = FORMATOS_IMG[imgFormato], f = FUNDOS_IMG[imgFundo];
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, f.a); g.addColorStop(1, f.b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const luz = ctx.createRadialGradient(W * 0.85, H * 0.08, 0, W * 0.85, H * 0.08, W * 0.9); // brilho suave no alto
    luz.addColorStop(0, 'rgba(255,255,255,.16)'); luz.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = luz; ctx.fillRect(0, 0, W, H);
    const margem = 96, largura = W - margem * 2;
    const topo = imgFormato === 'story' ? 300 : 150, base = H - (imgFormato === 'story' ? 300 : 150);
    ctx.textBaseline = 'alphabetic';
    // rótulo e aspas grandes
    ctx.fillStyle = f.ref;
    ctx.font = `700 30px ${UI_IMG}`;
    ctx.letterSpacing = '6px';
    if (imgDados.rotulo) ctx.fillText(imgDados.rotulo.toUpperCase(), margem, topo);
    ctx.letterSpacing = '0px';
    ctx.globalAlpha = 0.28;
    ctx.font = `700 260px ${FONTE_IMG}`;
    ctx.fillText('“', margem - 14, topo + (imgDados.rotulo ? 230 : 190));
    ctx.globalAlpha = 1;
    // texto: o maior tamanho que couber
    const caixaTopo = topo + (imgDados.rotulo ? 120 : 80), caixaAltura = base - 170 - caixaTopo;
    let tam = { story: 96, quadrado: 80, post: 88 }[imgFormato], linhas = [], alt = 0;
    for (; tam >= 40; tam -= 2) {
      ctx.font = `400 ${tam}px ${FONTE_IMG}`;
      linhas = quebrarLinhas(ctx, imgDados.texto, largura);
      alt = linhas.length * tam * 1.38;
      if (alt <= caixaAltura) break;
    }
    imgCortado = alt > caixaAltura;
    if (alt > caixaAltura) { // texto longo demais: corta com reticências
      const cabem = Math.max(1, Math.floor(caixaAltura / (tam * 1.38)));
      linhas = linhas.slice(0, cabem);
      linhas[cabem - 1] = linhas[cabem - 1].replace(/[\s,.;:!?]*\S*$/, '') + '…';
      alt = linhas.length * tam * 1.38;
    }
    ctx.fillStyle = f.texto;
    let y = caixaTopo + (caixaAltura - alt) / 2 + tam;
    for (const l of linhas) { ctx.fillText(l, margem, y); y += tam * 1.38; }
    // referência, com um traço dourado
    y += 26;
    ctx.fillStyle = f.ref;
    ctx.fillRect(margem, y - 14, 64, 4);
    ctx.font = `700 40px ${UI_IMG}`;
    ctx.fillText(imgDados.ref, margem + 86, y);
    // rodapé
    ctx.fillStyle = f.suave;
    ctx.font = `500 28px ${UI_IMG}`;
    ctx.fillText('Bíblia Sagrada', margem, base + 60);
    ctx.textAlign = 'right';
    ctx.font = `400 26px ${UI_IMG}`;
    ctx.fillText((location.host + location.pathname).replace(/\/(index\.html)?$/, ''), W - margem, base + 60);
    ctx.textAlign = 'left';
  }
  const dlgImagem = $('#dlg-imagem');
  function atualizarImagem() {
    desenharImagem($('#img-previa'));
    $('#img-estado').textContent = imgCortado ? `O trecho é longo e a imagem mostra só o começo. Selecione menos versículos${imgFormato === 'story' ? '' : ' ou use o formato Story'}.` : '';
    document.querySelectorAll('#img-formatos [data-formato]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.formato === imgFormato)));
    document.querySelectorAll('#img-fundos [data-fundo]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fundo === imgFundo)));
    $('#img-previa').setAttribute('aria-label', `Prévia da imagem: “${imgDados.texto}” ${imgDados.ref}. Fundo ${NOME_FUNDO[imgFundo].toLowerCase()}.`);
  }
  function abrirImagem(texto, ref, rotulo) {
    imgDados = { texto, ref, rotulo: rotulo || '' };
    const podeArquivo = !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] }));
    $('#img-compartilhar').hidden = !podeArquivo;
    $('#img-baixar').className = podeArquivo ? 'btn-secundario' : 'btn-primario';
    atualizarImagem();
    dlgImagem.showModal();
  }
  const nomeArquivoImg = () => 'versiculo-' + semAcento(imgDados.ref).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.png';
  const blobImagem = () => new Promise((ok, erro) => $('#img-previa').toBlob((b) => (b ? ok(b) : erro(new Error('Sem imagem'))), 'image/png'));
  $('#img-formatos').addEventListener('click', (e) => { const b = e.target.closest('[data-formato]'); if (!b) return; imgFormato = b.dataset.formato; guardarLocal('imgFormato', imgFormato); atualizarImagem(); });
  $('#img-fundos').addEventListener('click', (e) => { const b = e.target.closest('[data-fundo]'); if (!b) return; imgFundo = b.dataset.fundo; guardarLocal('imgFundo', imgFundo); atualizarImagem(); });
  $('#img-compartilhar').addEventListener('click', async () => {
    try {
      const arq = new File([await blobImagem()], nomeArquivoImg(), { type: 'image/png' });
      await navigator.share({ files: [arq], title: imgDados.ref });
      dlgImagem.close();
    } catch (e) {
      if (e && e.name === 'AbortError') return; // a pessoa desistiu
      $('#img-estado').textContent = 'Não foi possível compartilhar. Use “Baixar imagem” e envie pela galeria.';
    }
  });
  $('#img-baixar').addEventListener('click', async () => {
    try {
      const url = URL.createObjectURL(await blobImagem());
      const a = document.createElement('a');
      a.href = url; a.download = nomeArquivoImg();
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      $('#img-estado').textContent = 'Imagem baixada ✓';
      anunciar('Imagem baixada');
    } catch { $('#img-estado').textContent = 'Não foi possível gerar a imagem.'; }
  });
  // Nome completo do livro na imagem (Jo 3,16 → João 3,16)
  const refImagem = (nums) => referencia(nums).replace(/^\S+/, atual.id === 'PSA' ? 'Salmo' : POR_ID[atual.id].nome);
  $('#acao-imagem').addEventListener('click', () => {
    const nums = selecionados();
    abrirImagem(limparAspas(nums.map(textoVersiculo).join(' ')), refImagem(nums));
  });
  $('#vers-imagem').addEventListener('click', () => { if (versiculoHoje) abrirImagem(versiculoHoje.texto, versiculoHoje.ref, 'Versículo do dia'); });


  // ---------- Leitura em voz alta ----------
  const sintese = window.speechSynthesis;
  // modo 'biblia': lê os versículos do capítulo aberto; modo 'texto': lê uma lista de trechos (orações, terço, novena, Via-Sacra).
  const fala = { ativa: false, pausada: false, fila: [], i: 0, ficha: 0, modo: 'biblia', trechos: [], aoFim: null, aoParar: null, rotulo: '', rolar: true };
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
  const AVISO_SEM_SOM = 'O áudio não começou. Confira o volume de mídia e o modo silencioso do aparelho. Se você abriu o aplicativo por dentro do WhatsApp ou do Instagram, abra-o no Chrome ou no Safari.';
  // Mostra na barra de áudio por que a leitura não saiu (em vez de simplesmente sumir com a barra).
  function avisoAudio(texto) {
    pararAudio();
    $('#barra-audio').hidden = false;
    $('#audio-pausa').hidden = true;
    $('#audio-parar').textContent = 'Fechar';
    $('#audio-estado').textContent = texto;
  }
  function prepararBarraAudio() {
    $('#barra-audio').hidden = false;
    $('#audio-pausa').hidden = false;
    $('#audio-pausa').textContent = 'Pausar';
    $('#audio-parar').textContent = 'Parar';
  }
  // Em celulares, cancel() seguido de speak() no mesmo instante costuma engolir a fala nova.
  // Por isso só se cancela quando há algo tocando e, nesse caso, a fala nova espera um instante.
  function interromperVoz() {
    const ocupada = sintese.speaking || sintese.pending;
    if (ocupada) sintese.cancel();
    return ocupada;
  }
  function comecarFala(esperar) {
    if (!esperar) { falarProximo(); return; } // direto no toque da pessoa: o iPhone exige isso na primeira fala
    const ficha = fala.ficha;
    setTimeout(() => { if (ficha === fala.ficha && fala.ativa && !fala.pausada) falarProximo(); }, 250);
  }
  function enunciar(texto, semVoz) {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    const vozes = sintese.getVoices();
    const voz = semVoz ? null : vozes.find((v) => v.name === ajustes.voz) || vozes.find((v) => /^pt.BR/i.test(v.lang)) || vozes.find((v) => /^pt/i.test(v.lang));
    if (voz) { u.voice = voz; u.lang = String(voz.lang).replace('_', '-'); } // o Android informa "pt_BR"
    u.rate = Number(ajustes.velocidade) || 1;
    const ficha = fala.ficha;
    let comecou = false;
    // Se a voz escolhida não funcionar neste aparelho, tenta uma vez com a voz padrão; se ainda assim não sair som, avisa.
    const semSom = () => {
      if (ficha !== fala.ficha || !fala.ativa) return;
      if (semVoz) { avisoAudio(AVISO_SEM_SOM); return; }
      fala.ficha++;
      sintese.cancel();
      const nova = fala.ficha;
      setTimeout(() => { if (nova === fala.ficha && fala.ativa && !fala.pausada) enunciar(texto, true); }, 300);
    };
    const vigia = setTimeout(() => { if (!comecou && !(sintese.speaking && !sintese.pending)) semSom(); }, 4000);
    u.onstart = () => { comecou = true; };
    u.onend = () => { clearTimeout(vigia); if (ficha === fala.ficha && fala.ativa) { fala.i++; falarProximo(); } };
    u.onerror = (e) => {
      clearTimeout(vigia);
      if (ficha !== fala.ficha || e.error === 'interrupted' || e.error === 'canceled') return;
      if (!semVoz && /voice|language/.test(e.error || '')) semSom();
      else avisoAudio(e.error === 'not-allowed' ? 'O navegador bloqueou o áudio. Toque de novo em “Ouvir”.' : AVISO_SEM_SOM);
    };
    fala.atual = u; // evita coleta de lixo antes do fim da fala
    if (sintese.paused) sintese.resume(); // alguns celulares deixam a voz "pausada" depois de uma interrupção
    sintese.speak(u);
  }
  const desmarcarTrechos = () => document.querySelectorAll('#oracoes .lendo').forEach((el) => el.classList.remove('lendo'));
  // Trechos de um bloco de oração, na ordem da página. Citações bíblicas (links) não são lidas;
  // textos longos são divididos em frases, porque alguns navegadores cortam falas compridas.
  function trechosDe(alvo) {
    const lista = [];
    alvo.querySelectorAll('h1, .nov-tema, .terco-titulo, .ora-hoje, .ora-texto h2, .ora-texto p, .ora-texto li').forEach((el) => {
      const c = document.createElement('div');
      c.innerHTML = el.innerHTML.replace(/<br\s*\/?>/gi, '\n');
      c.querySelectorAll('a').forEach((a) => { if (!/^#\/oracoes/.test(a.getAttribute('href') || '')) a.remove(); });
      c.querySelectorAll('.ora-vr, small').forEach((x) => x.remove());
      const texto = c.textContent.replace(/\s+/g, ' ').trim();
      if (!/[A-Za-zÀ-ÿ]{3}/.test(texto.replace(/^(Leia|Leitura)(?![A-Za-zÀ-ÿ])/, ''))) return;
      let parte = '';
      (texto.length > 220 ? (texto.match(/[^.;!?:]+[.;!?:]*\s*/g) || [texto]).map((f) => f.trim()).filter(Boolean) : [texto]).forEach((frase) => {
        if (parte && (parte + ' ' + frase).length > 220) { lista.push({ el, texto: parte }); parte = frase; } else parte = parte ? parte + ' ' + frase : frase;
      });
      if (parte) lista.push({ el, texto: parte });
    });
    // Um subtítulo sem nada para ler depois dele (por exemplo, só a citação bíblica) fica de fora.
    return lista.filter((x, i) => x.el.tagName !== 'H2' || (lista[i + 1] && lista[i + 1].el.tagName !== 'H2'));
  }
  function ouvirTrechos(trechos, op = {}) {
    if (!sintese) { anunciar('Este navegador não oferece leitura em voz alta.'); return false; }
    if (!trechos.length) return false;
    fala.ficha++;
    const ocupada = interromperVoz();
    desmarcarTrechos();
    Object.assign(fala, { modo: 'texto', trechos, i: 0, ativa: true, pausada: false, aoFim: op.aoFim || null, aoParar: op.aoParar || null, rotulo: op.rotulo || 'Lendo', rolar: op.rolar !== false });
    prepararBarraAudio();
    comecarFala(ocupada);
    return true;
  }
  function falarProximo() {
    if (!fala.ativa) return;
    if (fala.modo === 'texto') {
      if (fala.i >= fala.trechos.length) { const fim = fala.aoFim; if (!(fim && fim() === true)) pararAudio(); return; }
      const t = fala.trechos[fala.i];
      desmarcarTrechos();
      t.el.classList.add('lendo');
      if (fala.rolar && fala.trechos[fala.i - 1]?.el !== t.el) t.el.scrollIntoView({ block: 'center' });
      $('#audio-estado').textContent = fala.rotulo;
      enunciar(t.texto);
      return;
    }
    if (fala.i >= fala.fila.length) {
      const prox = vizinho(1);
      if (prox) { continuarAudio = true; fala.ficha++; irPara(prox.id, prox.cap); } else pararAudio();
      return;
    }
    const n = fala.fila[fala.i];
    const texto = textoVersiculo(n);
    if (!texto) { fala.i++; falarProximo(); return; }
    marcarLendo(n);
    $('#audio-estado').textContent = `Lendo ${referencia([n])}`;
    enunciar(texto);
  }
  function ouvir(desde = 1) {
    if (!sintese) { anunciar('Este navegador não oferece leitura em voz alta.'); return; }
    fala.ficha++;
    const ocupada = interromperVoz();
    const nums = [...new Set([...elCap.querySelectorAll('.v[data-v]')].map((s) => Number(s.dataset.v)))];
    fala.fila = nums.filter((n) => n >= desde);
    fala.i = 0; fala.ativa = true; fala.pausada = false; fala.modo = 'biblia'; fala.aoFim = null; fala.aoParar = null;
    btnOuvir.setAttribute('aria-pressed', 'true');
    prepararBarraAudio();
    comecarFala(ocupada);
  }
  function pararAudio() {
    if (!fala.ativa) return;
    fala.ficha++;
    fala.ativa = false; fala.pausada = false;
    sintese.cancel();
    marcarLendo(null);
    desmarcarTrechos();
    btnOuvir.setAttribute('aria-pressed', 'false');
    document.querySelectorAll('button[data-ouvir][aria-pressed="true"]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.querySelector('span').textContent = 'Ouvir'; });
    $('#barra-audio').hidden = true;
    $('#audio-estado').textContent = '';
    const aoParar = fala.aoParar;
    fala.modo = 'biblia'; fala.aoFim = null; fala.aoParar = null; fala.trechos = [];
    if (aoParar) aoParar();
  }
  btnOuvir.addEventListener('click', () => { if (fala.ativa) pararAudio(); else ouvir(1); });
  $('#audio-parar').addEventListener('click', () => { if (!fala.ativa) $('#barra-audio').hidden = true; pararAudio(); }); // também fecha um aviso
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
  const dataPedido = (iso) => escHtml(dataBr(iso));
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
  const SINCRONIZADOS = ['favoritos', 'marcas', 'notas', 'posicao', 'planos'];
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
    ajustarTopo();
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
  const docLocal = () => ({ favoritos, marcas, notas, destaques: destaquesCompat(), posicao: ler('posicao', null), planos: lerPlanos() });
  function aplicarDados(d) {
    favoritos = (Array.isArray(d.favoritos) ? d.favoritos : []).filter((f) => f && POR_ID[f.id]);
    marcas = d.marcas && typeof d.marcas === 'object' ? { ...d.marcas } : migrarDestaques(d.destaques, {});
    notas = d.notas && typeof d.notas === 'object' ? { ...d.notas } : {};
    guardarLocal('favoritos', favoritos);
    guardarLocal('marcas', marcas);
    guardarLocal('notas', notas);
    guardarLocal('planos', d.planos && typeof d.planos === 'object' ? d.planos : {});
    if (!$('#inicio').hidden) cartaoPlanos();
    if (!$('#ora-planos').hidden) mostrar(); // redesenha a tela do plano com o progresso da conta
    listarFavoritos();
    atualizarBotaoFavorito();
    pintarCapitulo();
    if (!$('#ora-anotacoes').hidden) mostrar();
    if ($('#biblia').hidden && d.posicao && POR_ID[d.posicao.id]) { guardarLocal('posicao', d.posicao); atualizarCartao(); }
  }
  function mesclar(remoto) {
    const favs = [];
    (remoto.favoritos || []).forEach((f) => { if (f && POR_ID[f.id] && !favs.some((x) => x.id === f.id && x.cap === f.cap)) favs.push(f); });
    favs.sort((a, b) => POR_ID[a.id].pos - POR_ID[b.id].pos || a.cap - b.cap);
    const marcasJuntas = { ...(remoto.marcas || migrarDestaques(remoto.destaques, {})), ...marcas }; // neste aparelho vale a cor daqui
    const notasJuntas = { ...(remoto.notas || {}) }; // de cada versículo, fica a anotação mais recente
    for (const [k, v] of Object.entries(notas)) if (!notasJuntas[k] || (v.em || 0) >= (notasJuntas[k].em || 0)) notasJuntas[k] = v;
    const planos = { ...(remoto.planos || {}) }; // junta os dias lidos; vale o início mais antigo
    for (const [k, e] of Object.entries(lerPlanos())) {
      const r = planos[k];
      planos[k] = !r ? e : { inicio: r.inicio < e.inicio ? r.inicio : e.inicio, feitos: [...new Set([...(r.feitos || []), ...(e.feitos || [])])].sort((a, b) => a - b) };
    }
    return { planos, favoritos: favs, marcas: marcasJuntas, notas: notasJuntas, posicao: ler('posicao', null) || remoto.posicao || null };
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
