/* Blog Gleyce Paula: lê os artigos da planilha do Google e monta as páginas.
   A planilha "Blog Gleyce Paula - Artigos (alimenta o site)" fica no Google Drive do escritório. */
(function () {
  var SHEET = '1hB_JkF7d6PSZX3PoWETg6R94SmrUp_483TG1PT3CQVg';
  var WA = '5531971164871';
  var SYM = '<svg class="sym" viewBox="8 8 84 84" aria-hidden="true"><g fill="none" stroke="#B79764" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M79.8 25.3 A40 40 0 1 0 89.5 56.3 L54 56.3"/><path d="M54 89.8 V23.5 H69 A13.25 13.25 0 0 1 69 50 H54"/></g></svg>';

  /* Ilustrações em traço dourado: aparecem sempre, e a foto entra por cima quando carrega */
  var G = 'fill="none" stroke="#B79764" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var ILU = {
    calendario: '<rect x="70" y="42" width="160" height="128" rx="6"/><path d="M70 72h160M104 30v24M196 30v24"/><path d="M96 96h18M136 96h18M176 96h18M96 120h18M136 120h18M176 120h18M96 144h18M136 144h18"/><circle cx="185" cy="144" r="13"/>',
    relogio: '<circle cx="150" cy="100" r="62"/><circle cx="150" cy="100" r="54" stroke-dasharray="2 9"/><path d="M150 100V62M150 100l28 18"/><circle cx="150" cy="100" r="4"/><path d="M118 30l-16 14M182 30l16 14"/>',
    saude: '<rect x="96" y="40" width="108" height="120" rx="10"/><path d="M150 72v56M122 100h56"/><path d="M212 150l34-34M238 108l16 16M226 120l10 10"/>',
    celular: '<rect x="118" y="26" width="64" height="148" rx="12"/><path d="M140 40h20M144 160h12"/><circle cx="150" cy="96" r="18"/><path d="M146 88l12 8-12 8z"/><path d="M200 70c12 8 12 44 0 52M214 58c22 14 22 62 0 76"/>',
    contrato: '<path d="M100 28h80l28 28v116H100z"/><path d="M180 28v28h28"/><path d="M118 80h72M118 98h72M118 116h52"/><path d="M118 150c10-12 18 8 28-4s16 4 24-2"/><path d="M214 120l26-26 10 10-26 26-14 4z"/>',
    porta: '<path d="M96 172V36h80v136"/><path d="M176 36l-40 14v136l40-14"/><circle cx="146" cy="110" r="3"/><path d="M196 104h46M228 90l14 14-14 14"/><path d="M80 172h120"/>',
    carteira: '<rect x="92" y="36" width="116" height="136" rx="8"/><path d="M92 64h116"/><circle cx="150" cy="104" r="18"/><path d="M120 146c8-16 52-16 60 0"/><path d="M110 50h30"/>',
    balanca: '<path d="M150 34v128M110 162h80M98 62h104"/><path d="M98 62l-22 48h44zM202 62l-22 48h44z"/><circle cx="150" cy="34" r="5"/>'
  };
  function ilustra(tema) {
    var d = ILU[tema] || ILU.balanca;
    return '<svg class="ilu" viewBox="0 0 300 200" aria-hidden="true"><g ' + G + '>' + d + '</g></svg>';
  }
  function foto(id, w) { return id ? 'https://images.unsplash.com/' + id + '?auto=format&fit=crop&w=' + (w || 900) + '&q=72' : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // a planilha Google devolve datas como "Date(2026,11,26)" (mês começa em 0); converte para AAAA-MM-DD
  function isoData(v) {
    var m = /^Date\((\d+),(\d+),(\d+)/.exec(String(v || ''));
    return m ? m[1] + '-' + ('0' + (+m[2] + 1)).slice(-2) + '-' + ('0' + m[3]).slice(-2) : v;
  }
  function dataBR(iso) {
    var m = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
    var p = String(iso).split('-'); return p.length === 3 ? (+p[2]) + ' ' + m[+p[1] - 1] + ' ' + p[0] : iso;
  }
  function wa(msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); }

  /* Lê a planilha (Google Visualization, sem chave e sem login) */
  function carregar(cb) {
    var nome = '__gp' + Date.now(), feito = false, s = document.createElement('script');
    var t = setTimeout(function () { if (!feito) { feito = true; cb(null); } }, 7000);
    window[nome] = function (resp) {
      if (feito) return; feito = true; clearTimeout(t);
      try {
        var cols = resp.table.cols.map(function (c) { return c.label || c.id; });
        var rows = resp.table.rows.map(function (r) {
          var o = {}; r.c.forEach(function (c, i) { o[cols[i]] = c && c.v != null ? String(c.v) : ''; }); o.data = isoData(o.data); return o;
        }).filter(function (o) { return o.slug && o.publicado.toLowerCase() !== 'não' && o.publicado.toLowerCase() !== 'nao'; });
        cb(rows);
      } catch (e) { cb(null); }
    };
    s.src = 'https://docs.google.com/spreadsheets/d/' + SHEET + '/gviz/tq?headers=1&sheet=Artigos&tqx=responseHandler:' + nome;
    s.onerror = function () { if (!feito) { feito = true; clearTimeout(t); cb(null); } };
    document.head.appendChild(s);
  }
  function ordenar(rows) {
    return rows.slice().sort(function (a, b) {
      var h = (b.em_alta === 'sim') - (a.em_alta === 'sim'); return h || String(b.data).localeCompare(String(a.data));
    });
  }

  function card(a) {
    var hot = a.em_alta === 'sim' ? '<span class="hot">Em alta</span>' : '';
    return '<a class="card" href="/artigo?s=' + encodeURIComponent(a.slug) + '" data-cat="' + esc(a.publico) + '">' +
      '<div class="cover">' + ilustra(a.tema) + (a.foto ? '<img src="' + foto(a.foto) + '" alt="' + esc(a.alt) + '" loading="lazy" onerror="this.remove()">' : '') + '<span>' + esc(a.capa) + '</span></div>' +
      '<div class="body"><div class="meta">' + hot + '<span class="tag">' + esc(a.etiqueta) + '</span><time datetime="' + esc(a.data) + '">' + dataBR(a.data) + '</time></div>' +
      '<h2>' + esc(a.titulo) + '</h2><p>' + esc(a.resumo) + '</p><span class="more">Ler ' + (a.tipo === 'julgado' ? 'julgado' : 'artigo') + '</span></div></a>';
  }

  function filtros() {
    var btns = document.querySelectorAll('.filters button');
    for (var i = 0; i < btns.length; i++) btns[i].onclick = function () {
      var f = this.getAttribute('data-f');
      for (var j = 0; j < btns.length; j++) btns[j].setAttribute('aria-pressed', btns[j] === this);
      document.querySelectorAll('.card').forEach(function (c) { c.hidden = f !== 'todos' && (' ' + c.getAttribute('data-cat') + ' ').indexOf(' ' + f + ' ') < 0; });
      document.querySelectorAll('section.posts').forEach(function (s) { s.hidden = !Array.prototype.some.call(s.querySelectorAll('.card'), function (c) { return !c.hidden; }); });
    };
  }

  /* Botões de WhatsApp: mensagem conforme o público e o artigo */
  function ligarWhats(titulo) {
    var base = titulo ? 'Olá, Dra. Gleyce! Li no seu blog o artigo "' + titulo + '"' : 'Olá, Dra. Gleyce! Vim pelo seu blog';
    var M = { padrao: base + ' e gostaria de conversar sobre a minha situação.', empresa: base + '. Tenho uma empresa e gostaria de conversar.', trab: base + '. Sou trabalhador(a) e gostaria de uma orientação.' };
    document.querySelectorAll('a.wa').forEach(function (a) { a.href = wa(M[a.getAttribute('data-msg')] || M.padrao); a.target = '_blank'; a.rel = 'noopener'; });
  }
  /* Botão fixo que acompanha a leitura */
  function botaoFixo() {
    if (document.getElementById('fixo')) return;
    var d = document.createElement('div'); d.id = 'fixo'; d.className = 'fixo';
    d.innerHTML = '<a class="wa" data-msg="padrao" href="#"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg><span>Falar com a Dra. Gleyce</span></a>';
    document.body.appendChild(d);
    var fim = document.querySelector('.final');
    function upd() {
      var y = window.scrollY > 380, f = fim && fim.getBoundingClientRect().top < window.innerHeight - 40;
      d.classList.toggle('show', y && !f);
    }
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }
  /* Caixa de contato no meio do artigo */
  function ctaMeio() {
    var c = document.querySelector('.content'); if (!c || c.querySelector('.cta-mid')) return;
    var alvo = Array.prototype.filter.call(c.querySelectorAll('h2'), function (h) { return /O que cada lado/i.test(h.textContent); })[0] || c.querySelectorAll('h2')[2];
    if (!alvo) return;
    var box = document.createElement('div'); box.className = 'cta-mid';
    box.innerHTML = '<div><b>Está passando por isso?</b><p>Me conte o que está acontecendo. Eu analiso o seu caso e explico os caminhos, em linguagem simples.</p></div><div class="cta-row"><a class="btn wa" data-msg="empresa" href="#">Sou empresa</a><a class="btn ghost wa" data-msg="trab" href="#">Sou trabalhador</a></div>';
    alvo.parentNode.insertBefore(box, alvo);
  }

  function artigoHTML(a) {
    return '<header class="article-head"><div class="narrow"><a class="back" href="/blog">← Todos os artigos</a><span class="kicker">' + esc(a.etiqueta) + '</span>' +
      '<h1>' + esc(a.titulo) + '</h1><p class="lead">' + esc(a.abertura) + '</p>' +
      '<div class="meta"><span>Por <b>Gleyce Paula</b>, advogada trabalhista · OAB/MG 249.056</span><time datetime="' + esc(a.data) + '">' + dataBR(a.data) + '</time><span>' + esc(a.leitura) + '</span></div></div></header>' +
      '<div class="narrow content"><figure class="hero-img"><div class="frame">' + ilustra(a.tema) + (a.foto ? '<img src="' + foto(a.foto, 1400) + '" alt="' + esc(a.alt) + '" onerror="this.remove()">' : '') + '</div><figcaption>Imagem ilustrativa</figcaption></figure>' + a.corpo_html + '</div>';
  }
  function metas(a) {
    document.title = a.titulo + ' | Gleyce Paula';
    var d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute('content', a.descricao || a.resumo);
    var c = document.querySelector('link[rel="canonical"]'); if (c) c.setAttribute('href', 'https://www.gleycepaula.adv.br/artigo?s=' + a.slug);
    var ld = document.createElement('script'); ld.type = 'application/ld+json';
    ld.text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.titulo, description: a.descricao || a.resumo, datePublished: a.data, inLanguage: 'pt-BR',
      image: a.foto ? foto(a.foto, 1400) : undefined, author: { '@type': 'Person', name: 'Gleyce Paula', jobTitle: 'Advogada trabalhista' }, publisher: { '@type': 'LegalService', name: 'Gleyce Paula Advocacia Trabalhista', url: 'https://www.gleycepaula.adv.br/' } });
    document.head.appendChild(ld);
  }

  window.GP = {
    lista: function () {
      filtros(); ligarWhats(); botaoFixo();
      carregar(function (rows) {
        if (!rows || !rows.length) return; /* sem planilha: fica a lista que já está na página */
        rows = ordenar(rows);
        var n = document.getElementById('grid-noticias'), j = document.getElementById('grid-julgados');
        n.innerHTML = rows.filter(function (a) { return a.tipo !== 'julgado'; }).map(card).join('');
        j.innerHTML = rows.filter(function (a) { return a.tipo === 'julgado'; }).map(card).join('');
        filtros();
      });
    },
    artigo: function () {
      var slug = new URLSearchParams(location.search).get('s');
      var alvo = document.getElementById('artigo');
      function pronto(titulo) { ligarWhats(titulo); ctaMeio(); ligarWhats(titulo); botaoFixo(); }
      if (alvo.getAttribute('data-estatico') === '1') { pronto(document.querySelector('h1').textContent); return; }
      carregar(function (rows) {
        var a = rows && rows.filter(function (r) { return r.slug === slug; })[0];
        if (!a) { if (slug) { location.replace('/' + slug); } else { location.replace('/blog'); } return; }
        alvo.innerHTML = artigoHTML(a); metas(a); pronto(a.titulo);
        var rel = document.getElementById('relacionados');
        if (rel) { rel.innerHTML = ordenar(rows).filter(function (r) { return r.slug !== slug; }).slice(0, 3).map(card).join(''); rel.closest('section').hidden = false; }
      });
    },
    ilustra: ilustra, card: card, artigoHTML: artigoHTML
  };
})();
