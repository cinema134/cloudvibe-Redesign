/* ================= Lexikon: Begriffe für die Erklärungen im Text =================
   Im Text: <span class="lx" data-lx="ti">Telematikinfrastruktur</span>
   Später speist dieselbe Liste die Lexikon-Seite. Keine Fristen oder Zahlen ohne Quelle. */
const LEX = {
  mvz: { t: 'MVZ', b: 'Gesundheitswesen', d: 'Medizinisches Versorgungszentrum: eine Einrichtung, in der mehrere Ärztinnen und Ärzte zusammenarbeiten, oft mehrerer Fachrichtungen und an mehreren Standorten.' },
  sapv: { t: 'SAPV', b: 'Gesundheitswesen', d: 'Spezialisierte ambulante Palliativversorgung: Teams aus Ärztinnen, Ärzten und Pflegekräften, die schwerkranke Menschen zu Hause oder im Hospiz versorgen.' },
  ti: { t: 'Telematikinfrastruktur (TI)', b: 'Gesundheitswesen', d: 'Das gesicherte Netz des Gesundheitswesens. Darüber tauschen Praxen, Apotheken, Pflegeeinrichtungen und Krankenkassen Daten aus, zum Beispiel für das E-Rezept oder die elektronische Patientenakte.' },
  erezept: { t: 'E-Rezept', b: 'Gesundheitswesen', d: 'Das elektronische Rezept. Es wird über die Telematikinfrastruktur ausgestellt und in der Apotheke eingelöst.' },
  epa: { t: 'Elektronische Patientenakte (ePA)', b: 'Gesundheitswesen', d: 'Eine digitale Akte für Gesundheitsdaten von Versicherten. Praxen greifen über die Telematikinfrastruktur darauf zu.' },
  smcb: { t: 'SMC-B', b: 'Gesundheitswesen', d: 'Der Ausweis einer Praxis, Apotheke oder Einrichtung in der Telematikinfrastruktur.' },
  konnektor: { t: 'Konnektor', b: 'Gesundheitswesen', d: 'Ein Gerät, das die Praxis sicher mit der Telematikinfrastruktur verbindet, ähnlich einem besonders gesicherten Router.' },
  tigateway: { t: 'TI-Gateway', b: 'Gesundheitswesen', d: 'Der Zugang zur Telematikinfrastruktur über ein Rechenzentrum, statt über einen eigenen Konnektor vor Ort.' },
  kartenterminal: { t: 'Kartenterminal', b: 'Gesundheitswesen', d: 'Ein Lesegerät für Gesundheitskarten und den Praxis- oder Institutionsausweis (SMC-B), angebunden an die Telematikinfrastruktur.' },
  kim: { t: 'KIM', b: 'Gesundheitswesen', d: 'Kommunikation im Medizinwesen: der sichere E-Mail-Dienst der Telematikinfrastruktur, zum Beispiel für den elektronischen Arztbrief.' },
  ms: { t: 'Managed Services', b: 'Technik', d: 'IT-Leistungen, die ein Dienstleister dauerhaft betreibt und betreut, statt nur im Notfall zu helfen. Was dazugehört, wird vorab vereinbart.' },
  backup: { t: 'Managed Backup', b: 'Technik', d: 'Datensicherung als Dienstleistung: Ein Dienstleister richtet die Sicherung ein und betreut sie dauerhaft.' },
  nas: { t: 'NAS', b: 'Technik', d: 'Network Attached Storage: ein Speichergerät im Netzwerk, auf dem mehrere Rechner Daten ablegen können.' },
  vm: { t: 'Virtuelle Maschine (VM)', b: 'Technik', d: 'Ein Rechner, der als Software auf einem Server läuft. Mehrere virtuelle Maschinen können sich einen Server teilen.' },
  sla: { t: 'SLA', b: 'Technik', d: 'Service Level Agreement: die schriftliche Vereinbarung zwischen Kunde und Dienstleister, welche Leistungen in welcher Qualität erbracht werden.' },
  fernwartung: { t: 'Fernwartung', b: 'Technik', d: 'Hilfe am Computer aus der Ferne: Der Support verbindet sich mit deiner Erlaubnis über das Internet mit deinem Rechner und hilft direkt, ohne Anfahrt.' },
  firewall: { t: 'Firewall', b: 'Technik', d: 'Ein Schutzsystem zwischen deinem Netzwerk und dem Internet, das unerwünschte Verbindungen blockiert.' },
  phishing: { t: 'Phishing', b: 'Technik', d: 'Gefälschte E-Mails oder Webseiten, die an Passwörter oder andere Daten kommen wollen.' },
  copilot: { t: 'Microsoft 365 Copilot', b: 'Technik', d: 'Der KI-Assistent in Microsoft 365, zum Beispiel in Outlook, Word und Teams. Er arbeitet mit allen Daten, auf die die jeweilige Person Zugriff hat.' },
  kivo: { t: 'KI-Verordnung', b: 'Recht', d: 'Das Gesetz der EU zu künstlicher Intelligenz (AI Act). Es regelt den Einsatz von KI-Systemen, gestaffelt nach ihrem Risiko.' },
  datev: { t: 'DATEV', b: 'Software', d: 'Software für Steuerberatung, Rechnungswesen und Lohn, verbreitet in Kanzleien und in der Buchhaltung von Unternehmen.' },
  selectline: { t: 'SelectLine', b: 'Software', d: 'Kaufmännische Software für den Mittelstand, mit Modulen für Warenwirtschaft, Rechnungswesen und Produktion.' },
  // SEO/GEO (27.11.2026): Begriffe, nach denen unsere Zielgruppen suchen. Reine Begriffserklärungen, keine Leistungszusage, keine Fristen.
  eau: { t: 'eAU', b: 'Gesundheitswesen', d: 'Elektronische Arbeitsunfähigkeitsbescheinigung: Die Praxis übermittelt die Krankschreibung über die Telematikinfrastruktur direkt an die Krankenkasse.' },
  pvs: { t: 'Praxisverwaltungssystem (PVS)', b: 'Gesundheitswesen', d: 'Die Software, mit der eine Arzt- oder Zahnarztpraxis Patientendaten, Termine, Abrechnung und Dokumentation verwaltet.' },
  itsr: { t: 'IT-Sicherheitsrichtlinie (Praxen)', b: 'Gesundheitswesen', d: 'Verbindliche Vorgaben der Kassenärztlichen und der Kassenzahnärztlichen Bundesvereinigung (KBV, KZBV) zur IT-Sicherheit in Arzt- und Zahnarztpraxen nach § 390 SGB V, gestaffelt nach Größe der Praxis.' },
  erv: { t: 'Elektronischer Rechtsverkehr', b: 'Recht', d: 'Die elektronische Kommunikation mit Gerichten und Behörden. Dafür gibt es eigene sichere Postfächer, zum Beispiel beA, beN, beSt, beBPo und eBO.' },
  bea: { t: 'beA', b: 'Recht', d: 'Besonderes elektronisches Anwaltspostfach: das Postfach der Rechtsanwältinnen und Rechtsanwälte für den elektronischen Rechtsverkehr mit Gerichten und Behörden.' },
  ben: { t: 'beN', b: 'Recht', d: 'Besonderes elektronisches Notarpostfach: das Postfach der Notarinnen und Notare für den elektronischen Rechtsverkehr.' },
  best: { t: 'beSt', b: 'Recht', d: 'Besonderes elektronisches Steuerberaterpostfach: das Postfach der Steuerberaterinnen und Steuerberater für den elektronischen Rechtsverkehr, zum Beispiel mit Finanzgerichten.' },
  bebpo: { t: 'beBPo', b: 'Recht', d: 'Besonderes elektronisches Behördenpostfach: das Postfach von Behörden und Körperschaften des öffentlichen Rechts für den elektronischen Rechtsverkehr.' },
  ebo: { t: 'eBO', b: 'Recht', d: 'Elektronisches Bürger- und Organisationenpostfach: damit können Unternehmen, Verbände und Privatpersonen elektronisch mit Gerichten kommunizieren.' },
  // Quellen: BSI (NIS-2-regulierte Unternehmen), § 28 BSIG (Schwellenwerte); in Deutschland seit 6.12.2025 (NIS-2-Umsetzungsgesetz)
  nis2: { t: 'NIS2', b: 'Recht', d: 'EU-Richtlinie für mehr Cybersicherheit, in Deutschland seit Dezember 2025 in Kraft. Betroffen sind Betriebe bestimmter Branchen, darunter das Gesundheitswesen, ab 50 Beschäftigten oder mit mehr als 10 Millionen Euro Jahresumsatz und Jahresbilanzsumme. Sie müssen sich beim BSI registrieren, Risiken systematisch angehen und Sicherheitsvorfälle melden.' },
  avv: { t: 'Auftragsverarbeitungsvertrag (AVV)', b: 'Recht', d: 'Vertrag nach Art. 28 DSGVO, den ein Betrieb mit jedem Dienstleister schließt, der in seinem Auftrag personenbezogene Daten verarbeitet, zum Beispiel mit seinem IT-Dienstleister. Er regelt, wofür die Daten genutzt werden dürfen und wie sie geschützt sind.' },
  dsgvo: { t: 'DSGVO', b: 'Recht', d: 'Datenschutz-Grundverordnung: das EU-Gesetz zum Schutz personenbezogener Daten. Es gilt für jeden Betrieb, der Daten von Kundinnen, Patienten oder Mitarbeitenden verarbeitet.' },
  gobd: { t: 'GoBD', b: 'Recht', d: 'Vorgaben der Finanzverwaltung, wie Bücher, Aufzeichnungen und Belege elektronisch geführt und aufbewahrt werden, damit sie steuerlich anerkannt sind.' },
  m365: { t: 'Microsoft 365', b: 'Software', d: 'Das Paket von Microsoft aus Office-Programmen, E-Mail, Teams und Cloud-Speicher.' },
  vpn: { t: 'VPN', b: 'Technik', d: 'Eine verschlüsselte Verbindung ins Firmennetz, zum Beispiel aus dem Homeoffice oder zwischen mehreren Standorten.' },
  // Aus der alten cloudvibe.de übernommen (Leon 14.12.2026), damit /lexikon/erp-software, /hosting, /patch ein Ziel haben
  erp: { t: 'ERP-Software', b: 'Technik', d: 'Eine zentrale Unternehmenssoftware, die Buchhaltung, Einkauf, Lager, Vertrieb und weitere Abläufe in einem System mit gemeinsamen Daten verbindet.' },
  hosting: { t: 'Hosting', b: 'Technik', d: 'Der Betrieb von Websites, Anwendungen oder Servern in einem Rechenzentrum, damit sie dauerhaft erreichbar sind.' },
  patch: { t: 'Patch', b: 'Technik', d: 'Eine Aktualisierung, die Fehler behebt oder Sicherheitslücken in einem Programm schließt, ohne es neu zu installieren.' },
  '3cx': { t: '3CX', b: 'Technik', d: 'Eine Telefonanlage als Software. Telefoniert wird über das Internet statt über eine klassische Anlage.' },
  // Prüfdokument 24.11.2026: auf den Seiten keinen Anbieter nennen, sondern hierher verweisen (Partner: 3CX, easybell)
  telefonie: { t: 'Cloud-Telefonie', b: 'Technik', d: 'Telefonie über das Internet statt über eine klassische Anlage im Keller. Beispiele sind <b>3CX</b> als Telefonanlage und <b>easybell</b> als Anbieter.' },
  // Leon 11.12.2026: fehlende Begriffe aus der Inhaltsliste (Langtexte in lexikon_lang.json)
  wlan: { t: 'WLAN / Gäste-WLAN', b: 'Technik', d: 'Ein drahtloses Netzwerk, über das Geräte ohne Kabel ins Internet und ins Firmennetz kommen. Ein Gäste-WLAN ist davon getrennt, damit Besucher surfen können, ohne an deine Daten zu kommen.' },
  emailsec: { t: 'E-Mail-Security', b: 'Technik', d: 'Schutzmaßnahmen rund um dein E-Mail-Postfach, die Spam, Phishing und Schadsoftware abfangen und verhindern, dass Fremde in deinem Namen Mails verschicken.' },
  restore: { t: 'Wiederherstellung / Restore', b: 'Technik', d: 'Das Zurückholen von Daten oder ganzen Systemen aus einer Datensicherung, zum Beispiel nach einem Defekt, einem Löschversehen oder einem Angriff.' },
  ransomware: { t: 'Ransomware', b: 'Technik', d: 'Schadsoftware, die Daten verschlüsselt oder stiehlt und dann Lösegeld fordert.' },
  zfa: { t: 'Zwei-Faktor-Anmeldung', b: 'Technik', d: 'Eine Anmeldung mit zwei Nachweisen statt nur einem Passwort, zum Beispiel Passwort plus Bestätigung in einer App. Ein gestohlenes Passwort allein reicht dann nicht mehr.' },
  switch: { t: 'Switch', b: 'Technik', d: 'Ein Netzwerkgerät, das Computer, Drucker, Telefone und andere Geräte per Kabel miteinander verbindet und die Daten gezielt an den richtigen Empfänger weiterleitet.' },
  mdm: { t: 'Mobile-Device-Management (MDM)', b: 'Technik', d: 'Die zentrale Verwaltung von Smartphones, Tablets und Laptops im Betrieb: Einstellungen, Apps und Sicherheitsregeln werden einheitlich verteilt, verlorene Geräte lassen sich sperren.' },
  portierung: { t: 'Rufnummernportierung', b: 'Technik', d: 'Die Mitnahme deiner bestehenden Telefonnummern zu einem neuen Anbieter. Kunden und Patienten erreichen dich danach weiter unter der gewohnten Nummer.' },
};
/* Quellen unter dem Langtext auf der Lexikon-Seite (Editor-Feld „Quellen“, 16.12.2026). Name aus der Adresse: Gesetze mit Paragraf, sonst Herausgeber,
   unbekannte Adressen mit ihrem Domainnamen. Genutzt von bauen.mjs → lexikonHtml() und basis/inhalte.js. */
function lexQuellen(liste) {
  const HERAUS = { 'bundesgesundheitsministerium.de': 'Bundesgesundheitsministerium', 'gematik.de': 'gematik', 'kbv.de': 'KBV', 'kvbawue.de': 'KV Baden-Württemberg', 'bundesaerztekammer.de': 'Bundesärztekammer', 'bsi.bund.de': 'BSI', 'bundesnetzagentur.de': 'Bundesnetzagentur',
    'commission.europa.eu': 'Europäische Kommission', 'eur-lex.europa.eu': 'EUR-Lex', 'bstbk.de': 'Bundessteuerberaterkammer', 'bundesfinanzhof.de': 'Bundesfinanzhof', 'ao.bundesfinanzministerium.de': 'Bundesfinanzministerium', 'egvp.justiz.de': 'EGVP der Justiz', 'bea.brak.de': 'Bundesrechtsanwaltskammer', 'bnotk.de': 'Bundesnotarkammer', 'datev.de': 'DATEV', 'learn.microsoft.com': 'Microsoft' };
  const GESETZ = { sgb_5: 'SGB V', stberg: 'StBerG', fgo: 'FGO', bsig_2025: 'BSIG', tkg_2021: 'TKG', zpo: 'ZPO', brao: 'BRAO', bnoto: 'BNotO', ervv: 'ERVV', 'ki-mig': 'KI-MIG' };
  const sauber = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), zahl = {};
  const l = (liste || []).filter((u) => /^https?:\/\/\S+$/.test(u)).map((u) => {
    const [, host, pfad] = /^https?:\/\/(?:www\.)?([^/]+)\/?(.*)$/.exec(u), g = /^([\w-]+)\/(?:__(\w+)\.html)?/.exec(pfad);
    let n = host === 'gesetze-im-internet.de' && g && GESETZ[g[1]] ? (g[2] ? '§&nbsp;' + g[2] + ' ' : '') + GESETZ[g[1]].replace(' ', '&nbsp;') : HERAUS[host] || sauber(host);
    zahl[n] = (zahl[n] || 0) + 1; if (zahl[n] > 1) n += ' (' + zahl[n] + ')';
    return '<a href="' + sauber(u) + '" target="_blank" rel="noopener">' + n + '</a>';
  });
  return l.length ? '<p class="lx-q"><span>' + (l.length === 1 ? 'Quelle' : 'Quellen') + ':</span> ' + l.join(', ') + '</p>' : '';
}
