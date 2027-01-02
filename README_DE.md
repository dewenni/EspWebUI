<div align="center">
<img src="Doc/EspWebUI_Logo.svg" width="100" height="100" alt="EspWebUI">

# EspWebUI

**Mit Arduino und PlatformIO eine Weboberfläche für deinen ESP32 entwickeln**

[🇬🇧 English version](README.md) · [Projekte und Demos](#projekte-und-demos) · [Einstieg](#einstieg) · [Integration](#integration) · [Changelog](changelog.md)

</div>

-----

<div align="center">

[![Aktuelles Release](https://img.shields.io/github/v/release/dewenni/EspWebUI.svg)](https://github.com/dewenni/EspWebUI/releases/latest)
![Datum des letzten Releases](https://img.shields.io/github/release-date/dewenni/EspWebUI)
![Letzter Commit](https://img.shields.io/github/last-commit/dewenni/EspWebUI)

![GitHub Watchers](https://img.shields.io/github/watchers/dewenni/EspWebUI?style=social)
[![GitHub Stars](https://img.shields.io/github/stars/dewenni/EspWebUI.svg?style=social&label=Star)](https://github.com/dewenni/EspWebUI)

</div>

<div align="center">

[![Dieses Projekt auf GitHub Sponsors unterstützen](Doc/github-sponsors.png)](https://github.com/sponsors/dewenni)

Ich entwickle und pflege dieses Projekt in meiner Freizeit. Wenn es dir gefällt, freue ich mich über deine Unterstützung auf [GitHub Sponsors](https://github.com/sponsors/dewenni). Jeder Beitrag hilft!

</div>

-----

EspWebUI ist die gemeinsame Arduino-Bibliothek für die Weboberflächen meiner ESP32-Projekte. Der ESP32 liefert die Oberfläche direkt aus seiner Firmware aus. Über die Geräteadresse im Browser kannst du aktuelle Messwerte ablesen, Einstellungen ändern oder ein Firmware-Update einspielen.

Die Bibliothek stellt den Webserver, die WebSocket-Verbindung, Layouts für Desktop und Smartphone sowie gemeinsame deutsche und englische Texte bereit. Dein Projekt legt die HTML-Seiten fest, liefert die Daten und entscheidet, wie das Gerät auf Befehle reagiert.

## Projekte und Demos

Die Demos kannst du ohne ESP32 direkt im Browser ausprobieren. Sie zeigen Beispieldaten und senden keine Befehle an ein Gerät.

| Projekt | Was du dir ansehen kannst | WebUI |
| --- | --- | --- |
| [ESP32-Jarolift-Controller](https://github.com/dewenni/ESP32-Jarolift-Controller) | Rollläden, Gruppen und Zeitschaltuhren | [Demo](https://dewenni.github.io/ESP32-Jarolift-Controller/) |
| [ESP-Buderus-KM271](https://github.com/dewenni/ESP_Buderus_KM271) | Heizkreise, Warmwasser und Temperaturverläufe | [Demo](https://dewenni.github.io/ESP_Buderus_KM271/) |
| [ESP-Marley-Controller](https://github.com/dewenni/ESP-Marley-Controller) | Lüfterstufen, Luftstromrichtung und Funkdiagnose | [Demo](https://dewenni.github.io/ESP-Marley-Controller/) |
| [ESP-Kessel-TeleControl](https://github.com/dewenni/ESP-Kessel-TeleControl) | KESSEL-Alarme, Meldungsverlauf und Modemstatus | [Demo](https://dewenni.github.io/ESP-Kessel-TeleControl/) |

Öffne in der Marley- oder Kessel-Demo die **Einstellungen** und ziehe das Browserfenster schmaler. Sobald die Reiter nicht mehr nebeneinander passen, zeigt EspWebUI die Kategorien als Auswahlliste an.

## Einstieg

Das [EspWebUI-Template](https://github.com/dewenni/EspWebUI-Template) zeigt die Verzeichnisstruktur. Ein vollständiges Beispiel findest du bei Kessel in den [HTML-Seiten](https://github.com/dewenni/ESP-Kessel-TeleControl/tree/main/web/html) und den zugehörigen [C++-Callbacks](https://github.com/dewenni/ESP-Kessel-TeleControl/blob/main/src/webUI.cpp).

### 1. Abhängigkeiten einbinden

Ergänze in der `platformio.ini` deines ESP32-Projekts mit `framework = arduino` die folgenden Einträge unter `lib_deps`. Die festen Versionsangaben sorgen dafür, dass spätere Builds dieselben Bibliotheksversionen verwenden.

```ini
lib_deps =
  ESP32Async/ESPAsyncWebServer @ 3.12.1
  ESP32Async/AsyncTCP @ 3.6.1
  bblanchon/ArduinoJson @ 7.4.3
  https://github.com/dewenni/EspWebUI.git#v0.0.18
```

PlatformIO startet das [Build-Skript für die WebUI](scripts/lib_script.py) automatisch. Beim bloßen Kopieren der Bibliothek in die Arduino IDE entfällt dieser Schritt und die projektspezifischen Header fehlen.

### 2. Einen Messwert anzeigen

Öffne eine Dashboard-Datei unter `web/html/` in deinem Projekt. Füge das `<p>`-Element innerhalb des vorhandenen Abschnitts ein. Das Build-Skript verarbeitet die Dateien in alphabetischer Reihenfolge und übernimmt nur den Inhalt zwischen den beiden Markierungen.

```html
<!--SECTION-START-->
<p><span data-i18n="room_temperature"></span> <span id="room_temp">–</span> °C</p>
<!--SECTION-END-->
```

Ergänze in `web/js/lang.js` im Objekt `user_translations` den Eintrag für die Beschriftung.

```js
room_temperature: { de: "Raumtemperatur", en: "Room temperature" },
```

Sobald ein neuer Messwert vorliegt, sendest du ihn aus der Hauptschleife an dieselbe ID. Im Beispiel ist `webUI` die `EspWebUI`-Instanz deines Projekts und `temperatureC` eine Gleitkommazahl.

```cpp
webUI.wsUpdateWebText("room_temp", temperatureC, false, 1);
```

Der Browser ersetzt den Strich durch die Temperatur mit einer Nachkommastelle. Mit `false` aktualisierst du den Inhalt des `span`-Elements. Mit `true` setzt du den Wert eines Eingabefelds.

### 3. Firmware anbinden und bauen

- Initialisiere das Netzwerk und binde LittleFS für `/config.json` ein. Mit `webUI.setCredentials(username, password)` und `webUI.setAuthentication(true)` legst du die Zugangsdaten fest und aktivierst die Anmeldung.
- Registriere vor `webUI.begin()` den Callback `setCallbackReload()`, damit deine Anwendung bei jeder neuen Browserverbindung die aktuellen Werte bereitstellt. Registriere `setCallbackOta()` für Firmware-Uploads und `setCallbackUpload()` für den Import und die Wiederherstellung der Konfiguration.
- Empfange Bedienaktionen über `setCallbackWebElement()` oder die Variante mit Client-ID. Kopiere die Befehle zur Verarbeitung in der Hauptschleife in eine Warteschlange. Starte den Server mit `webUI.begin()` und rufe bei jedem Durchlauf der Hauptschleife `webUI.loop()` auf.
- Führe `pio run` im Anwendungsverzeichnis aus. Der Build setzt die Seiten zusammen, prüft die Übersetzungen und bindet die gzip-komprimierten Dateien in die Firmware ein. Ein separater Dateisystem-Upload für die WebUI entfällt.

## Integration

<details>
<summary>Projektdateien, Navigation und Schriftgröße</summary>

| Quelldateien im Projekt | Erzeugte Dateien unter `web/output/` |
| --- | --- |
| `web/html/*.html` | `index.html` |
| `web/css/*.css` | `user.css` |
| `web/js/*.js` | `user.js` |

Lade `lib.css` vor `user.css` und binde beide Skripte mit `defer` in der Reihenfolge `lib.js`, `user.js` ein. Behalte beim Anpassen der Seiten die IDs bei, auf die die [gemeinsamen Event-Handler](web/js/lib_doc.js) zugreifen. Bearbeite die Quellen, da der nächste Build die Ausgabedateien neu erzeugt. Wenn mehrere Projekte dieselbe lokale EspWebUI-Kopie nutzen, baue sie nacheinander. Jeder Build schreibt seine eigenen Header in das Verzeichnis `include/` der Bibliothek.

Die [Anleitung zur Einstellungsnavigation](Doc/settings-navigation.md) zeigt Seitenleiste, Reiter, Kategorien und Vorauswahl. Kennzeichne rein lokale Schaltflächen und Auswahllisten mit `data-ui-local`, damit sie keine automatischen Gerätebefehle senden. Projekte mit eigener Update-Oberfläche können den bisherigen `version_dialog` weglassen.

Mit der folgenden Regel in `web/css/custom.css` vergrößerst du die Basisschrift für alle Bildschirmbreiten.

```css
:root {
  --pico-font-size-override: 10%;
}
```

Ab 100, 576, 768, 1024, 1280 und 1536 Pixeln Breite gelten standardmäßig 75%, 80%, 85%, 90%, 95% und 100%. Das Beispiel addiert jeweils zehn Prozentpunkte. Mit `0%` nutzt du die Vorgabe, mit `-5%` verkleinerst du die Schrift. Entferne projektspezifische Regeln für `--pico-font-size`, die diese Berechnung überschreiben.

</details>

<details>
<summary>Anmeldung, Sprache und Textprüfung</summary>

Die Anmeldeseite zeigt den Inhalt von `<title>` als Text an. Fehlt der Titel, erscheint `ESP WebUI`. Die Seite wählt anhand der Browsersprache Deutsch oder Englisch, bevor sie Konfigurationsdaten abruft. Nach der Anmeldung gilt die im Gerät eingestellte Sprache.

Die [Textprüfung](scripts/checkText.py) gleicht HTML-Attribute wie `data-i18n` und JavaScript-Zugriffe mit `lib_translations` und `user_translations` ab. Fehlt ein direkt angegebener Schlüssel, bricht der Build ab. Doppelte Deklarationen und ungenutzte Projektschlüssel führen zu Warnungen.

```js
function text(key) {
  return user_translations[key][lang];
}

status.textContent = text(success ? "connected" : "disconnected");
```

Die Prüfung erkennt direkte Zugriffe, weitergereichte Schlüssel in benannten Funktionen und zugewiesenen Pfeilfunktionen sowie Aufrufe in Template-Strings. Aliase und dynamisch zusammengesetzte Schlüssel wie `text("state_" + state)` lassen sich nur eingeschränkt erkennen. Gib die möglichen Schlüssel wie im Beispiel explizit an.

</details>

<details>
<summary>WebSocket-Ereignisse, einzelne Clients und Reverse-Proxy</summary>

Über `window` kannst du auf `webui:connected`, `webui:disconnected` und `webui:message` reagieren. Das letzte Ereignis liefert Nachrichten, die die Bibliothek selbst nicht verarbeitet hat, in `event.detail`.

Der mit `setCallbackWebElementClient()` registrierte Callback erhält `(clientId, elementID, elementValue)` und hat Vorrang vor `setCallbackWebElement()`. Leite dort auch gemeinsame Befehle weiter. Mit `wsSendClient(clientId, jsonDoc)` antwortest du gezielt einem Browser. Die Funktion liefert `false`, wenn der Client fehlt, nicht senden kann oder die Nachricht nicht gepuffert werden kann. Elementaktualisierungen erreichen alle verbundenen Browser.

Der Browser verbindet sich über `/ws` mit Host und Port der Seite. Für HTTP verwendet er `ws://`, für HTTPS `wss://`. Ein HTTPS-Proxy muss das WebSocket-Upgrade weiterleiten. Wenn TLS am Proxy endet, kann die Verbindung zwischen Proxy und ESP32 über unverschlüsseltes HTTP und WS laufen.

</details>

<details>
<summary>Konfiguration sichern, importieren und wiederherstellen</summary>

Eine Sicherung enthält `/config.json` einschließlich der darin gespeicherten Zugangsdaten. Der ESP32 legt sie als `/config_backup.json` ab. Für den Download über `/config-backup-download` gelten die Zugriffsregeln der WebUI. Die aktive Konfiguration bleibt beim Download unverändert. Zeitstempel setzen eine gültige Gerätezeit voraus.

1. Mit `setConfigFileSection("jaro")` oder `setConfigFileSection("km271")` kannst du festlegen, dass der Projektabschnitt als Objekt auf der obersten Ebene der JSON-Datei vorhanden sein muss. Einzelne Felder prüft die Anwendung.
2. Leite `config_files`-Befehle mit den Werten `status`, `backup` oder `restore` in der Hauptschleife an `handleConfigFileCommand(elementID, value)` weiter. Mit `setCallbackConfigFileReady()` kannst du Änderungen beispielsweise während eines OTA-Updates ablehnen.
3. HTTP 202 bestätigt den Eingang der temporären Datei. `webUI.loop()` prüft sie vor dem Ersetzen der aktiven Konfiguration. Das Ergebnis meldet die WebSocket-Nachricht `configFiles`.
4. Nach erfolgreichem Import oder Wiederherstellen erhält der Upload-Callback in der Hauptschleife `UPLOAD_FINISH`. Übernimm die neue Konfiguration oder starte das Gerät neu, bevor die alten Werte aus dem Arbeitsspeicher die Datei überschreiben können.

</details>

<details>
<summary>Live-Logger</summary>

Ergänze am Reiter mit `p10_log_output` das Attribut `data-log-live` und an der Schaltfläche `p10_log_refresh_btn` das Attribut `data-ui-local`. Der Browser fordert Einträge nur an, wenn Reiter und Browserseite sichtbar sind. Nach einem Verbindungsaufbau lädt er das Log neu. Seiten ohne `data-log-live` behalten ihr bisheriges Verhalten.

- Verwalte den Ringpuffer in der Anwendung. Erhöhe die Revision bei jedem neuen Eintrag und beim Leeren. Rufe `wsNotifyLogChanged(revision, order)` aus der Hauptschleife auf. Bei `order = 1` stehen die neuesten Einträge oben. Die Benachrichtigung enthält keine Logtexte.
- Stelle `logger_read`-Anfragen aus `setCallbackWebElementClient()` in die Warteschlange für die Hauptschleife. Nimm diese Leseanfragen vom Debug-Logging aus. Der JSON-Wert enthält `request` und `cursor`. Ein Cursor mit dem Wert `null` fordert das gesamte Log neu an.
- Antworte über `wsSendClient()` mit dem Typ `loggerEntries`, dem ursprünglichen `request`, dem nächsten `cursor`, `reset`, `more`, `order`, der Puffergröße `limit` und dem chronologisch sortierten Array `entries`. Ist der Cursor älter als der älteste Eintrag oder wurde der Puffer seither geleert, setze `reset: true` und beginne beim ältesten verfügbaren Eintrag.
- Sende kleine Pakete. Der Browser fordert nach jeder Antwort das nächste Paket an und wiederholt unbeantwortete Anfragen nach zwei Sekunden. Er kann die Scrollposition nur halten, solange die betreffende Zeile im Puffer steht.

</details>

## Entwicklung

[Öffentliche C++-Schnittstelle](src/EspWebUI.h) · [Gemeinsame CSS-Dateien](web/css/) · [Softwaretests und Geräteprüfungen](tests/README.md) · [MIT-Lizenz](LICENSE)
