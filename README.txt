MOJE STUDIUM – PWA PRO ANDROID
VERZE 17 – aktualizace samostatných prostorů EJU, MEXT a Cermat

INSTALACE / AKTUALIZACE
1. Rozbal ZIP.
2. Nahraj všech 8 souborů přímo do kořenové složky GitHub Pages repozitáře a přepiš staré soubory.
3. Proveď Commit changes a počkej na publikování GitHub Pages.
4. Otevři již nainstalovanou aplikaci online, aby se stáhla aktualizace. Není nutné aplikaci odinstalovat ani znovu instalovat.

OBSAH
- Matematika, fyzika a chemie: 60 kapitol a 363 podtémat.
- Výklady, ukázkové příklady, vlastní poznámky, sebehodnocení 1–5, testy a souhrnné testy kapitol.
- Denní plán, opakování, časovač, kalendář, statistiky, osmipololetní plán a milníky.
- Banka úloh, deník chyb, adaptivní označení obtížnosti, související témata a predikce dokončení.
- Správa úložiště v Nastavení, selektivní mazání dat a offline cache.
- Nově: kartičky pro aktivní vybavování, vyhledávání témat a poznámek, oblíbená témata, týdenní časový cíl, vzorcovník, orientační mapa předpokladů, SAT Math cíl/poslední cvičné skóre a EJU vlastní připravenost v matematice/fyzice/chemii, export jednoho předmětu a import vlastních úloh v JSON.

AKTUALIZACE OBSAHU F1–F10
- První polovina fyziky: 10 kapitol, 60 podtémat a 180 autorských testových otázek.
- Každé podtéma má tři otázky se čtyřmi možnostmi a vysvětlením správné odpovědi; první otázka je použita také jako ukázkový řešený příklad.
- Souhrnný test kapitoly vybírá otázky z jejích šesti podtémat.

NOVÉ STUDIJNÍ NÁSTROJE
- Kartičky se tvoří z dostupných výkladů a odborného slovníčku. Jde o automaticky sestavené podněty k vybavování, nikoli o ručně ověřené flashcards.
- Mapa předpokladů vychází z pořadí témat v osnově; není odborně validovaným grafem znalostních závislostí.
- Vzorcovník obsahuje vybraný základní soubor vztahů. Vždy kontroluj podmínky použití a značení veličin podle učebnice.
- SAT Math a EJU režimy slouží pro evidenci přípravy, vlastních výsledků a poznámek. SAT skóre není predikcí oficiálního výsledku. Neobsahují licencovanou ani oficiální databázi zkouškových otázek a nezaručují shodu s aktuálními požadavky.
- Import vlastních úloh: JSON pole nebo objekt {"questions":[...]}. Každá položka může obsahovat prompt, solution, subject, topic a level (basic, advanced, challenge). Před použitím ověř správnost zadání a řešení.
- Úlohy importované z JSON se ukládají do banky. Automaticky generované otázky k tématům jsou pomocné a nebyly všechny odborně ručně ověřeny.
- Analýza chyb dovoluje označit příčinu chyby; neurčuje ji automaticky.
- Týdenní cíl měří pouze čas z časovače, ne ručně zaznamenané studijní aktivity.
- Graf vývoje znalostí zobrazuje historické vlastní známky při zaznamenaném studiu; není nezávislým testem znalostí.

ZÁLOHOVÁNÍ A SOUKROMÍ
- Všechna data zůstávají v lokálním úložišti prohlížeče v daném zařízení. Automatická synchronizace mezi zařízeními není implementována.
- Před importem zálohy doporučujeme exportovat současná data. Import nahrazuje uloženou osnovu a související studijní data.
- Export jednoho předmětu je určen k samostatnému uložení; import jednoho předmětu jako slučování není implementován.
- Google Fonts nejsou nutné; při offline použití se použije systémové písmo.

OMEZENÍ A OVĚŘENÍ
- Obsah osnovy je pracovní plán, nikoli oficiální seznam požadavků EJU/MEXT/SAT.
- Ověř aktuální požadavky EJU u JASSO a konkrétní univerzity, SAT u College Board.
- PWA potřebuje HTTPS (např. GitHub Pages) a první načtení online, aby se uložila offline cache.
- Data mohou být odstraněna vymazáním dat webu v prohlížeči; pravidelně zálohuj.


AKTUALIZACE MATEMATIKY M1–M10
Prvních 10 kapitol matematiky (60 podtémat) má vlastní sadu tří konkrétních početních nebo aplikačních otázek s možnostmi odpovědí a vysvětleným řešením. Souhrnné testy těchto kapitol vybírají otázky přímo z příslušných podtémat. Ostatní kapitoly a předměty zůstávají obsahově beze změny a dosud používají původní generátor kontrolních tvrzení.


AKTUALIZACE MATEMATIKY M11–M20
- Doplněn a přepracován obsah všech 60 podtémat kapitol M11 až M20.
- Každé podtéma má vlastní teorii, ukázkový řešený příklad a 3 autorské kontrolní otázky s možnostmi a vysvětlením.
- Souhrnný test kapitoly vybírá až 18 autorských otázek napříč jejími podtématy.
- Tato aktualizace navazuje na M1–M10 v předchozí verzi ZIP.
- Obsah M11–M20 je na úrovni rozšířené středoškolské matematiky a úvodních vysokoškolských témat; před použitím v oficiální přípravě je vhodná odborná kontrola.


Aktualizace: Fyzika F11–F21 – doplněno 68 podtémat, výklady, ukázkové příklady a 204 testových otázek s vysvětlením.


Aktualizace: chemie CH1–CH10 (60 podtémat, 180 otázek, výklady a ukázkové příklady).


Aktualizace: Chemie CH11–CH19. Doplněno 9 kapitol, 55 podtémat, výklady, ukázkové příklady a 165 testových otázek.


VELKÁ AKTUALIZACE – KOMPLETNÍ BANKA OTÁZEK
- Všech 3630 testových otázek je součástí souboru curriculum.json.
- Banka pokrývá všech 363 podtémat matematiky, fyziky a chemie; každé má 10 otázek.
- Otázky jsou dostupné v testech příslušných podtémat a v souhrnných testech kapitol.
- Aktualizována verze offline cache service workeru, aby se po nasazení stáhly nové soubory.


OPRAVA v13: Opraveno slučování uloženého pokroku s novým kurikulem. Starší lokálně uložená data již nepřepisují otázky, teorii ani příklady z aktualizace. Zachovává se mastery, poznámka, datum posledního studia a historie.

ONLINE / OFFLINE PŘEPÍNÁNÍ (v14)
- V Nastavení lze ručně zvolit Automaticky, Online nebo Offline.
- Online režim upřednostňuje aktuální soubory ze stejného webu; při výpadku internetu použije uloženou kopii.
- Offline režim používá pouze soubory uložené v offline cache. Aplikaci je nutné nejprve alespoň jednou načíst online.
- Automatický režim zkouší internet a při nedostupnosti použije uložené soubory.
- Barevný režim (světlý, tmavý, pastelový) se ukládá samostatně a při přepnutí online/offline se nemění.
- Studijní data i nastavení jsou uložena lokálně v prohlížeči. Přepnutí režimu není synchronizace mezi zařízeními.


VERZE 15 – SAMOSTATNÉ STUDIJNÍ PROSTORY
- V Nastavení lze přepínat mezi prostory EJU, MEXT a Cermat.
- EJU zachovává dosavadní data uložená ve starší verzi aplikace.
- MEXT má vlastní oddělené úložiště a začíná čistou výchozí osnovou matematiky, fyziky a chemie.
- Cermat má vlastní oddělené úložiště a prázdné složky Čeština a Matematika; výchozí otázky EJU se do něj nekopírují.
- Všechny prostory sdílejí funkce aplikace a vzhled, ale nikoli osobní poznámky, výsledky, historii, časovač, záložky ani vlastní úlohy.


VERZE 16 – OPRAVA INICIALIZACE
- Opravuje pořadí spouštění aplikace: inicializace proběhne až po načtení všech rozšíření a ovládacích prvků.
- Po načtení se obnoví také obsah studijního centra, záložky, vzorce a označení aktivního studijního prostoru.
- Aktualizována verze offline cache, aby se nová verze po online načtení nepoužívala společně se starou cache.


Verze 18 (27. 12. 2026): Opravena obsluha tlačítek pro přepínání studijních prostorů. Tlačítka mají přímé volání a záložní zachycení kliknutí; změněno číslo cache service workeru.


Verze 19 (27. 12. 2026): Upraven vzhled předmětu Čeština v prostoru Cermat do výraznějšího červeno-modrého stylu s vlastním znakem. Plán v prostoru Cermat je nově rozdělen do tří měsíců místo osmi pololetí/ročníků. Ostatní studijní prostory zachovávají původní plán.


Verze 20: Cermat nyní obsahuje 22 kapitol češtiny a 26 kapitol matematiky bez podtémat. Každá kapitola má 10 původních úloh z dodaného PDF zadání a klíč odpovědí s vysvětlením z PDF řešení. Odpovědi se vyplňují vlastními slovy, řešení se zobrazí po rozkliknutí a výsledek 0–10 se ukládá do samostatného prostoru Cermat.
