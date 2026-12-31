{
const $ = function (s) { return document.querySelector(s); };
const por = {}; ITENS.forEach(function (i) { por[i.id] = i; });
const num = function (n) { return n.toFixed(2).replace('.', ','); };
const hoje = (function () { const h = new Date(); const c = h.getFullYear() + '-' + (h.getMonth() + 1) + '-' + h.getDate();
  const m = { '2026-12-31': '31', '2027-1-1': '1', '2027-1-2': '2', '2027-1-3': '3', '2027-1-4': '4', '2027-1-5': '5', '2027-1-6': '6' }; return m[c] || '31'; })();
let dia = hoje, tipo = '', filtros = [], salvos = {}, sorteado = null;
try { salvos = JSON.parse(localStorage.getItem('mm-lista')) || {}; } catch (e) {}
Object.keys(salvos).forEach(function (k) { if (!por[k]) delete salvos[k]; });
function guardar() { try { localStorage.setItem('mm-lista', JSON.stringify(salvos)); } catch (e) {} }
let relogio;
function aviso(t) { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(relogio); relogio = setTimeout(function () { e.className = ''; }, 2200); }

function foto(f, w) { return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(FOTOS[f][0]) + '?width=' + w; }
function cartao(id) {
  const i = por[id], on = id in salvos;
  const bt = '<button class="quero" data-quero="' + id + '" aria-pressed="' + on + '" aria-label="Guardar ' + i.n + ' na lista"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2z"/></svg></button>';
  const g = GOOGLE[id], temPano = g && g[0] !== null;
  const topo = temPano && !i.f ? '<div class="foto pano" data-pano="' + id + '"><button class="g360" data-girar="' + id + '">Girar 360°</button>' + bt + '</div>' : i.f ? '<div class="foto"><img loading="lazy" src="' + foto(i.f, 640) + '" alt="' + (i.t === 'noite' ? 'Orla de Maceió' : i.n) + '">' + (temPano ? '<button class="g360" data-abrir="' + id + '">Ver em 360° no Google</button>' : '') + bt + '</div>'
    : '<div class="foto sem">' + (i.cozinha || TIPOS[i.t]) + bt + '</div>';
  const mapa = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((i.t === 'comer' ? 'Restaurante ' : '') + i.n + ' ' + i.onde.split(',')[0] + ' Alagoas') + (g && g[3] ? '&query_place_id=' + g[3] : '');
  return '<div class="item">' + topo + '<div class="corpo">' + (i.tags.includes('pedido') ? '<span class="ped">Pedido da família</span>' : i.tags.includes('video') ? '<span class="ped vid">Do vídeo</span>' : '') + '<h3>' + i.n + '</h3><p class="onde">' + i.onde + '</p>' + (i.nota ? '<p class="nota">' + i.nota + '</p>' : '') +
    '<p>' + i.x + '</p><p class="dica">' + i.d + '</p><p class="preco">' + i.preco + '</p><p class="links"><a target="_blank" rel="noopener" href="' + mapa + '">' + (i.t === 'comer' || i.t === 'praia' || g ? 'Fotos e mapa no Google' : 'Ver no mapa') + '</a><a target="_blank" rel="noopener" href="' + FONTES[i.s][1] + '">Fonte</a></p></div></div>';
}

// panoramas do Google: carregam só enquanto aparecem na tela
function pano(id) { const g = GOOGLE[id]; return '<iframe title="Panorama do Google: ' + por[id].n + '" allowfullscreen src="https://maps.google.com/maps?layer=c&cbll=' + g[0] + ',' + g[1] + '&cbp=11,' + g[2] + ',0,0,0&output=svembed&hl=pt-BR"></iframe>'; }
const olho = new IntersectionObserver(function (l) { l.forEach(function (e) {
  const c = e.target, f = c.querySelector('iframe');
  if (e.isIntersecting && !f) c.insertAdjacentHTML('afterbegin', pano(c.dataset.pano));
  else if (!e.isIntersecting && f) { f.remove(); c.classList.remove('livre'); const b = c.querySelector('.g360'); if (b) b.hidden = false; }
}); }, { threshold: 0.15 });
new MutationObserver(function () { document.querySelectorAll('[data-pano]:not([data-ok])').forEach(function (c) { c.dataset.ok = 1; olho.observe(c); }); }).observe($('main'), { childList: true, subtree: true });

function hora(h) { const p = h.split(':'); return +p[0] + p[1] / 60; }
function curva(d) {
  const n = DIAS.indexOf(d), ant = n ? DIAS[n - 1].mare.slice(-1)[0] : ANTES, dep = n < 6 ? DIAS[n + 1].mare[0] : DEPOIS;
  const p = [[hora(ant[0]) - 24, ant[1]]].concat(d.mare.map(function (m) { return [hora(m[0]), m[1]]; }), d.noite ? [[hora(d.noite[0]), d.noite[1]]] : [], [[hora(dep[0]) + 24, dep[1]]]); // d.noite: alta estimada, sem rótulo
  const W = $('#dia').clientWidth || 360, H = W > 800 ? 230 : 190, X = function (h) { return h / 24 * W; }, Y = function (a) { return H - 34 - a / 2 * (H - 78); };
  let pts = '';
  for (let k = 0; k < p.length - 1; k++) for (let s = 0; s <= 24; s++) {
    const t = s / 24, h = p[k][0] + (p[k + 1][0] - p[k][0]) * t, a = p[k][1] + (p[k + 1][1] - p[k][1]) * (1 - Math.cos(Math.PI * t)) / 2;
    if (h >= -1 && h <= 25) pts += X(h).toFixed(1) + ',' + Y(a).toFixed(1) + ' ';
  }
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Maré do dia: ' + d.mare.map(function (m) { return m[0] + ', ' + num(m[1]) + ' metro'; }).join('; ') + '">';
  s += '<rect x="' + X(5) + '" y="0" width="' + X(12.83) + '" height="' + H + '" fill="#fff" opacity=".28"/>';
  s += '<polygon points="' + X(-1) + ',' + H + ' ' + pts + X(25) + ',' + H + '" fill="#07344b"/>';
  s += '<line x1="0" x2="' + W + '" y1="' + Y(0.5) + '" y2="' + Y(0.5) + '" stroke="#ffcb3d" stroke-width="2" stroke-dasharray="5 5"/>';
  d.mare.forEach(function (m) {
    const h = hora(m[0]), x = Math.min(W - 27, Math.max(27, X(h))), y = Y(m[1]), baixa = m[1] < 1, ok = m[1] <= 0.5 && h > 5 && h < 17.8;
    s += '<circle cx="' + X(h) + '" cy="' + y + '" r="' + (ok ? 8 : 5) + '" fill="' + (ok ? '#ffcb3d' : '#fff') + '" stroke="#07344b" stroke-width="2"/>';
    s += '<text x="' + x + '" y="' + (y - 28) + '" text-anchor="middle">' + m[0] + '</text><text x="' + x + '" y="' + (y - 13) + '" text-anchor="middle">' + num(m[1]) + ' m</text>';
  });
  return s + '<text class="claro" x="' + (W - 8) + '" y="' + (H - 9) + '" text-anchor="end">Linha amarela: 0,5 m, limite para piscinas</text></svg>';
}
function verDia() {
  $('#dias-bt').innerHTML = DIAS.map(function (d) { return '<button data-dia="' + d.k + '" class="' + (d.bom ? 'bom' : '') + '" aria-pressed="' + (d.k === dia) + '" aria-label="' + d.nome + '"><b>' + d.k + '</b>' + d.s + '</button>'; }).join('');
  const d = DIAS.find(function (x) { return x.k === dia; });
  $('#dia').innerHTML = '<p class="lema"><i></i>Dias com maré boa de manhã para as piscinas naturais</p><div class="painel"><div class="painel-t"><h2>' + d.nome + '</h2><p>' + d.r + '</p><p class="clima">Previsão de 31/12: ' + d.min + ' a ' + d.max + ' °C, ' + d.chuva + '% de chance de chuva. A faixa clara é o período com sol.</p></div><div class="mare">' + curva(d) + '</div></div>' +
    '<h2>Três jeitos de viver este dia</h2><p>Troquem, misturem ou ignorem. Toquem no coração para guardar.</p><div class="rot">' +
    d.ideias.map(function (r) { return '<article><h3>' + r[0] + '</h3><p>' + r[1] + '</p><div class="trilho" tabindex="0" role="group" aria-label="' + r[0] + '">' + r[2].map(cartao).join('') + '</div></article>'; }).join('') +
    '</div><div class="sorte"><h3>Ninguém decide?</h3><p>Sorteiem uma ideia que não depende da maré.</p><button class="bt" id="sortear">Sortear uma ideia</button><div id="saiu"></div></div>';
  sorteado = null;
}

function semAcento(t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function verGrade() {
  $('#tipos').innerHTML = [['', 'Tudo']].concat(Object.entries(TIPOS)).map(function (t) { return '<button data-tipo="' + t[0] + '" aria-pressed="' + (tipo === t[0]) + '">' + t[1] + '</button>'; }).join('');
  $('#filtros').innerHTML = Object.entries(FILTROS).map(function (t) { return '<button data-filtro="' + t[0] + '" aria-pressed="' + filtros.includes(t[0]) + '">' + t[1] + '</button>'; }).join('');
  const q = semAcento($('#q').value.trim());
  const l = ITENS.filter(function (i) { return (!tipo || i.t === tipo) && filtros.every(function (f) { return i.tags.includes(f); }) && (!q || semAcento([i.n, i.onde, i.x, i.d, i.cozinha || ''].join(' ')).includes(q)); });
  $('#qtd').textContent = l.length ? l.length + (l.length > 1 ? ' ideias' : ' ideia') : 'Nada com esses filtros. Tirem um deles ou busquem outra palavra.';
  $('#grade').innerHTML = l.map(function (i) { return cartao(i.id); }).join('');
}

const nomeDia = function (k) { const d = DIAS.find(function (x) { return x.k === k; }); return d ? d.nome : 'Sem dia definido'; };
function codigo() { return Object.keys(salvos).map(function (k) { return k + (salvos[k] ? '.' + salvos[k] : ''); }).join('_'); }
function link() { return location.href.split(/[?#]/)[0] + '?l=' + codigo() + '#lista'; }
function grupos() { return DIAS.map(function (d) { return d.k; }).concat(['']).map(function (k) { return [k, Object.keys(salvos).filter(function (i) { return salvos[i] === k; })]; }).filter(function (g) { return g[1].length; }); }
function verLista() {
  const n = Object.keys(salvos).length; $('#conta').textContent = n || '';
  if (!n) { $('#lista').innerHTML = '<div class="vazio"><p>A lista está vazia. Toquem no coração das ideias que gostarem e elas aparecem aqui, prontas para separar por dia e mandar no grupo.</p><a class="bt" href="#explorar">Explorar ideias</a></div>'; return; }
  $('#lista').innerHTML = '<p>Escolham um dia para cada ideia, se quiserem, e mandem para a família.</p><div class="acoes"><a class="bt" target="_blank" rel="noopener" id="zap">Mandar no WhatsApp</a><button class="bt claro" id="copiar">Copiar link da lista</button></div>' +
    grupos().map(function (g) { return '<div class="grupo"><h3>' + nomeDia(g[0]) + '</h3>' + g[1].map(function (id) { const i = por[id];
      return '<div class="linha"><div><b>' + i.n + '</b><small>' + i.onde + '</small></div><select data-dia-de="' + id + '" aria-label="Dia para ' + i.n + '"><option value="">Sem dia</option>' + DIAS.map(function (d) { return '<option value="' + d.k + '"' + (salvos[id] === d.k ? ' selected' : '') + '>' + d.s + ' ' + d.d + '</option>'; }).join('') + '</select><button data-tirar="' + id + '" aria-label="Tirar ' + i.n + '">×</button></div>'; }).join('') + '</div>'; }).join('');
  $('#zap').href = 'https://wa.me/?text=' + encodeURIComponent('Nossa lista de Maceió\n\n' + grupos().map(function (g) { return '*' + nomeDia(g[0]) + '*\n' + g[1].map(function (i) { return '- ' + por[i].n; }).join('\n'); }).join('\n\n') + '\n\nVer e escolher: ' + link());
}

let recebida = {};
(new URLSearchParams(location.search).get('l') || '').split('_').forEach(function (p) { const a = p.split('.'); if (por[a[0]]) recebida[a[0]] = DIAS.some(function (d) { return d.k === a[1]; }) ? a[1] : ''; });
function verRecebida() {
  const ids = Object.keys(recebida).filter(function (i) { return !(i in salvos); });
  $('#recebida').innerHTML = ids.length ? '<div class="receb"><h3>Alguém mandou ideias</h3><p>' + ids.map(function (i) { return por[i].n; }).join(', ') + '.</p><button class="bt" id="juntar">Juntar à minha lista</button></div>' : '';
}

function tela() {
  let h = location.hash.slice(1); if (!['dias', 'explorar', 'lista', 'avisos'].includes(h)) h = 'dias';
  document.querySelectorAll('main>section').forEach(function (s) { s.hidden = s.id !== 'v-' + h; });
  document.querySelectorAll('.abas a').forEach(function (a) { if (a.hash === '#' + h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (h === 'dias') verDia(); if (h === 'explorar') verGrade(); if (h === 'lista') { verRecebida(); verLista(); }
}
function subir() { const c = $('.capa').offsetHeight; if (scrollY > c) scrollTo(0, c); }

document.addEventListener('click', function (e) {
  const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if (s.quero) { if (s.quero in salvos) { delete salvos[s.quero]; aviso('Tirado da lista'); } else { salvos[s.quero] = $('#v-dias').hidden ? '' : dia; aviso($('#v-dias').hidden ? 'Guardado na lista' : 'Guardado para ' + nomeDia(dia).split(',')[0].toLowerCase()); }
    guardar(); verLista(); document.querySelectorAll('[data-quero="' + s.quero + '"]').forEach(function (x) { x.setAttribute('aria-pressed', s.quero in salvos); }); }
  else if (s.dia) { dia = s.dia; verDia(); $('[data-dia="' + dia + '"]').focus({ preventScroll: true }); }
  else if ('tipo' in s) { tipo = s.tipo; verGrade(); $('[data-tipo="' + tipo + '"]').focus(); }
  else if (s.filtro) { filtros = filtros.includes(s.filtro) ? filtros.filter(function (f) { return f !== s.filtro; }) : filtros.concat(s.filtro); verGrade(); $('[data-filtro="' + s.filtro + '"]').focus(); }
  else if (s.tirar) { delete salvos[s.tirar]; guardar(); verLista(); }
  else if (s.girar) { b.closest('.foto').classList.add('livre'); b.hidden = true; }
  else if (s.abrir) { const f = b.closest('.foto'); f.classList.add('pano', 'livre'); f.insertAdjacentHTML('beforeend', pano(s.abrir)); f.append(f.querySelector('.quero')); b.remove(); }
  else if (s.ir) { dia = s.ir; verDia(); $('.esc').scrollIntoView(); }
  else if (b.id === 'todos') { PEDIDOS.forEach(function (p) { p[1].forEach(function (i) { if (!(i in salvos)) salvos[i] = p[0]; }); }); guardar(); verLista(); verDia(); aviso('Guardados na lista, já com o dia'); }
  else if (b.id === 'sortear') { const l = ITENS.filter(function (i) { return i.t !== 'noite' && i.t !== 'comer' && i.tags.includes('semmare') && i.id !== sorteado && !(dia === '6' && i.id === 'roda'); }); sorteado = l[Math.floor(Math.random() * l.length)].id; $('#saiu').innerHTML = cartao(sorteado); }
  else if (b.id === 'juntar') { Object.keys(recebida).forEach(function (i) { if (!(i in salvos)) salvos[i] = recebida[i]; }); guardar(); verRecebida(); verLista(); aviso('Lista juntada'); }
  else if (b.id === 'copiar') { navigator.clipboard.writeText(link()).then(function () { aviso('Link copiado'); }, function () { aviso('Não deu para copiar. Usem o botão do WhatsApp.'); }); }
});
document.addEventListener('change', function (e) { const id = e.target.dataset.diaDe; if (id) { salvos[id] = e.target.value; guardar(); verLista(); } });
$('#q').addEventListener('input', verGrade);
addEventListener('hashchange', function () { tela(); subir(); });
let larg = innerWidth; addEventListener('resize', function () { if (innerWidth !== larg) { larg = innerWidth; if (!$('#v-dias').hidden) $('.mare').innerHTML = curva(DIAS.find(function (x) { return x.k === dia; })); } });

$('#pedidos').innerHTML = PEDIDOS.map(function (p) { const d = DIAS.find(function (x) { return x.k === p[0]; }); return '<li><button data-ir="' + p[0] + '"><i><b>' + p[0] + '</b>' + d.s + '</i><span><strong>' + p[1].map(function (i) { return por[i].n; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '</strong>' + p[2] + '</span></button></li>'; }).join('');
$('#avisos').innerHTML = AVISOS.map(function (a) { return '<article><h3>' + a[0] + '</h3><p>' + a[1] + '</p><a target="_blank" rel="noopener" href="' + FONTES[a[2]][1] + '">' + FONTES[a[2]][0] + '</a></article>'; }).join('');
$('#fontes').innerHTML = Object.values(FONTES).map(function (f) { return '<li><a target="_blank" rel="noopener" href="' + f[1] + '">' + f[0] + '</a></li>'; }).join('');
$('#creditos').innerHTML = Object.values(FOTOS).map(function (f) { return '<li><a target="_blank" rel="noopener" href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f[0].replace(/ /g, '_')) + '">' + f[0].replace(/\.\w+$/, '') + '</a>, ' + f[1] + ', ' + f[2] + '</li>'; }).join('');
verLista(); tela();
}
