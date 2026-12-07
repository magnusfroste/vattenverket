# Vattenverket

**Mål:** barnet ska kunna kedjan som gör sjövatten till dricksvatten och förstå vad varje steg gör – och vad verket inte klarar.
**Målgrupp:** kemi åk 7–9. **Speltid:** 5–8 minuter, 15 uppgifter i tre nivåer.

## Kärnmekanik (touch först)
Ett tryck per uppgift. Nivå 1 visar en kedja med en lucka; tre stegkort, ett passar. Nivå 2 frågar varför steget finns. Nivå 3 ger ett fel i vattnet (grumligt, unket, bakterier, förorenad sjö) och barnet pekar ut vilket steg som brustit. Rätt svar ger en förklaring och en stjärna; fel svar kostar inget och rätt kort pulserar efter två försök.

## Vad barnet lär
Galler → sedimentering → sandfilter → aktivt kol → desinfektion. Filtrering, adsorption och sedimentation som separationsmetoder, desinfektion som kemisk/biologisk barriär, och gränsen för vad ett vattenverk kan rena.

## Lgr22 (kemi åk 7–9)
”Några kemiska processer i mark, luft och vatten samt deras koppling till frågor om miljö och hälsa, till exempel växthuseffekten, vattenrening och spridning av miljögifter.”

## Varför iPad
Allt ryms utan scroll, stora kort, en hand, ingen text som måste läsas för att förstå uppgiften (frågan läses också upp). Fakta: Svenskt Vatten, Naturvårdsverket.

## Testplan (mätbart)
- 0 px scroll i båda axlar vid 1024×768, 768×1024, 390×844, 1440×900.
- Alla tryckytor ≥ 44 px.
- Hela sessionen 15/15 med riktiga touch-händelser, mp3 begärs (inte bara 200 på lines.js).
- Kottens 80×80-hörn tomt i start-, spel- och sluttillstånd.
- verify.cjs: fakta mot handskrivet facit, varje fråga och förklaring har mp3, 0 speechSynthesis.
