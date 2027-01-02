<div align="center">
<img src="Doc/EspWebUI_Logo.svg" width="100" height="100" alt="EspWebUI">

# EspWebUI

**Build a web interface for your ESP32 with Arduino and PlatformIO**

[🇩🇪 Deutsche Anleitung](README_DE.md) · [Projects and demos](#projects-and-demos) · [Getting started](#getting-started) · [Integration details](#integration-details) · [Changelog](changelog.md)

</div>

-----

<div align="center">

[![Current release](https://img.shields.io/github/v/release/dewenni/EspWebUI.svg)](https://github.com/dewenni/EspWebUI/releases/latest)
![GitHub release date](https://img.shields.io/github/release-date/dewenni/EspWebUI)
![GitHub last commit](https://img.shields.io/github/last-commit/dewenni/EspWebUI)

![GitHub watchers](https://img.shields.io/github/watchers/dewenni/EspWebUI?style=social)
[![GitHub stars](https://img.shields.io/github/stars/dewenni/EspWebUI.svg?style=social&label=Star)](https://github.com/dewenni/EspWebUI)

</div>

<div align="center">

[![Support this project on GitHub Sponsors](Doc/github-sponsors.png)](https://github.com/sponsors/dewenni)

I develop and maintain this project in my spare time. If you find it useful, consider supporting my work through [GitHub Sponsors](https://github.com/sponsors/dewenni). Every contribution is greatly appreciated!

</div>

-----

EspWebUI is the Arduino library I use across my ESP32 projects. The ESP32 serves the interface directly from its firmware. Open the device address in a browser to see live readings, change settings or upload a firmware update.

The library provides the web server, WebSocket connection, responsive layouts and shared German and English texts. Your project defines the HTML pages, supplies the data and decides how to handle each command.

## Projects and demos

Explore the interfaces in your browser without an ESP32. The demos use sample data and do not send commands to a device.

| Project | What you can explore | WebUI |
| --- | --- | --- |
| [ESP32-Jarolift-Controller](https://github.com/dewenni/ESP32-Jarolift-Controller) | Roller shutters, groups and timers | [Demo](https://dewenni.github.io/ESP32-Jarolift-Controller/) |
| [ESP-Buderus-KM271](https://github.com/dewenni/ESP_Buderus_KM271) | Heating circuits, hot water and temperature trends | [Demo](https://dewenni.github.io/ESP_Buderus_KM271/) |
| [ESP-Marley-Controller](https://github.com/dewenni/ESP-Marley-Controller) | Fan speed, airflow direction and radio diagnostics | [Demo](https://dewenni.github.io/ESP-Marley-Controller/) |
| [ESP-Kessel-TeleControl](https://github.com/dewenni/ESP-Kessel-TeleControl) | KESSEL alarms, message history and modem status | [Demo](https://dewenni.github.io/ESP-Kessel-TeleControl/) |

To see how EspWebUI adapts to smaller screens, open **Settings** in the Marley or Kessel demo and narrow the browser window. When the tabs no longer fit, they turn into a drop-down list.

## Getting started

Start with the [EspWebUI template](https://github.com/dewenni/EspWebUI-Template) for the project layout. For a complete integration, see the [Kessel HTML pages](https://github.com/dewenni/ESP-Kessel-TeleControl/tree/main/web/html) and the corresponding [C++ callbacks](https://github.com/dewenni/ESP-Kessel-TeleControl/blob/main/src/webUI.cpp).

### 1. Add the dependencies

Add these entries to `lib_deps` in your ESP32 project's `platformio.ini` with `framework = arduino`. This example pins the versions so that subsequent builds use the same dependencies.

```ini
lib_deps =
  ESP32Async/ESPAsyncWebServer @ 3.12.1
  ESP32Async/AsyncTCP @ 3.6.1
  bblanchon/ArduinoJson @ 7.4.3
  https://github.com/dewenni/EspWebUI.git#v0.0.18
```

PlatformIO runs the [web build script](scripts/lib_script.py) automatically. Copying the library into the Arduino IDE alone skips this step and leaves the project headers missing.

### 2. Add a reading to a page

Open a dashboard file in your project's `web/html/` directory. Add the paragraph below inside its existing section. The build processes files in filename order and includes only the content between the two markers.

```html
<!--SECTION-START-->
<p><span data-i18n="room_temperature"></span> <span id="room_temp">–</span> °C</p>
<!--SECTION-END-->
```

Add the label to the `user_translations` object in `web/js/lang.js`.

```js
room_temperature: { de: "Raumtemperatur", en: "Room temperature" },
```

When a new reading is available, send it to the same ID from your application loop. Here `webUI` is the project's `EspWebUI` instance and `temperatureC` is a floating-point value.

```cpp
webUI.wsUpdateWebText("room_temp", temperatureC, false, 1);
```

The browser replaces the dash with the temperature rounded to one decimal place. The `false` argument targets the contents of the span. Use `true` for the value of an input field.

### 3. Connect the firmware and build

- Initialize networking and mount LittleFS for `/config.json`. Set credentials and enable login with `webUI.setCredentials(username, password)` and `webUI.setAuthentication(true)`.
- Before `webUI.begin()`, register `setCallbackReload()` to request the current readings whenever a browser connects. Register `setCallbackOta()` for firmware uploads and `setCallbackUpload()` for configuration imports and restores.
- Receive user actions with `setCallbackWebElement()` or its client-aware variant. Copy commands into a queue for the application loop. Start the server with `webUI.begin()` and call `webUI.loop()` on every pass through the loop.
- Run `pio run` from the application directory. The build assembles the pages, checks translations and embeds the gzip-compressed assets in the firmware. The WebUI needs no separate filesystem upload.

## Integration details

<details>
<summary>Project files, settings navigation and font size</summary>

| Project source | Generated files in `web/output/` |
| --- | --- |
| `web/html/*.html` | `index.html` |
| `web/css/*.css` | `user.css` |
| `web/js/*.js` | `user.js` |

Load `lib.css` before `user.css` and defer both scripts in the order `lib.js`, `user.js`. Keep the IDs used by the [shared event handlers](web/js/lib_doc.js) when adapting a page. Edit the sources because the next build regenerates the output. If several projects share a local EspWebUI checkout, build them one at a time. Each build writes its own headers to the library's `include/` directory.

[Settings navigation](Doc/settings-navigation.md) covers sidebar and tab layouts, category markup and initial selection. Mark buttons and selects that act only in the browser with `data-ui-local` to skip automatic device commands. Projects with their own update interface can omit the legacy `version_dialog`.

To increase the base font size at every breakpoint, add this rule to `web/css/custom.css`.

```css
:root {
  --pico-font-size-override: 10%;
}
```

At viewport widths of 100, 576, 768, 1024, 1280 and 1536 pixels, the default sizes are 75%, 80%, 85%, 90%, 95% and 100%. The example adds ten percentage points to each. Use `0%` for the default or a negative offset such as `-5%` for smaller text. Remove project-specific `--pico-font-size` rules that override this calculation.

</details>

<details>
<summary>Login, language and translation checks</summary>

The login page uses the escaped project `<title>` or falls back to `ESP WebUI`. It selects German or English from the browser language before fetching any configuration. After login the interface uses the configured language.

The [translation checker](scripts/checkText.py) compares HTML `data-i18n` attributes and JavaScript reads with `lib_translations` and `user_translations`. A missing literal key stops the build. Duplicate declarations and unused project keys produce warnings.

```js
function text(key) {
  return user_translations[key][lang];
}

status.textContent = text(success ? "connected" : "disconnected");
```

The checker recognizes direct reads, keys passed through named functions and assigned arrow functions, and calls inside template interpolations. It cannot reliably trace aliases or keys composed at runtime such as `text("state_" + state)`. Prefer explicit alternatives as shown above.

</details>

<details>
<summary>WebSocket events, individual clients and reverse proxies</summary>

Listen on `window` for `webui:connected`, `webui:disconnected` and `webui:message`. The last event carries messages the library did not handle in `event.detail`.

`setCallbackWebElementClient()` receives `(clientId, elementID, elementValue)` and takes precedence over `setCallbackWebElement()`. Forward common commands from this callback too. Use `wsSendClient(clientId, jsonDoc)` to reply to one browser. It returns `false` if the client is unavailable, cannot send or the message cannot be buffered. Element updates go to all connected browsers.

The browser connects to `/ws` on the page's host and port using `ws://` for HTTP and `wss://` for HTTPS. An HTTPS proxy must forward the WebSocket upgrade. TLS can terminate at the proxy, with plain HTTP and WS between the proxy and the ESP32.

</details>

<details>
<summary>Configuration backups, imports and restores</summary>

Backups contain `/config.json`, including any credentials stored there. The ESP32 saves the snapshot as `/config_backup.json`. Download it via `/config-backup-download` under the same access rules as the WebUI. Downloading leaves the active configuration unchanged. File timestamps require a valid device clock.

1. Optionally call `setConfigFileSection("jaro")` or `setConfigFileSection("km271")` to require a top-level JSON object containing the named section. The section must itself be an object. The application remains responsible for validating individual fields.
2. Forward `config_files` commands with values `status`, `backup` or `restore` to `handleConfigFileCommand(elementID, value)` in the application loop. Use `setCallbackConfigFileReady()` to reject changes while busy, for example during OTA.
3. HTTP 202 means the upload is staged. `webUI.loop()` validates the temporary file before replacing the active configuration. Check the `configFiles` WebSocket result for success or failure.
4. After a successful import or restore, the upload callback receives `UPLOAD_FINISH` on the application loop. Apply the new configuration or restart before the old in-memory values can overwrite it.

</details>

<details>
<summary>Live logger</summary>

Add `data-log-live` to the tab containing `p10_log_output` and `data-ui-local` to `p10_log_refresh_btn`. The browser requests entries only while both the tab and the document are visible. It reloads after reconnecting. Pages without `data-log-live` retain their existing behavior.

- Keep the ring buffer in the application. Increment the revision on append and clear. Call `wsNotifyLogChanged(revision, order)` from the loop. Order `1` means newest first. The notification contains no log text.
- Queue `logger_read` requests from `setCallbackWebElementClient()` for the loop. Exclude these reads from debug logging. The JSON value contains `request` and `cursor`. A null cursor requests a reload.
- Reply via `wsSendClient()` with type `loggerEntries`, the original `request`, next `cursor`, `reset`, `more`, `order`, buffer `limit` and a chronological `entries` array. If the cursor predates the buffer or a clear, set `reset: true` and start at the oldest available entry.
- Send small batches. The browser requests the next batch after each reply and retries unanswered requests after two seconds. It can preserve the scroll position only while the referenced row remains in the buffer.

</details>

## Development

[Public C++ API](src/EspWebUI.h) · [Shared styles](web/css/) · [Host tests and hardware checks](tests/README.md) · [MIT license](LICENSE)
