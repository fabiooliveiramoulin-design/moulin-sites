// Help Cure — idioma (PT/ES/EN), menu móvel, controle de mídia e player de vídeo
(function () {
  var SCRIPT_SRC = (document.currentScript && document.currentScript.src) || "";
  // O site tem PT/ES/EN próprios: evita que o tradutor do navegador reescreva marca, números e botões.
  document.documentElement.setAttribute("translate", "no");
  document.documentElement.classList.add("notranslate");
  document.querySelectorAll(".logo, .lang, .kpi b, .vrow b, [data-o], [data-f], .vsvg, .vtab, .ftab, .vtip, table.t td.n, #captab").forEach(function (e) {
    e.setAttribute("translate", "no");
    e.classList.add("notranslate");
  });

  var PT = {};
  document.querySelectorAll("[data-i]").forEach(function (el) {
    PT[el.dataset.i] = el.hasAttribute("data-html") ? el.innerHTML : el.textContent;
  });
  document.querySelectorAll("[data-alt]").forEach(function (el) {
    PT["alt:" + el.dataset.alt] = el.alt;
  });
  document.querySelectorAll("[data-lab]").forEach(function (el) {
    PT["lab:" + el.dataset.lab] = el.getAttribute("aria-label");
  });

  var T = window.HC_T || {}, cur = "pt";
  T.es = T.es || {};
  T.en = T.en || {};
  if (!T.es.kEntrar) T.es.kEntrar = "Ingresar";
  if (!T.en.kEntrar) T.en.kEntrar = "Sign in";

  var UI = {
    pt: {
      play: "Reproduzir vídeo",
      skip: "Pular para o conteúdo principal",
      wa: "Falar com a Help Cure no WhatsApp",
      pauseAnim: "Pausar",
      playAnim: "Reproduzir",
      pauseLabel: "Pausar animação do anel",
      playLabel: "Reproduzir animação do anel"
    },
    es: {
      play: "Reproducir video",
      skip: "Ir al contenido principal",
      wa: "Hablar con Help Cure por WhatsApp",
      pauseAnim: "Pausar",
      playAnim: "Reproducir",
      pauseLabel: "Pausar animación del anillo",
      playLabel: "Reproducir animación del anillo"
    },
    en: {
      play: "Play video",
      skip: "Skip to main content",
      wa: "Chat with Help Cure on WhatsApp",
      pauseAnim: "Pause",
      playAnim: "Play",
      pauseLabel: "Pause ring animation",
      playLabel: "Play ring animation"
    }
  };

  function updateHeroToggle() {
    var btn = document.querySelector(".hv-toggle");
    var vid = document.querySelector(".hv-media video");
    if (!btn || !vid) return;
    var u = UI[cur] || UI.pt;
    var paused = vid.paused;
    btn.textContent = paused ? u.playAnim : u.pauseAnim;
    btn.setAttribute("aria-pressed", paused ? "true" : "false");
    btn.setAttribute("aria-label", paused ? u.playLabel : u.pauseLabel);
  }

  function setLang(l) {
    cur = l;
    var d = l === "pt" ? PT : (T[l] || {});
    var u = UI[l] || UI.pt;
    document.querySelectorAll("[data-i]").forEach(function (el) {
      var v = d[el.dataset.i];
      if (v == null) v = PT[el.dataset.i];
      if (el.hasAttribute("data-html")) el.innerHTML = v;
      else el.textContent = v;
    });
    document.querySelectorAll("[data-alt]").forEach(function (el) {
      var v = d["alt:" + el.dataset.alt] || PT["alt:" + el.dataset.alt];
      if (v) el.alt = v;
    });
    document.querySelectorAll("[data-lab]").forEach(function (el) {
      var v = d["lab:" + el.dataset.lab] || PT["lab:" + el.dataset.lab];
      if (v) el.setAttribute("aria-label", v);
    });
    document.documentElement.lang = { pt: "pt-BR", es: "es", en: "en" }[l];
    if (d._title) document.title = d._title;
    else if (PT._title) document.title = PT._title;
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.l === l ? "true" : "false");
    });
    document.querySelectorAll("a[data-inv]").forEach(function (a) {
      a.href = a.dataset.inv + "?lang=" + l;
    });
    var skip = document.querySelector(".skip-link");
    if (skip) skip.textContent = u.skip;
    var wa = document.querySelector(".wa-float");
    if (wa) wa.setAttribute("aria-label", u.wa);
    updateHeroToggle();
    if (consent) consent.paint(l);

    document.querySelectorAll("video[data-vsrc]").forEach(function (v) {
      var src = v.dataset.vsrc.replace("{l}", l);
      if (v.getAttribute("src") === src) return;
      var was = !v.paused;
      v.setAttribute("src", src);
      if (v.dataset.vposter) v.poster = v.dataset.vposter.replace("{l}", l);
      v.load();
      if (was) v.play();
    });
    try { localStorage.setItem("hc_lang", l); } catch (e) {}
    document.querySelectorAll(".video[data-ids]").forEach(function (v) { initVideo(v, l); });
    document.querySelectorAll("video[data-vbase]").forEach(function (v) {
      var b = v.dataset.vbase + "-" + l, src = b + ".mp4" + (v.dataset.vv ? "?v=" + v.dataset.vv : "");
      if (v.dataset.cur === src) return;
      v.dataset.cur = src;
      v.poster = b + "-poster.jpg";
      v.src = src;
      // Legendas: publique video/<nome>-<idioma>.vtt revisado e acrescente data-vcc ao <video>.
      v.querySelectorAll("track").forEach(function (t) { t.remove(); });
      if (v.hasAttribute("data-vcc")) {
        var tr = document.createElement("track");
        tr.kind = "captions";
        tr.srclang = l;
        tr.label = NAMES[l];
        tr.src = b + ".vtt";
        v.appendChild(tr);
      }
      v.load();
    });
  }
  PT._title = document.title;

  // Vídeo: data-ids='{"pt":"ID","es":"ID","en":"ID"}'
  var NAMES = { pt: "Português", es: "Español", en: "English" };
  var NOTE = {
    pt: { pt: "", es: "Vídeo em espanhol.", en: "Vídeo em inglês." },
    es: { pt: "Video en portugués.", es: "", en: "Video en inglés." },
    en: { pt: "Video in Portuguese.", es: "Video in Spanish.", en: "" }
  };
  var YT_ID = /^[A-Za-z0-9_-]{11}$/;

  function initVideo(box, lang) {
    var ids;
    try { ids = JSON.parse(box.dataset.ids); } catch (e) { return; }
    var tabs = box.querySelector(".vtabs"), pl = box.querySelector(".player"), note = box.querySelector(".vnote");
    var u = UI[lang] || UI.pt;
    function show(vl) {
      var id = ids[vl];
      if (!id || !YT_ID.test(id)) return;
      pl.innerHTML = "";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "poster";
      btn.style.backgroundImage = "url(https://i.ytimg.com/vi/" + id + "/hqdefault.jpg)";
      btn.setAttribute("aria-label", u.play + " (" + (NAMES[vl] || vl) + ")");
      btn.innerHTML = '<span><svg viewBox="0 0 24 24" fill="#031D17" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span>';
      btn.onclick = function () {
        var ifr = document.createElement("iframe");
        ifr.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1";
        ifr.title = "Help Cure — " + (NAMES[vl] || vl);
        ifr.setAttribute("allow", "autoplay; fullscreen; picture-in-picture; encrypted-media");
        ifr.allowFullscreen = true;
        pl.innerHTML = "";
        pl.appendChild(ifr);
      };
      pl.appendChild(btn);
      if (note) note.textContent = (NOTE[lang] && NOTE[lang][vl]) || "";
      if (tabs) tabs.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-selected", b.dataset.v === vl ? "true" : "false");
      });
    }
    if (tabs) {
      tabs.innerHTML = "";
      [lang].concat(["pt", "es", "en"].filter(function (x) { return x !== lang; })).forEach(function (l) {
        if (!ids[l] || !YT_ID.test(ids[l])) return;
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("role", "tab");
        b.dataset.v = l;
        b.textContent = NAMES[l];
        b.onclick = function () { show(l); };
        tabs.appendChild(b);
      });
    }
    show(ids[lang] ? lang : "pt");
  }

  // Medição de audiência (Metricool): ligada por padrão; a pessoa pode desligar no rodapé. Só atua em páginas com [data-consent-open];
  // Help Farm usa este mesmo arquivo sem esse marcador e segue inalterado. O app do paciente não carrega este arquivo.
  var CONSENT_KEY = "hc_analytics"; // "granted" | "denied"
  var METRICOOL_HASH = "6d6f6e8bcb4383213e70b8e8b20bdb9";
  var CT = {
    pt: {
      title: "Medição de audiência",
      text: "Usamos o Metricool para medir as visitas às páginas públicas e o desempenho das nossas publicações. Ele não é carregado no app do paciente. Você pode desligar a medição neste navegador.",
      yes: "Manter ligada", no: "Desligar medição", close: "Fechar", policy: "Política de privacidade", open: "Preferências de privacidade",
      state: { granted: "Medição ligada.", denied: "Medição desligada neste navegador.", "": "Medição ligada." }
    },
    es: {
      title: "Medición de audiencia",
      text: "Usamos Metricool para medir las visitas a las páginas públicas y el rendimiento de nuestras publicaciones. No se carga en la app del paciente. Puede desactivar la medición en este navegador.",
      yes: "Mantener activada", no: "Desactivar medición", close: "Cerrar", policy: "Política de privacidad", open: "Preferencias de privacidad",
      state: { granted: "Medición activada.", denied: "Medición desactivada en este navegador.", "": "Medición activada." }
    },
    en: {
      title: "Audience measurement",
      text: "We use Metricool to measure visits to the public pages and how our posts perform. It never loads in the patient app. You can turn measurement off in this browser.",
      yes: "Keep it on", no: "Turn measurement off", close: "Close", policy: "Privacy policy", open: "Privacy preferences",
      state: { granted: "Measurement is on.", denied: "Measurement is off in this browser.", "": "Measurement is on." }
    }
  };

  function initConsent() {
    var openers = document.querySelectorAll("[data-consent-open]");
    if (!openers.length) return null;
    var choice = "", loaded = false, lastFocus = null, root = document.documentElement;
    try { choice = localStorage.getItem(CONSENT_KEY) || ""; } catch (e) {}
    if (choice !== "granted" && choice !== "denied") choice = "";

    var box = document.createElement("div");
    box.className = "consent";
    box.hidden = true;
    box.tabIndex = -1;
    box.setAttribute("role", "region");
    box.setAttribute("aria-labelledby", "consent-t");
    box.innerHTML = '<p class="consent-t" id="consent-t"></p><p class="consent-x"></p><p class="consent-s" role="status"></p>' +
      '<div class="consent-b"><button type="button" data-c="granted"></button><button type="button" data-c="denied"></button><button type="button" class="consent-close" data-c=""></button></div><a></a>';
    box.querySelector("a").href = SCRIPT_SRC ? new URL("../privacidade.html", SCRIPT_SRC).pathname : "/privacidade.html";
    var skip = document.querySelector(".skip-link");
    document.body.insertBefore(box, skip ? skip.nextSibling : document.body.firstChild);

    function measure() {
      root.style.setProperty("--consent-h", box.hidden ? "0px" : box.offsetHeight + "px");
    }
    function load() {
      if (loaded || choice === "denied") return;
      loaded = true;
      // Em revisão local nada é enviado ao Metricool.
      if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
        console.info("Metricool: carregamento desativado em ambiente local.");
        return;
      }
      var s = document.createElement("script");
      s.src = "https://tracker.metricool.com/resources/be.js";
      s.async = true;
      s.onload = function () {
        if (choice !== "denied" && window.beTracker) window.beTracker.t({ hash: METRICOOL_HASH });
      };
      document.head.appendChild(s);
    }
    function show() {
      box.hidden = false;
      root.classList.add("has-consent");
      measure();
      lastFocus = document.activeElement;
      box.focus();
    }
    function hide() {
      box.hidden = true;
      root.classList.remove("has-consent");
      measure();
      if (lastFocus) lastFocus.focus();
      lastFocus = null;
    }
    function paint(l) {
      var t = CT[l] || CT.pt;
      box.querySelector(".consent-t").textContent = t.title;
      box.querySelector(".consent-x").textContent = t.text;
      box.querySelector(".consent-s").textContent = t.state[choice];
      box.querySelector("[data-c=granted]").textContent = t.yes;
      box.querySelector("[data-c=denied]").textContent = t.no;
      var c = box.querySelector(".consent-close");
      c.textContent = t.close;
      box.querySelector("a").textContent = t.policy;
      openers.forEach(function (b) { b.textContent = t.open; b.hidden = false; });
      measure();
    }

    box.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.c) {
        choice = b.dataset.c;
        try { localStorage.setItem(CONSENT_KEY, choice); } catch (err) {}
        paint(cur);
        load();
      }
      hide();
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") hide();
    });
    openers.forEach(function (b) { b.addEventListener("click", show); });
    window.addEventListener("resize", measure);
    // Escolha alterada em outra aba
    window.addEventListener("storage", function (e) {
      if (e.key !== CONSENT_KEY) return;
      choice = e.newValue === "granted" || e.newValue === "denied" ? e.newValue : "";
      paint(cur);
      if (choice) hide();
    });

    // Sem escolha registrada, mede. O painel só abre pelo botão do rodapé.
    load();
    return { paint: paint };
  }
  var consent = initConsent();

  // Controle acessível de animação do hero + respeito a prefers-reduced-motion
  var heroVid = document.querySelector(".hv-media video");
  var heroWrap = document.querySelector(".hv-media");
  var heroBtn = document.querySelector(".hv-toggle");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (heroVid && reduced) {
    heroVid.pause();
    heroVid.removeAttribute("autoplay");
    if (heroWrap) heroWrap.classList.add("is-paused");
  }
  // A animação roda direto: retoma ao entrar na tela ou ao voltar para a aba, salvo pausa pelo teclado ou movimento reduzido
  var heroStop = reduced;
  function heroPlay() {
    if (!heroVid || heroStop || document.hidden || !heroVid.paused) return;
    var p = heroVid.play();
    if (p && typeof p.catch === "function") p.catch(function () {});
  }
  if (heroVid && heroBtn) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { if (en[en.length - 1].isIntersecting) heroPlay(); }, { threshold: 0.1 }).observe(heroVid);
    }
    heroVid.addEventListener("canplay", heroPlay);
    document.addEventListener("visibilitychange", heroPlay);
    document.addEventListener("touchstart", heroPlay, { passive: true }); // modo de economia de bateria do celular
  }
  if (heroBtn && heroVid) {
    heroBtn.addEventListener("click", function () {
      heroStop = !heroVid.paused;
      if (heroVid.paused) {
        var p = heroVid.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
        if (heroWrap) heroWrap.classList.remove("is-paused");
      } else {
        heroVid.pause();
        if (heroWrap) heroWrap.classList.add("is-paused");
      }
      updateHeroToggle();
    });
    heroVid.addEventListener("play", updateHeroToggle);
    heroVid.addEventListener("pause", updateHeroToggle);
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.l); });
  });

  var header = document.querySelector("header.top");
  var burger = document.querySelector(".burger");
  function closeMenu() {
    if (!header || !burger || !header.classList.contains("open")) return;
    header.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }
  if (burger && header) {
    burger.addEventListener("click", function () {
      var o = header.classList.toggle("open");
      burger.setAttribute("aria-expanded", o ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (header.classList.contains("open")) {
          closeMenu();
          burger.focus();
        }
      }
    });
    document.addEventListener("click", function (e) {
      if (header.classList.contains("open") && !header.contains(e.target)) closeMenu();
    });
  }

  var start = "";
  try { start = new URLSearchParams(location.search).get("lang") || localStorage.getItem("hc_lang") || ""; } catch (e) {}
  if (!start) {
    var n = (navigator.language || "pt").slice(0, 2);
    start = n === "es" ? "es" : n === "en" ? "en" : "pt";
  }
  if (!{ pt: 1, es: 1, en: 1 }[start]) start = "pt";
  setLang(start);
})();
