# v0.0.18

## Reverse proxy support

EspWebUI now serves `/lib.js` and `/user.js` as `text/javascript`. This fixes a problem that prevented browsers from running both scripts behind reverse proxies that set `X-Content-Type-Options: nosniff`. [Issue #4](https://github.com/dewenni/EspWebUI/issues/4) · [PR #5](https://github.com/dewenni/EspWebUI/pull/5)

## After updating

If the WebUI still fails to load behind a reverse proxy after the firmware update, reload the page once without using the cache or clear your browser’s cache for this site.

---

# v0.0.17

## Highlights

- Live logger updates while the logger page is visible, without reloading the page or periodic polling.
- Fetch only missing entries in small, request-paced batches over the existing WebSocket connection.
- Preserve the reading position in the WebUI content area and follow new entries when already at the bottom.

## Improvements and checks

- Reload the log after reconnecting, returning to the browser tab or restoring a page from browser history.
- Handle buffer resets, both sort orders, retained-row limits, delayed replies and unanswered requests.
- Keep existing logger pages compatible; applications opt in with `data-log-live` and provide their own log buffer.
- Add shared frontend regression checks and document the application integration.

---

# v0.0.16

## Improvements and fixes

- Generate gzip assets with a fixed zero timestamp so unchanged WebUI sources produce stable headers.
- Write assembled HTML, CSS, JavaScript and generated C headers only when their content changes. Repeated builds preserve file timestamps and avoid unnecessary firmware recompilation.
- Add host regression checks for clean generation, unchanged repeat runs, changed HTML and login titles, and lossless deterministic gzip.

This release addresses the WebUI generator portion of [ESP_Buderus_KM271 #189](https://github.com/dewenni/ESP_Buderus_KM271/issues/189). The simulation source and output handling are fixed in the application repository.

---

# v0.0.15

## what's new

[NEW] Shared configuration backup, restore, backup download and file timestamps for application Tools pages.

## changelog

[NEW] Copy and verify backups through a temporary file before atomically replacing the destination. Preserve existing files on write, space or replacement errors.

[NEW] Stage imports under a separate filename, validate JSON and an optional project section, and commit completed imports from the application loop. Interrupted, concurrent or malformed uploads cannot replace the active configuration.

[NEW] Provide an authenticated backup download without restoring the saved configuration first.

[CHANGE] Report completed configuration operations through translated success/error fly-ins. Keep action buttons busy until the operation is confirmed.

[FIX] Vertically center fly-in messages and restart their hide timer when a newer message arrives.

[TEST] Add maintained file-transfer and frontend regression checks, including write/replacement failures, disconnected uploads and backup-download authentication.

---

# v0.0.14

## changelog

[FIX] Initialize the WebUI language from `config.json` instead of translating to German before the configured language is known. The configured language is also applied when WebSocket communication is unavailable.

[FIX] Use German as the fallback for a missing or invalid language setting; preserve language switching during operation.

Fixes the initial language switch reported in [ESP_Buderus_KM271 #183](https://github.com/dewenni/ESP_Buderus_KM271/issues/183).

---

# v0.0.13

## what's new

[NEW] Shared settings categories with horizontal tabs or a sidebar, responsive dropdown navigation and German/English labels.

[NEW] Compact, theme-aware login page with the application title and German/English browser-language selection.

## changelog

[NEW] Add client-specific JSON WebSocket replies and a callback that includes the requesting client ID.

[NEW] Expose browser events for WebSocket connections, disconnections and application-specific messages.

[CHANGE] Support local-only controls through `data-ui-local` and make the legacy GitHub version dialog optional for projects that show updates directly on their Tools page.

[FIX] Only report unused project translations; shared library vocabulary may remain unused by individual applications.

[DOC] Document settings navigation and application integration hooks.

---

# v0.0.12

## what's new

[FIX] Make WebSocket connections more resilient when browser tabs are in the background.

## changelog

[CHANGE] Treat every received WebSocket message as a sign of life and allow 30 seconds without data while the page is visible.

[FIX] Pause the inactivity watchdog for hidden pages. On return, allow fresh data on open connections and immediately reconnect closed connections.

[FIX] Prevent duplicate connection attempts and reconnect timers, and ignore callbacks from obsolete sockets.

---

# v0.0.11

## what's new

[ADD] Automatically use secure WebSockets (`wss://`) when the WebUI is opened over HTTPS.

## changelog

[CHANGE] Select `ws://` for HTTP and `wss://` for HTTPS using the page's protocol, host and port. This supports HTTPS reverse proxies and tunnels without changing direct HTTP access.

[CREDIT] Based on dewenni/ESP_Buderus_KM271#180 by @kwaaak. Implemented in the library source so generated WebUI builds retain the change.

---

# v0.0.10

## what's new

[ADD] Build-time translation validation now includes JavaScript reads as well as HTML.

## changelog

[FIX] Recognize translation keys passed through project-specific helper functions, including forwarded parameters, conditional literal arguments and template interpolations. No helper name is hardcoded.

[CHANGE] Analyze library and project JavaScript together. Unused-key warnings and missing-key errors now refer to HTML and JavaScript. Translation declarations, comments and unrelated strings do not count as uses.

[TEST] Add regression tests for translation reads, helper forwarding, missing/unused keys and duplicate declarations.

---

# v0.0.9

## what's new

[ADD] Project-specific font size adjustment with `--pico-font-size-override`.

## changelog

[CHANGE] Responsive base font sizes now range from 75% to 100%. The default offset is 0%; set it in the project's custom.css to adjust all breakpoints.

---

# v0.0.8

## what's new

## changelog

[CHANGE] Auth consolidation across a few routes #3 by @xn101de

---

# v0.0.7

## what's new

## changelog

[CHANGE] reduce debug messages

---

# v0.0.6

## what's new

## changelog

[ADD] Colorize logger messages depending on log level

---

# v0.0.5

## what's new

## changelog

[ADD] optional favicon parameter for WebUI.begin

---

# v0.0.4

## what's new

## changelog

[ADD] JavaScript - toggleElementVisibility() - add function to disable option elements in dropdown

---

# v0.0.3

## what's new

## changelog

[FIX] avoid sendData if there is no websocket connection (simulation mode)

---

# v0.0.2

## what's new

## changelog

remove toggleTimeInputs and add ´updateUIcallbackSelect()´

---

# v0.0.1

initial release

## changelog
