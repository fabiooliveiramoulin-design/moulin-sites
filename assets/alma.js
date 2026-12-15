/* ALMA — novelo animado (versão pública). Uso: <div class="alma" data-alma="moulin|farm|cure|power|data" data-lang="pt|es|en"></div> */
(function () {
  var V = {
    farm: [["Umidade do solo","Humedad del suelo","Soil moisture"],["Chuva","Lluvia","Rainfall"],["Cobertura de nuvens","Cobertura de nubes","Cloud cover"],["Vigor da lavoura","Vigor del cultivo","Crop vigour"],["Ruminação","Rumia","Rumination"],["Temperatura do animal","Temperatura del animal","Animal temperature"],["Vento","Viento","Wind"],["Nível dos reservatórios","Nivel de reservorios","Reservoir level"],["Vibração das máquinas","Vibración de máquinas","Machine vibration"],["pH do solo","pH del suelo","Soil pH"],["Molhamento foliar","Mojado foliar","Leaf wetness"],["Pastejo","Pastoreo","Grazing"],["Energia da fazenda","Energía del campo","Farm energy"],["Perímetro","Perímetro","Perimeter"]],
    cure: [["Frequência cardíaca","Frecuencia cardíaca","Heart rate"],["Saturação de oxigênio","Saturación de oxígeno","Oxygen saturation"],["Pressão arterial","Presión arterial","Blood pressure"],["Sono","Sueño","Sleep"],["Glicemia","Glucemia","Blood glucose"],["Temperatura corporal","Temperatura corporal","Body temperature"],["Respiração","Respiración","Breathing"],["Atividade","Actividad","Activity"],["Ritmo cardíaco","Ritmo cardíaco","Heart rhythm"],["Variabilidade cardíaca","Variabilidad cardíaca","Heart-rate variability"],["Peso","Peso","Weight"],["Quedas","Caídas","Falls"],["Adesão à medicação","Adherencia a la medicación","Medication adherence"],["Exames de imagem","Estudios de imagen","Imaging exams"]],
    power: [["Irradiância","Irradiancia","Irradiance"],["Temperatura do módulo","Temperatura del módulo","Module temperature"],["Corrente por string","Corriente por string","String current"],["Potência do inversor","Potencia del inversor","Inverter power"],["Isolamento","Aislamiento","Insulation"],["Sujidade","Suciedad","Soiling"],["Fator de potência","Factor de potencia","Power factor"],["Energia na fronteira","Energía en el medidor","Metered energy"],["Temperatura do transformador","Temperatura del transformador","Transformer temperature"],["Disponibilidade","Disponibilidad","Availability"],["Tensão e frequência","Tensión y frecuencia","Voltage and frequency"],["Pontos quentes","Puntos calientes","Hot spots"],["Créditos de energia","Créditos de energía","Energy credits"],["Receita da usina","Ingreso de la planta","Plant revenue"]],
    data: [["Carga das baterias","Carga de las baterías","Battery charge"],["Temperatura dos racks","Temperatura de los racks","Rack temperature"],["Consumo das GPUs","Consumo de las GPU","GPU power"],["PUE","PUE","PUE"],["Água gelada","Agua helada","Chilled water"],["Umidade da sala","Humedad de la sala","Room humidity"],["Qualidade de energia","Calidad de energía","Power quality"],["Latência","Latencia","Latency"],["Vazamento","Fugas","Leaks"],["Fumaça precoce","Humo temprano","Early smoke"],["Corrente por fase","Corriente por fase","Phase current"],["Acesso físico","Acceso físico","Physical access"],["Vibração das bombas","Vibración de bombas","Pump vibration"],["Energia solar","Energía solar","Solar energy"]]
  };
  var HN = { farm: "Help Farm", cure: "Help Cure", power: "Help Power", data: "Help Data" };
  var T = {
    pt: { n: "normal", a: "fora do esperado", w: "aguardando leitura", back: "de volta ao normal", vars: "variáveis", sec: "setores", lg: ["Normal", "Fora do esperado", "Ainda sem leitura"] },
    es: { n: "normal", a: "fuera de lo esperado", w: "esperando lectura", back: "de vuelta a lo normal", vars: "variables", sec: "sectores", lg: ["Normal", "Fuera de lo esperado", "Aún sin lectura"] },
    en: { n: "normal", a: "off the expected", w: "awaiting reading", back: "back to normal", vars: "variables", sec: "sectors", lg: ["Normal", "Off the expected", "Not read yet"] }
  };
  var OK = "93,202,165", AMB = "239,159,39", WH = "242,245,243";
  var css = ".alma{position:relative;width:100%;aspect-ratio:16/10;max-height:620px;border-radius:22px;overflow:hidden;background:var(--alma-bg,radial-gradient(90% 90% at 50% 45%,#0B2A21 0%,#04130E 70%));font-family:inherit;color:#E8F1EC}" +
    ".alma canvas{position:absolute;inset:0;width:100%;height:100%;display:block}" +
    ".alma .al-tag{position:absolute;left:18px;top:16px;display:flex;flex-direction:column;gap:2px;pointer-events:none;max-width:70%}" +
    ".alma .al-tag b{font-weight:600;font-size:clamp(14px,1.6vw,18px);letter-spacing:.01em;transition:opacity .5s}" +
    ".alma .al-tag small{font-size:12px;opacity:.75;transition:opacity .5s}" +
    ".alma .al-ct{position:absolute;right:18px;top:16px;font-size:12px;opacity:.7;text-align:right;pointer-events:none}" +
    ".alma .al-ct b{display:block;font-size:22px;opacity:1;font-weight:700}" +
    ".alma .al-lg{position:absolute;left:18px;bottom:14px;display:flex;flex-wrap:wrap;gap:14px;font-size:12px;opacity:.8;pointer-events:none}" +
    ".alma .al-lg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}" +
    "@media(max-width:600px){.alma{aspect-ratio:4/5}}";
  function inject() { if (document.getElementById("alma-css")) return; var s = document.createElement("style"); s.id = "alma-css"; s.textContent = css; document.head.appendChild(s); }
  function mount(el) {
    var gen = el.__gen = (el.__gen || 0) + 1;
    var key = el.getAttribute("data-alma") || "moulin", lang = (el.getAttribute("data-lang") || document.documentElement.lang || "pt").slice(0, 2);
    if (!T[lang]) lang = "pt"; var t = T[lang], li = { pt: 0, es: 1, en: 2 }[lang];
    var keys = key === "moulin" ? ["farm", "cure", "power", "data"] : [key], list = [];
    keys.forEach(function (k) { var a = V[k] || V.farm; a.forEach(function (v, i) { if (key === "moulin" && i > 8) return; list.push({ nm: v[li], h: HN[k] }); }); });
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="al-tag" aria-live="polite"><b></b><small></small></div><div class="al-ct"><b>' + list.length + "</b>" + t.vars + (keys.length > 1 ? " · " + keys.length + " " + t.sec : "") + '</div><div class="al-lg"><span><i style="background:rgb(' + OK + ')"></i>' + t.lg[0] + '</span><span><i style="background:rgb(' + AMB + ')"></i>' + t.lg[1] + '</span><span><i style="background:rgb(' + WH + ');opacity:.6"></i>' + t.lg[2] + "</span></div>";
    el.setAttribute("role", "img"); el.setAttribute("aria-label", "ALMA · " + list.map(function (x) { return x.nm; }).join(", "));
    var cv = el.querySelector("canvas"), cx = cv.getContext("2d"), tb = el.querySelector(".al-tag b"), ts = el.querySelector(".al-tag small");
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var L = list.map(function (v, i) {
      return { v: v, white: (i % 7 === 5), a: Math.random() * Math.PI, b: Math.random() * 6.28, r: .72 + Math.random() * .28, ph: Math.random() * 6.28, sp: .3 + Math.random() * 1.1, k: 2 + Math.floor(Math.random() * 4), am: .03 + Math.random() * .05, wt: .7 + Math.random() * 1, pos: Math.random() * 6.28, per: 1.2 + Math.pow(Math.random(), 1.6) * 16, dev: 0, hi: 0 };
    });
    var T0 = 0, last = performance.now(), vis = true, cur = -1, phase = 0, ph0 = 0;
    function fit() { el.style.aspectRatio = el.clientWidth < 560 ? "1/1" : ""; var d = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
    function pt(l, u, w, h, R, g) {
      var amp = l.am + .12 * l.dev, spd = l.white ? .12 : l.sp * (1 + 1.5 * l.dev);
      var rr = l.r * (1 + amp * Math.sin(l.k * u + l.ph + T0 * spd));
      var ca = Math.cos(l.a), sa = Math.sin(l.a), cb = Math.cos(l.b + g), sb = Math.sin(l.b + g), x = Math.cos(u) * rr, y = Math.sin(u) * rr, y2 = y * ca, z2 = y * sa;
      return [w / 2 + (x * cb + z2 * sb) * R, h / 2 + y2 * R, -x * sb + z2 * cb];
    }
    function mix(a, b, f) { a = a.split(","); b = b.split(","); return a.map(function (x, i) { return Math.round(+x + (+b[i] - x) * f); }).join(","); }
    function step() {
      // a cada ciclo destaca uma variável; de vez em quando ela sai do esperado e volta
      var live = L.map(function (l, i) { return i; }).filter(function (i) { return !L[i].white; });
      if (cur >= 0) L[cur].hi = 0;
      cur = Math.random() < .12 ? L.map(function (l, i) { return i; }).filter(function (i) { return L[i].white; })[0 | Math.random() * 6] : live[0 | Math.random() * live.length];
      if (cur == null) cur = live[0];
      var l = L[cur]; l.hi = 1; phase = l.white ? 3 : (Math.random() < .45 ? 1 : 0); ph0 = T0;
      tb.textContent = l.v.nm; ts.textContent = l.v.h + " · " + (l.white ? t.w : phase === 1 ? t.a : t.n);
    }
    function draw(now) {
      if (el.__gen !== gen) return; var dt = Math.min(.05, (now - last) / 1000); last = now; if (!vis) { requestAnimationFrame(draw); return; }
      if (!still) T0 += dt;
      if (cur < 0 || T0 - ph0 > 4.2) step();
      var l0 = L[cur]; if (phase === 1) { l0.dev = Math.min(1, (T0 - ph0) / 1.2); if (T0 - ph0 > 2.6) { phase = 2; ts.textContent = l0.v.h + " · " + t.back; } } else if (phase === 2) l0.dev = Math.max(0, l0.dev - dt * 1.2);
      var w = cv.clientWidth, h = cv.clientHeight, R = Math.min(w, h) * .38, g = T0 * .16; cx.clearRect(0, 0, w, h);
      for (var j = 0; j < L.length; j++) {
        var l = L[j], rgb = l.white ? WH : mix(OK, AMB, l.dev), hi = l.hi ? 1 : 0, pr = null;
        for (var i = 0; i <= 72; i++) {
          var P = pt(l, i / 72 * 6.283, w, h, R, g);
          if (pr) { var a = .15 + .45 * ((P[2] + pr[2]) / 2 + 1) / 2; cx.strokeStyle = "rgba(" + rgb + "," + (l.white ? a * .4 : hi ? Math.min(1, a + .4) : a * (.7 + l.dev)) + ")"; cx.lineWidth = l.white ? .7 : (hi ? 2 : 1 + l.dev) * l.wt; cx.beginPath(); cx.moveTo(pr[0], pr[1]); cx.lineTo(P[0], P[1]); cx.stroke(); }
          pr = P;
        }
        if (!still) l.pos += dt * 6.283 / (l.white ? 60 : l.per / (1 + 2 * l.dev));
        var B = pt(l, l.pos, w, h, R, g), dp = (B[2] + 1) / 2, rad = (2 + 2.4 * dp) * (hi ? 1.5 : 1);
        if (hi || l.dev > .1) { var gr = cx.createRadialGradient(B[0], B[1], 0, B[0], B[1], rad * 5); gr.addColorStop(0, "rgba(" + rgb + ",.45)"); gr.addColorStop(1, "rgba(" + rgb + ",0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(B[0], B[1], rad * 5, 0, 6.283); cx.fill(); }
        cx.fillStyle = "rgba(" + rgb + "," + (l.white ? .35 : .5 + .5 * dp) + ")"; cx.beginPath(); cx.arc(B[0], B[1], rad, 0, 6.283); cx.fill();
        if (hi) { var fs = Math.max(11, Math.min(14, w / 70)); cx.font = "600 " + fs + "px system-ui,sans-serif"; var tx = l.v.nm, tw = cx.measureText(tx).width, lx = B[0] + 14, ly = B[1] - 10; if (lx + tw > w - 12) lx = B[0] - 14 - tw; cx.fillStyle = "rgba(4,19,14,.72)"; cx.fillRect(lx - 6, ly - fs, tw + 12, fs + 8); cx.fillStyle = "rgb(" + rgb + ")"; cx.fillText(tx, lx, ly); }
      }
      requestAnimationFrame(draw);
    }
    fit(); window.addEventListener("resize", function () { if (el.__gen === gen) fit(); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(el);
    requestAnimationFrame(draw);
  }
  function init() {
    inject(); var els = document.querySelectorAll(".alma[data-alma]"); for (var i = 0; i < els.length; i++) if (!els[i].__alma) { els[i].__alma = 1; mount(els[i]); }
    // sites que trocam o idioma na própria página: remonta os rótulos quando o lang muda
    var lg = document.documentElement.lang;
    if ("MutationObserver" in window) new MutationObserver(function () { if (document.documentElement.lang === lg) return; lg = document.documentElement.lang; for (var j = 0; j < els.length; j++) if (!els[j].hasAttribute("data-lang")) mount(els[j]); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
