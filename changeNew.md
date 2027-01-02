# v0.0.18

## Reverse proxy support

EspWebUI now serves `/lib.js` and `/user.js` as `text/javascript`. This fixes a problem that prevented browsers from running both scripts behind reverse proxies that set `X-Content-Type-Options: nosniff`. [Issue #4](https://github.com/dewenni/EspWebUI/issues/4) · [PR #5](https://github.com/dewenni/EspWebUI/pull/5)

## After updating

If the WebUI still fails to load behind a reverse proxy after the firmware update, reload the page once without using the cache or clear your browser’s cache for this site.
