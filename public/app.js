/* app.js – Vattenverket */
(function () {
  const D = window.VATTEN;
  const S = { niva: 1, idx: 0, stjarnor: 0, svarad: false, fel: 0, ljud: true, rundor: [] };
  const $ = (id) => document.getElementById(id);

  const elFraga = $("fragrad"), elScen = $("scen"), elKort = $("kortrad"),
        elForklaring = $("forklaring"), elNasta = $("nasta"),
        elHudNiva = $("hudniva"), elHudUpg = $("hudupg"),
        elHudStjarnor = $("hudstjarnor"), elLjud = $("ljudknapp");

  function handelse(namn, varde) {
    try { if (window.skolappar && window.skolappar.event) window.skolappar.event(namn, varde); } catch (e) {}
  }
  function sag(text) {
    if (!S.ljud || !text) return;
    if (window.__rost) window.__rost(text);
    else console.warn("saknar mp3:", text);
  }
  function nu() { return S.rundor[S.idx]; }

  function hud() {
    elHudNiva.textContent = "Nivå " + S.niva;
    elHudUpg.textContent = (S.idx + 1) + "/" + S.rundor.length;
    elHudStjarnor.textContent = S.stjarnor + " ★";
  }

  /* ---------------- rita ---------------- */
  const SAND = "#e6cf9b", SAND2 = "#d9bd82", KOL = "#3a3f45", VATTEN = "#8fd0e6";

  function svg(inner) {
    return '<svg viewBox="0 0 600 320" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' + inner + "</svg>";
  }

  function ritaKedja(u) {
    const steg = u.kedja, n = steg.length;
    const bw = Math.min(150, 540 / n), gap = 20, tot = n * bw + (n - 1) * gap;
    let x = (600 - tot) / 2, y = 110, h = 92;
    let s = "";
    steg.forEach((t, i) => {
      if (i > 0) s += '<path d="M' + (x - gap + 3) + ' ' + (y + h / 2) + ' h12" stroke="#2b6a8f" stroke-width="4" marker-end="url(#pil)"/>';
      if (t) {
        s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="14" fill="#fffdf7" stroke="#2b6a8f" stroke-width="3"/>';
        s += '<text x="' + (x + bw / 2) + '" y="' + (y + h / 2 + 7) + '" text-anchor="middle" font-size="' + (bw > 120 ? 19 : 16) + '" fill="#243038" font-family="Verdana,sans-serif">' + t + "</text>";
      } else {
        s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="14" fill="#fdf3d6" stroke="#e8b53a" stroke-width="4" stroke-dasharray="10 8"/>';
        s += '<text x="' + (x + bw / 2) + '" y="' + (y + h / 2 + 14) + '" text-anchor="middle" font-size="40" fill="#b8860b">?</text>';
      }
      x += bw + gap;
    });
    s += '<text x="300" y="255" text-anchor="middle" font-size="18" fill="#5b6b75" font-family="Verdana,sans-serif">Sjövatten in → dricksvatten ut</text>';
    return svg('<defs><marker id="pil" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#2b6a8f"/></marker></defs>' + s);
  }

  function glas(ton, extra) {
    const farg = ton === "brun" ? "#a9743f" : ton === "grumlig" ? "#c3ab7e" : VATTEN;
    let s = '<path d="M250 40 L350 40 L338 290 L262 290 Z" fill="#eef7fa" stroke="#2b6a8f" stroke-width="4"/>';
    s += '<path d="M256 110 L344 110 L335 284 L265 284 Z" fill="' + farg + '" opacity="0.85"/>';
    s += '<rect x="246" y="32" width="108" height="14" rx="7" fill="#2b6a8f"/>';
    if (extra.skrap) {
      s += '<path d="M278 118 q14 -12 26 0 q-12 10 -26 0" fill="#4f7a3a"/>';
      s += '<path d="M312 138 q10 -8 18 2 q-10 7 -18 -2" fill="#6b4b2a"/>';
    }
    if (extra.sjunker) {
      for (let i = 0; i < 6; i++) s += '<circle cx="' + (275 + (i * 37) % 60) + '" cy="' + (150 + i * 20) + '" r="5" fill="#8a6a3a"/>';
      s += '<path d="M300 150 v90" stroke="#8a6a3a" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#ned)"/>';
    }
    if (extra.lukt) {
      s += '<path d="M368 150 q14 -16 0 -32 q-14 -16 0 -32" stroke="#7a8b95" stroke-width="4" fill="none"/>';
      s += '<path d="M392 160 q14 -16 0 -32 q-14 -16 0 -32" stroke="#7a8b95" stroke-width="4" fill="none"/>';
    }
    return s;
  }

  function ritaVatten(u) {
    const o = u.scen || {};
    let s = glas(o.ton || "klar", o);
    s += '<path d="M180 300 h240" stroke="#c9d6dc" stroke-width="6"/>';
    return svg('<defs><marker id="ned" viewBox="0 0 10 10" refX="5" refY="9" markerWidth="6" markerHeight="6" orient="auto"><path d="M5 0 L9 9 L1 9 z" fill="#8a6a3a"/></marker></defs>' + s);
  }

  function ritaFilter(u) {
    const o = u.scen || {};
    let s = "";
    s += '<rect x="180" y="60" width="240" height="210" rx="16" fill="#eef7fa" stroke="#2b6a8f" stroke-width="4"/>';
    s += '<rect x="180" y="60" width="240" height="52" fill="' + VATTEN + '" opacity="0.8"/>';
    s += '<rect x="180" y="112" width="240" height="66" fill="' + SAND + '"/>';
    for (let i = 0; i < 9; i++) s += '<circle cx="' + (200 + i * 26) + '" cy="' + (124 + (i % 3) * 18) + '" r="4" fill="' + SAND2 + '"/>';
    s += '<rect x="180" y="178" width="240" height="30" fill="#b9c6cc"/>';
    s += '<rect x="180" y="208" width="240" height="26" fill="#8fa1a9"/>';
    if (o.kol) {
      s += '<rect x="180" y="234" width="240" height="36" fill="' + KOL + '"/>';
      s += '<text x="300" y="258" text-anchor="middle" font-size="16" fill="#fff" font-family="Verdana,sans-serif">aktivt kol</text>';
    }
    s += '<path d="M110 86 h64" stroke="#2b6a8f" stroke-width="7" marker-end="url(#pil2)"/>';
    s += '<path d="M426 250 h64" stroke="#2b6a8f" stroke-width="7" marker-end="url(#pil2)"/>';
    s += '<text x="120" y="70" font-size="16" fill="#5b6b75" font-family="Verdana,sans-serif">in</text>';
    s += '<text x="452" y="284" font-size="16" fill="#5b6b75" font-family="Verdana,sans-serif">ut</text>';
    if (o.klor) {
      for (let i = 0; i < 4; i++) s += '<circle cx="' + (452 + i * 16) + '" cy="' + (232 - i * 6) + '" r="5" fill="#7ad0a0"/>';
    }
    return svg('<defs><marker id="pil2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#2b6a8f"/></marker></defs>' + s);
  }

  function ritaProv(u) {
    const o = u.scen || {};
    const farg = o.ton === "lila" ? "#b9a3e0" : VATTEN;
    let s = "";
    s += '<path d="M270 60 L330 60 L330 250 q0 26 -30 26 q-30 0 -30 -26 Z" fill="#eef7fa" stroke="#2b6a8f" stroke-width="4"/>';
    s += '<path d="M274 140 L326 140 L326 250 q0 22 -26 22 q-26 0 -26 -22 Z" fill="' + farg + '" opacity="0.85"/>';
    s += '<rect x="264" y="52" width="72" height="12" rx="6" fill="#2b6a8f"/>';
    if (o.prickar) {
      for (let i = 0; i < 7; i++) s += '<circle cx="' + (284 + (i * 23) % 40) + '" cy="' + (170 + i * 14) + '" r="4.5" fill="' + (o.bakterier ? "#7a2f2f" : "#2f6b7a") + '"/>';
    }
    if (o.ton === "lila") {
      s += '<rect x="370" y="120" width="26" height="80" rx="10" fill="#8a6fc0"/>';
      s += '<path d="M370 160 l-34 -22 M370 160 l-34 22 M370 180 l-34 22 M370 180 l-34 -22" stroke="#b9a3e0" stroke-width="4"/>';
      s += '<text x="383" y="112" text-anchor="middle" font-size="15" fill="#5b6b75" font-family="Verdana,sans-serif">UV</text>';
    }
    return svg(s);
  }

  function ritaSjo() {
    let s = "";
    s += '<rect x="0" y="170" width="600" height="150" fill="#7fb7c9"/>';
    s += '<path d="M0 170 q60 -14 120 0 q60 14 120 0 q60 -14 120 0 q60 14 120 0 q60 -14 120 0 v20 H0 Z" fill="#6aa6ba"/>';
    s += '<path d="M60 170 v-60 h34 v60" fill="#b9c6cc" stroke="#5b6b75" stroke-width="3"/>';
    s += '<path d="M94 140 h90" stroke="#5b6b75" stroke-width="12"/>';
    s += '<ellipse cx="230" cy="176" rx="34" ry="8" fill="#4b3a2a" opacity="0.7"/>';
    s += '<path d="M330 230 q26 -18 52 0 q-26 16 -52 0" fill="#dfe8ea"/><circle cx="374" cy="228" r="3" fill="#243038"/>';
    s += '<path d="M420 250 q24 -16 48 0 q-24 15 -48 0" fill="#c9d6dc"/><circle cx="461" cy="248" r="3" fill="#243038"/>';
    s += '<path d="M300 230 l0 22 M420 250 l0 20" stroke="#243038" stroke-width="2"/>';
    return svg(s);
  }

  function ritaScen(u) {
    if (u.typ === "kedja") { elScen.innerHTML = ritaKedja(u); elScen.className = "scen kedjescen"; return; }
    elScen.className = "scen";
    const b = (u.scen || {}).bild;
    if (b === "filter") elScen.innerHTML = ritaFilter(u);
    else if (b === "prov") elScen.innerHTML = ritaProv(u);
    else if (b === "sjo") elScen.innerHTML = ritaSjo();
    else elScen.innerHTML = ritaVatten(u);
  }

  /* ---------------- korten ---------------- */
  function ritaKort() {
    const u = nu();
    elKort.innerHTML = "";
    u.kort.forEach((text, i) => {
      const b = document.createElement("button");
      b.className = "kort";
      b.dataset.i = i;
      b.textContent = text;
      b.setAttribute("aria-label", text);
      b.addEventListener("click", () => tryck(i));
      elKort.appendChild(b);
    });
  }

  function rita() {
    const u = nu();
    S.svarad = false; S.fel = 0;
    elFraga.textContent = u.fraga;
    elForklaring.hidden = true;
    elNasta.hidden = true;
    ritaScen(u);
    ritaKort();
    hud();
    handelse("round_start");
    setTimeout(() => sag(u.fraga), 600);
  }

  function tryck(i) {
    if (S.svarad) return;
    const u = nu();
    const b = elKort.querySelector('[data-i="' + i + '"]');
    if (i === u.ratt) {
      S.svarad = true;
      S.stjarnor++;
      if (b) b.classList.add("ratt");
      elKort.querySelectorAll(".kort").forEach((k) => (k.disabled = true));
      elForklaring.textContent = u.forklaring;
      elForklaring.hidden = false;
      elNasta.hidden = false;
      hud();
      handelse("round_done", Math.round((S.idx + 1) / S.rundor.length * 100));
      setTimeout(() => sag(D.RATT + " " + u.forklaring), 250);
    } else {
      S.fel++;
      handelse("hint");
      if (b) { b.classList.add("fel"); setTimeout(() => b.classList.remove("fel"), 600); }
      sag(S.fel >= 2 ? D.FEL2 : D.FEL1);
      if (S.fel >= 2) {
        const r = elKort.querySelector('[data-i="' + u.ratt + '"]');
        if (r) r.classList.add("puls");
      }
    }
  }

  /* ---------------- flöde ---------------- */
  function startaNiva(n) {
    S.niva = n;
    S.rundor = D.UPPGIFTER.filter((u) => u.niva === n);
    S.idx = 0;
    $("startskarm").hidden = true;
    $("nivaklar").hidden = true;
    $("slutskarm").hidden = true;
    $("spela").hidden = false;
    rita();
    handelse("level", n);
    sag(D.NIVAER[n - 1].intro);
  }

  elNasta.addEventListener("click", () => {
    S.idx++;
    if (S.idx < S.rundor.length) { rita(); return; }
    if (S.niva < 3) {
      const antal = S.rundor.length;
      $("niva-titel").textContent = "Nivå " + S.niva + " är klar!";
      $("niva-stjarnor").textContent = antal + " av " + antal + " stjärnor";
      $("spela").hidden = true;
      $("nivaklar").hidden = false;
      sag(D.NIVA_KLAR);
    } else {
      $("spela").hidden = true;
      $("slutskarm").hidden = false;
      $("slut-stjarnor").textContent = "★ " + S.stjarnor + " av " + D.UPPGIFTER.length;
      $("slut-rad").textContent = D.SLUT_RAD;
      sag(D.ALLA_KLARA + " " + D.SLUT_RAD);
    }
  });

  $("niva-vidare").addEventListener("click", () => startaNiva(S.niva + 1));
  $("spela-igen").addEventListener("click", () => { S.stjarnor = 0; startaNiva(1); });
  document.querySelector("#startskarm .play").addEventListener("click", () => startaNiva(1));

  elLjud.addEventListener("click", () => {
    S.ljud = !S.ljud;
    elLjud.textContent = S.ljud ? "🔊" : "🔇";
    elLjud.setAttribute("aria-label", S.ljud ? "Stäng av ljud" : "Sätt på ljud");
    if (!S.ljud && window.__rostStopp) window.__rostStopp();
    if (!S.ljud) handelse("sound_off");
  });

  window.__vatten = { S, startaNiva, rita, tryck, D };
})();
