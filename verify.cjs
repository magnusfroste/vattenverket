#!/usr/bin/env node
/* verify.cjs – handskrivet facit för Vattenverket. Kör: node verify.cjs */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const R = path.join(__dirname, "public");

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["data.js", "ljud/lines.js"]) vm.runInContext(fs.readFileSync(path.join(R, f), "utf8"), ctx);
const D = ctx.window.VATTEN, ROST = ctx.window.__ROST || {};

let n = 0, bad = 0;
const ok = (cond, msg) => { n++; if (!cond) { bad++; console.log("FEL:", msg); } };

const U = D.UPPGIFTER;
ok(U.length === 15, "15 uppgifter");
for (const niv of [1, 2, 3]) ok(U.filter(u => u.niva === niv).length === 5, "5 uppgifter i nivå " + niv);
ok(D.NIVAER.length === 3, "3 nivåintro");

const kedja = ["Galler", "Sedimentering", "Sandfilter", "Aktivt kol", "Desinfektion", "Rent vatten"];
ok(JSON.stringify(D.KEDJA) === JSON.stringify(kedja), "kedjan i rätt ordning");

for (const u of U) {
  ok(typeof u.fraga === "string" && u.fraga.length > 10, "fråga finns: " + u.fraga);
  ok(u.kort.length === 3, "tre kort: " + u.fraga);
  ok(new Set(u.kort).size === 3, "tre olika kort: " + u.fraga);
  ok(Number.isInteger(u.ratt) && u.ratt >= 0 && u.ratt < 3, "rätt index: " + u.fraga);
  ok(u.forklaring.length > 30, "förklaring: " + u.fraga);
  ok(ROST[u.fraga] && fs.existsSync(path.join(R, "ljud", ROST[u.fraga] + ".mp3")), "mp3 för frågan");
  ok(ROST[D.RATT + " " + u.forklaring], "mp3 för rätt+förklaring");
  if (u.typ === "kedja") {
    ok(u.kedja.length >= 2, "kedja har steg");
    ok(u.kedja[u.lucka] === null, "luckan är tom");
    const svar = u.kort[u.ratt];
    // svaret måste vara rätt steg på luckans plats i helkedjan
    let pos = 0, last = -1, valid = true;
    const fylld = u.kedja.map((s, i) => (i === u.lucka ? svar : s));
    for (const s of fylld) {
      const p = kedja.indexOf(s);
      if (p < 0 || p <= last) valid = false;
      last = p;
    }
    ok(valid, "kedjan blir i rätt ordning: " + u.fraga);
  }
}

// fakta, handskrivet facit
const facit = {
  "Vad stannar i gallret vid vattenverkets intag?": "Stora föremål som löv och pinnar",
  "Vad gör sandfiltret?": "Små partiklar fastnar mellan sandkornen",
  "Varför finns aktivt kol i vattenverket?": "Det tar bort lukt, smak och många kemikalier",
  "Varför behandlas vattnet med UV-ljus eller klor?": "För att döda bakterier och virus",
  "Vad händer i sedimenteringen?": "Tunga partiklar sjunker till botten",
  "Efter ett kraftigt regn är vattnet i kranen grumligt. Vilket steg har inte gjort sitt jobb?": "Sandfiltret",
  "Vattnet är klart men luktar unket. Vad är troligen mättat?": "Det aktiva kolet",
  "Ett prov visar kolibakterier, trots att vattnet ser klart ut. Vilket steg har brustit?": "Desinfektionen",
  "Sjön som är råvattenkälla har en oljefläck och döda fiskar. Vad gör vattenverket?": "Stänger intaget och tar vatten från en annan källa",
  "Klor dödar bakterier. Varför behövs det aktiva kolet också?": "Kolet tar bort kemikalier som klor inte tar bort"
};
for (const [q, svar] of Object.entries(facit)) {
  const u = U.find(x => x.fraga === q);
  ok(!!u, "frågan finns: " + q);
  if (u) ok(u.kort[u.ratt] === svar, "rätt svar enligt facit: " + q);
}

// rösttäckning
const introOK = D.NIVAER.every(x => ROST[x.intro]);
ok(introOK, "mp3 för alla nivåintro");
for (const k of ["FEL1", "FEL2", "NIVA_KLAR", "ALLA_KLARA", "SLUT_RAD"]) ok(!!ROST[D[k]], "mp3 för " + k);
const fragor = U.map(u => u.fraga);
ok(fragor.every(q => Object.keys(ROST).includes(q)), "varje fråga har egen röstrad");
ok(Object.keys(ROST).filter(t => t.includes("?")).length >= 15, "minst 15 frågor i röstlistan");
const mp3s = fs.readdirSync(path.join(R, "ljud")).filter(f => f.endsWith(".mp3"));
ok(mp3s.length >= 38, "minst 38 mp3-filer (" + mp3s.length + ")");
ok(Object.values(ROST).every(h => fs.existsSync(path.join(R, "ljud", h + ".mp3"))), "varje röstrad har fil");

// kod och html
const app = fs.readFileSync(path.join(R, "app.js"), "utf8");
const html = fs.readFileSync(path.join(R, "index.html"), "utf8");
ok(!/speechSynthesis/i.test(app + html), "ingen talsyntes");
ok(/window\.__rost/.test(app), "rösten går via __rost");
ok(/kotten\.js/.test(html), "kotten.js med");
ok(/<html lang="sv">/.test(html), "lang=sv");
ok(/name="viewport"/.test(html), "viewport");
ok(/skolappar:kotten" content="top-left"/.test(html), "kotten top-left");
ok(/skolappar:version" content="1"/.test(html), "version 1");
ok(/skolappar:updated" content="2026-12-07"/.test(html), "uppdaterad 2026-12-07");
ok(/site\.webmanifest/.test(html), "manifest");
ok(/För dig som är vuxen/.test(html), "vuxensektion");
ok(/round_done/.test(app) && /round_start/.test(app) && /"level"/.test(app) && /"hint"/.test(app) && /sound_off/.test(app), "skolappar-event");
ok(/prefers-reduced-motion/.test(fs.readFileSync(path.join(R, "styles.css"), "utf8")), "reduced motion");
ok(/touch-action:manipulation/.test(fs.readFileSync(path.join(R, "styles.css"), "utf8")), "touch-action");
ok(!/https?:\/\//.test(html.replace(/https:\/\/www\.skolappar\.org\/kotten\.js/, "")), "inga externa länkar");
ok(/OmniVoice/.test(html), "röstattribution");
ok(/Svenskt Vatten/.test(html) && /Naturvårdsverket/.test(html), "källor angivna");

console.log(`\n${n} kontroller, ${bad} fel`);
process.exit(bad ? 1 : 0);
