# cloudvibe Website: Übergabe fürs Coding

Stand 16.12.2026. Dieser Ordner enthält die fertige neue Website von cloudvibe (IT-Dienstleister aus Goch): 44 Seiten zum Anklicken, dazu die Quellen. Design, Texte und Abläufe sind entschieden. Ein Backend gibt es nicht: Formulare senden nichts ab, Login und Editor sind Attrappen mit Speicher im Browser.

**Zielsystem:** Odoo Enterprise, selbst gehostet (Website-Modul). Die HTML-Seiten sind die verbindliche Vorlage für Aussehen, Texte und Verhalten.

**Was zu tun ist, in welcher Reihenfolge und wer es macht,** steht im Dokument „Übergabe“ (PDF, kommt von Leon, liegt bewusst nicht hier) und gleichlautend im Editor unter „Ersteinrichtung“. Diese Datei erklärt nur, wie der Ordner aufgebaut ist.

## Ordner

| Pfad | Inhalt |
|---|---|
| `sitemap.html` | **Hier anfangen.** Seitenbaum zum Anklicken, je Seite Adresse, H1, Aufbau, Knöpfe und Link. |
| `seiten/*.html` | Jede Seite als eigene Datei, so wie sie live aussehen soll (CSS, JS, Schriften und Bilder eingebettet, daher groß). |
| `quellen/` | Die Quellen, klein und modular. **Zum Lesen und Übernehmen besser geeignet als die großen Dateien.** Gebaut wird hier nicht. |
| `quellen/basis/` | Gemeinsame Teile: `basis.css` (Designsystem), `basis.js` (Kopfleiste, Menü, Dunkelmodus, Lexikon, Cookies, Welle), `inhalte.js` (setzt Editor-Inhalte auf den Seiten ein), `kopf.html`, `fuss.html`, `kontakt.html`, `newsletter*.html`, `lexikon.js`, `lexikon_lang.json`, `stimmen.json`, `weiterleitungen.json`. `steuerung*.html` ist nur das Vorschau-Panel. |
| `quellen/seiten/` | Je Seite `name.html` (Inhalt von `<main>`), `name.css`, `name.js`. |
| `quellen/assets/` | Schriften, Logo, Favicons, Teamfotos, Partnerlogos, Saisonschmuck, Vorschaubild. |
| `quellen/status/` | Abrufdienst für „Aktuelle Störungen“ (Node.js). |
| `quellen/seiten.json` | Alle Seiten mit Pfad, SEO-Titel, Beschreibung und Telefonnummern. |
| `livegang/` | `robots.txt`, `llms.txt`, `sitemap.xml` (nur zum Vergleich, Odoo erzeugt eine eigene) und `weiterleitungen.csv` (48 mit „301“ einspielen, 7 mit „bleibt“ weglassen). |
| `dokumente/` | `kurzanleitung-team.pdf`, fertig, Ziel `/dokumente/kurzanleitung-team.pdf`. |
| `werkzeuge/` | `inhalte_uebernehmen.mjs` liest eine Datei aus „Inhalte sichern“ (siehe unten). `seo-pruefen.cjs` prüft Titel, Beschreibungen und strukturierte Daten. |
| `OPTIONEN.md` | Details und Entscheidungen je Funktion, Abschnitt „Inhalte pflegen“ mit der Zuordnung zu Odoo. |
| `seiten_mit_optionen/`, `einstellungen.js` | Dieselben Seiten mit Vorschau-Panel. Nur zum Ansehen, nicht umsetzen. |

**So entsteht eine Seite:** `basis/kopf.html` + `seiten/<name>.html` + `basis/fuss.html`. CSS = `schriften.css` + `basis.css` + CSS der Vorlagenseiten (`stil` in `seiten.json`) + `<name>.css`. JS = `lexikon.js` + `basis.js` + `inhalte.js` + Zusatzskripte (`skript` in `seiten.json`) + `<name>.js`. In den Quellen stehen Platzhalter, die `bauen.mjs` ersetzt: `{{LINK:id}}` Link auf eine Seite, `{{HC}}` Begriff „Gesundheitswesen“, `{{SUPPORT}}`/`{{SALES}}` Telefonnummern (national), `{{SUPPORT_TEL}}`/`{{SALES_TEL}}` für `tel:`-Links, `{{FW}}` Fernwartungs-Download, `{{PFEIL}}`/`{{CHEV}}`/`{{TEL}}` Symbole, `{{LOGO}}`, `{{BILD:…}}`, `{{FUSSMAIL}}` Mail je Bereich, `<!--@kontakt-->`, `<!--@stimmen:…-->`, `<!--@newsletter-->`, `<!--@softwarekarten-->`, `<!--@abschluss-->`.

## Inhalte aus dem Editor übernehmen

Bis Odoo läuft, pflegt cloudvibe im Editor (`/kundenportal/inhalte`). Der speichert nur im Browser der Person, die pflegt. „Ersteinrichtung“ → „Inhalte sichern“ lädt alles als `cloudvibe-inhalte-<Datum>.json` herunter. Mit Node.js auslesen:

```
node werkzeuge/inhalte_uebernehmen.mjs <Datei.json> --probe     nur zeigen
node werkzeuge/inhalte_uebernehmen.mjs <Datei.json>             übernehmen
node werkzeuge/inhalte_uebernehmen.mjs --zurueck                rückgängig
```

Ergebnis: `quellen/basis/inhalte_start.json` (alle Inhalte) und `quellen/assets/inhalte/` (Bilder und Dateien). Von dort in Odoo eintragen.

## Seiten

| Seite | Adresse | Fertige Datei | Quelle |
|---|---|---|---|
| Startseite | `/` | `seiten/index.html` | `quellen/seiten/startseite.html` |
| Gesundheitswesen | `/gesundheitswesen` | `seiten/gesundheitswesen.html` | `quellen/seiten/gesundheitswesen.html` |
| Arztpraxen und MVZ | `/gesundheitswesen/arztpraxen` | `seiten/gesundheitswesen-arztpraxen.html` | `quellen/seiten/arztpraxen.html` |
| Apotheken | `/gesundheitswesen/apotheken` | `seiten/gesundheitswesen-apotheken.html` | `quellen/seiten/apotheken.html` |
| Pflege und SAPV | `/gesundheitswesen/pflegeeinrichtungen` | `seiten/gesundheitswesen-pflegeeinrichtungen.html` | `quellen/seiten/pflege.html` |
| Telematikinfrastruktur | `/gesundheitswesen/telematikinfrastruktur` | `seiten/gesundheitswesen-telematikinfrastruktur.html` | `quellen/seiten/ti.html` |
| Sicherheits-Check | `/sicherheits-check` | `seiten/sicherheits-check.html` | `quellen/seiten/sicherheitscheck.html` |
| Kanzleien | `/kanzleien` | `seiten/kanzleien.html` | `quellen/seiten/kanzleien.html` |
| Unternehmen | `/unternehmen` | `seiten/unternehmen.html` | `quellen/seiten/unternehmen.html` |
| DATEV | `/leistungen/datev` | `seiten/leistungen-datev.html` | `quellen/seiten/datev.html` |
| SelectLine | `/leistungen/selectline` | `seiten/leistungen-selectline.html` | `quellen/seiten/selectline.html` |
| Managed Services | `/managed-services` | `seiten/managed-services.html` | `quellen/seiten/managed.html` |
| KI sicher nutzen | `/ki-sicher-nutzen` | `seiten/ki-sicher-nutzen.html` | `quellen/seiten/ki.html` |
| Schulungen | `/leistungen/schulungen` | `seiten/leistungen-schulungen.html` | `quellen/seiten/schulungen.html` |
| Websites | `/leistungen/websites` | `seiten/leistungen-websites.html` | `quellen/seiten/websites.html` |
| Managed Backup | `/leistungen/managed-backup` | `seiten/leistungen-managed-backup.html` | `quellen/seiten/backup.html` |
| Microsoft-365-Backup | `/leistungen/microsoft-365-backup` | `seiten/leistungen-microsoft-365-backup.html` | `quellen/seiten/microsoft_backup.html` |
| Firewall und Security | `/leistungen/firewall-security` | `seiten/leistungen-firewall-security.html` | `quellen/seiten/firewall.html` |
| WLAN | `/leistungen/wlan` | `seiten/leistungen-wlan.html` | `quellen/seiten/wlan.html` |
| Cloud-Telefonie | `/leistungen/cloud-telefonie` | `seiten/leistungen-cloud-telefonie.html` | `quellen/seiten/telefonie.html` |
| Über uns | `/ueber-uns` | `seiten/ueber-uns.html` | `quellen/seiten/ueber.html` |
| Team | `/ueber-uns/team` | `seiten/ueber-uns-team.html` | `quellen/seiten/team.html` |
| Referenzen | `/ueber-uns/referenzen` | `seiten/ueber-uns-referenzen.html` | `quellen/seiten/referenzen.html` |
| Karriere | `/ueber-uns/karriere` | `seiten/ueber-uns-karriere.html` | `quellen/seiten/karriere.html` |
| Niederrhein | `/it-service-niederrhein` | `seiten/it-service-niederrhein.html` | `quellen/seiten/niederrhein.html` |
| Kleve | `/it-service-kleve` | `seiten/it-service-kleve.html` | `quellen/seiten/kleve.html` |
| Emmerich am Rhein | `/it-service-emmerich` | `seiten/it-service-emmerich.html` | `quellen/seiten/emmerich.html` |
| Kalkar | `/it-service-kalkar` | `seiten/it-service-kalkar.html` | `quellen/seiten/kalkar.html` |
| Goch | `/it-service-goch` | `seiten/it-service-goch.html` | `quellen/seiten/goch.html` |
| Kevelaer | `/it-service-kevelaer` | `seiten/it-service-kevelaer.html` | `quellen/seiten/kevelaer.html` |
| Geldern | `/it-service-geldern` | `seiten/it-service-geldern.html` | `quellen/seiten/geldern.html` |
| News | `/news` | `seiten/news.html` | `quellen/seiten/news.html` |
| Newsletter | `/news/newsletter` | `seiten/news-newsletter.html` | `quellen/seiten/newsletter.html` |
| Datensicherung in der Praxis | `/news/datensicherung-in-der-praxis` | `seiten/news-datensicherung-in-der-praxis.html` | `quellen/seiten/newsbeitrag.html` |
| Impressum | `/impressum` | `seiten/impressum.html` | `quellen/seiten/impressum.html` |
| Datenschutz | `/datenschutz` | `seiten/datenschutz.html` | `quellen/seiten/datenschutz.html` |
| AGB | `/agb` | `seiten/agb.html` | `quellen/seiten/agb.html` |
| Lexikon | `/lexikon` | `seiten/lexikon.html` | `quellen/seiten/lexikon.html` |
| Aktuelle Störungen | `/aktuelle-stoerungen` | `seiten/aktuelle-stoerungen.html` | `quellen/seiten/stoerungen.html` |
| Termin vereinbaren | `/termin` | `seiten/termin.html` | `quellen/seiten/termin.html` |
| Support | `/support` | `seiten/support.html` | `quellen/seiten/support.html` |
| Ticket eröffnen | `/support/ticket` | `seiten/support-ticket.html` | `quellen/seiten/ticket.html` |
| Kundenportal (noindex) | `/login` | `seiten/login.html` | `quellen/seiten/login.html` |
| Inhalte pflegen (noindex) | `/kundenportal/inhalte` | `seiten/kundenportal-inhalte.html` | `quellen/seiten/editor.html` |

Öffentlich sind 42 Seiten. Login und „Inhalte pflegen“ bleiben gesperrt (`noindex`).

## Menü

- **Gesundheitswesen:** Übersicht, Arztpraxen und MVZ, Apotheken, Pflege und SAPV, Telematikinfrastruktur, Aktuelle Störungen
- **Kanzleien** · **Unternehmen**
- **Leistungen:** Managed Services, KI sicher nutzen, Schulungen, Websites, DATEV, SelectLine, Termin vereinbaren
- **Über uns:** Übersicht, Team, Referenzen, Karriere, News
- **Rechts:** Support (Support- und Notfallnummer, Ticket, Kurzanleitung, Kundenportal), Ticket, Fernwartung (blau, lädt die Datei)

Eine Kontaktseite gibt es nicht. DATEV: cloudvibe supportet DATEV, ist aber kein DATEV-Partner und vertreibt DATEV nicht, so formulieren.

## Designsystem (verbindlich)

- **Hell ist Standard.** Hintergrund `#fff`, Text `#14171C`, gedämpft `#4F5663`, Linie `#E3E8F0`, Blau `#2D6CDF`, Grün-Text `#1E8A1A`, Akzent-Grün `#2EB329`. Seitenverlauf `#fff` → `#F4F7FC` → `#E6EDF8`.
- **Dunkel** nur über den Schalter in der Fußzeile, nie nach Systemeinstellung: Hintergrund `#0B0D10`, Fläche `#121A27`, Text `#fff`, gedämpft `#AEB5C2`, Linie `#252A33`, Grün-Text `#4BD545`, Blau als Schrift `#5B8EF0`.
- **Schriften:** Comfortaa 300/700 (Überschriften), Mozilla Text 400/700 (Text), vom eigenen Server.
- **Logo:** immer das Original, frei links neben der Leiste, 64 px hoch, 70 px Abstand. Wird es eng, misst `basis.js` nach.
- **Formen:** Kopfleiste und Knöpfe Radius 100 px, Textkacheln als Milchglas. Grün nur für „Anrufen“.
- **Keine Farbverlaufs-Streifen**, keine aufgesetzten Tags, viel Weißraum. Hintergründe wechseln hell und Fläche.
- **Werkzeugseiten** (Termin, Ticket, Login, Support, Lexikon) ohne Hero, H1 nur für Suchmaschinen und Screenreader.
- Werte und Bausteine stehen in `quellen/basis/basis.css`.

**Nicht umsetzen:** Abschnitte mit Klasse `mod-aus` und Zusatzmodule (`data-extra`), sie sind ausgeblendet und nur Vorrat. Dazu das Vorschau-Panel.

## Funktionen und Anbindung

| Funktion | Seite | Ziel |
|---|---|---|
| Kontaktformular | Bereichs- und Leistungsseiten | Odoo CRM |
| Sicherheits-Check mit Selbsttest | `/sicherheits-check` (`?branche=…#selbsttest`) | Odoo CRM |
| Ticket, geführt (Störung oder Anfrage) | `/support/ticket` (`?anliegen=…`, `?g=CODE`) | Odoo Helpdesk |
| Termin, 10 Arten | `/termin` (`?art=erst\|website\|ti\|check\|datev\|sl\|ki\|rueck\|kunde\|schulung`) | Odoo Termine |
| Newsletter | `/news/newsletter`, News, Beitrag | Odoo E-Mail-Marketing, Double-Opt-in |
| Bewerbung | `/ueber-uns/karriere` | E-Mail an hire@ |
| Login | `/login` | ein Konto für Kundenplattform und Odoo `/my` |
| Inhalte pflegen | `/kundenportal/inhalte` | Odoo, siehe `OPTIONEN.md` |
| Aktuelle Störungen | `/aktuelle-stoerungen`, Startseite, Ortsseiten | `/status/lage.json` aus `quellen/status/abruf.mjs` |
| Fernwartung | Menü, Support, Login | Download `/fernwartung/cloudvibe-quicksupport.exe`, Adresse bleibt fest |
| Cookies | alle | Notwendig, Statistik, Marketing, Externe Medien, Consent Mode v2 |

## SEO

Titel, Beschreibung, Canonical, Open Graph und JSON-LD stehen fertig im Kopf jeder Seite (LocalBusiness, WebSite, WebPage, BreadcrumbList, Service, FAQPage, BlogPosting, DefinedTermSet). Genau eine H1 je Seite. Es fehlen noch `Event` für Schulungen und der Autor bei News. Prüfen: `node werkzeuge/seo-pruefen.cjs seiten --livegang livegang`.

**Diese Vorschau trägt auf allen Seiten `noindex`.** Zum Livegang entfällt das Tag, außer auf Login und „Inhalte pflegen“.

## Inhaltliche Regeln

- Ansprache **Du**. **Keine Gedankenstriche** als Satzzeichen. **Nie Preise, Rabatte, Prozente.** SLA ohne Zeiten und Zahlen.
- Zahlen, Fristen, Zertifikate und Zitate nur mit Beleg. Apotheken und Pflege immer einzeln nennen.
- Telefon: `02823 8901434-60` Vertrieb, `-00` Support (Mo bis Fr 8 bis 17 Uhr), `-99` Notfall.
- E-Mail: kontakt@ allgemein, wecare@ Gesundheitswesen, weenable@ Kanzleien und Unternehmen, hire@ Karriere, support@ Support.

**Stammdaten:** cloudvibe GmbH, Firmensitz Maria-Niemann-Weg 10, 47574 Goch; Büro Von-Monschaw-Str. 12a, 47574 Goch. HRB 18521 AG Kleve, Geschäftsführung Lukas M. Kowal, USt-ID DE358683658.

**Neu erzeugen:** im Projektordner unter `Mockup/_quellen/` mit `node bauen.mjs --uebergabe`. Das überschreibt diesen Ordner, außer README.md, OPTIONEN.md und einstellungen.js.
