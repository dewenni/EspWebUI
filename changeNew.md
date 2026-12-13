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
