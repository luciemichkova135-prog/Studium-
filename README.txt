MOJE STUDIUM – VELKÁ SOUHRNNÁ AKTUALIZACE
VERZE 36 – Cermat plán na 3 měsíce; zachovány opravy testů z V34

Tato verze navazuje na V32 a obsahuje průběžné změny aplikace od V21. Nejde o samostatný doplněk: ZIP obsahuje kompletní sadu osmi souborů pro přepsání současné instalace.

INSTALACE / AKTUALIZACE
1. Rozbal ZIP.
2. Nahraj všech 8 souborů přímo do kořenové složky GitHub Pages repozitáře a přepiš stávající soubory.
3. Proveď Commit changes a počkej na publikování GitHub Pages.
4. Otevři aplikaci online, aby se stáhla nová verze a service worker obnovil offline cache.
5. Před aktualizací doporučujeme v aplikaci vyexportovat zálohu studijních dat.

OBSAH APLIKACE – EJU / MEXT
- Zachovány samostatné prostory EJU a MEXT a možnost přepínání prostorů v Nastavení.
- Zachována osnova matematiky, fyziky a chemie a jejich dosavadní studijní obsah.
- Zachovány původní testové banky a studijní nástroje, včetně poznámek, sebehodnocení, plánování, opakování, časovače, statistik, milníků a dalších funkcí dostupných v předchozí verzi.
- Osobní data jednotlivých prostorů jsou oddělena podle implementace předchozí verze.

OBSAH PROSTORU CERMAT
- Samostatný prostor Cermat se dvěma předměty: Čeština a Matematika.
- Čeština: 22 kapitol C01–C22.
- Matematika: 26 kapitol M01–M26.
- Každá kapitola je samostatné téma bez podtémat a obsahuje 10 testových úloh; celkem 480 testových úloh.
- U všech 48 kapitol jsou doplněny přehledy a výklady. Tato verze navíc obnovuje chybějící přehledy a výklady češtiny C16–C20, které v předchozím ZIPu nebyly zachovány.
- Zachovány volby a studijní možnosti témat zavedené ve V21.
- Plán Cermat je členěn do tříměsíčních bloků.
- Obsah kapitol Cermat vychází z dodaných podkladů k přijímacím zkouškám 2027; testy zůstávají součástí jednotlivých kapitol.

ROZSAH ZMĚN V TÉTO SOUHRNNÉ VERZI
- V21: možnosti a studijní nastavení témat Cermat.
- V22–V26: postupné zpracování kapitol českého jazyka C01–C22; v této verzi jsou přehledy a výklady přítomny u všech 22 kapitol.
- V27–V32: postupné zpracování kapitol matematiky M01–M26; v této verzi jsou přehledy a výklady přítomny u všech 26 kapitol.
- V33: sjednocení verze, aktualizace service worker cache, oprava zastaralého README a doplnění chybějících výkladů C16–C20.

TECHNICKÉ POZNÁMKY
- ZIP obsahuje přesně těchto 8 souborů: index.html, style.css, app.js, curriculum.json, manifest.webmanifest, icon.svg, sw.js, README.txt.
- PWA potřebuje HTTPS (např. GitHub Pages) a první načtení online, aby se vytvořila offline cache.
- Studijní data jsou ukládána lokálně v prohlížeči daného zařízení; automatická synchronizace mezi zařízeními není zaručena. Pravidelně exportuj zálohu.
- Obsah je studijní pomůcka. Aktuální požadavky přijímacích zkoušek, EJU a jednotlivých škol si ověřuj v jejich oficiálních materiálech.


V34 – oprava Cermat testů
- Po uložení skóre aplikace ověří, že se výsledek zapsal do úložiště tohoto zařízení, a zobrazí potvrzení.
- Pokud se zápis nepodaří nebo jej nelze ověřit, zobrazí chybové hlášení.
- Při nastavení známky 1 u kapitoly Cermat se nabídne spuštění testu této kapitoly.
- Skóre testu se nadále vyhodnocuje ručně: uživatelka porovná odpovědi se vzorovým řešením a zadá počet správných úloh (0–10).


V35 – plán Cermat
- Plán Cermat je rozdělen do čtyř tříměsíčních bloků (celkem 12 měsíců).
- Čeština C01–C22 a matematika M01–M26 jsou rozloženy do bloků; průběžný pokrok se počítá podle známek kapitol.


PLÁN CERMAT – CELKEM 3 MĚSÍCE
1. měsíc: Čeština C01–C07 a Matematika M01–M09.
2. měsíc: Čeština C08–C15 a Matematika M10–M18.
3. měsíc: Čeština C16–C22 a Matematika M19–M26; dokončení učiva a opakování.
Nejde o tříměsíční bloky rozložené do jednoho roku. Celý plán trvá tři měsíce.


V37 – OPRAVA AKTUALIZACE
- Sjednocena verze aplikace na 37 v app.js a index.html.
- Při spuštění aplikace se navíc výslovně kontroluje dostupnost nové verze service workeru.
- Cermat plán zůstává rozvržen do celkem tří měsíců.


V38 – OPRAVA UKLÁDÁNÍ, PLÁNU A TESTŮ
- Ukládají se pouze osobní známky, výsledky testů, poznámky a historie; nikoli celý obsah kurikula.
- Cermat kapitoly bez podtémat mají vlastní známku a správně se započítávají do tříměsíčního plánu.
- Výsledek Cermat testu ukládá také známku kapitoly a je ověřen zpětným načtením uložených dat.
- Automatické spuštění testu po nastavení známky 1 zůstává aktivní; chyba ukládání už nepřeruší jeho spuštění.
- Celý plán Cermat trvá tři měsíce.


V43 – ČASOVAČ S PAUZOU A SOUČTEM ČASU
- Časovač lze pozastavit a později obnovit; pozastavená doba se nezapočítává.
- Ukončení uloží celou odpracovanou dobu včetně předchozích částí před pauzou.
- U každého tématu se zobrazuje součet všech dokončených měření.
- U každého předmětu se zobrazuje součet všech jeho měření.
- Opakovaná měření se sčítají a souhrny se po ukončení okamžitě aktualizují.
