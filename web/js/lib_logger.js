// Opt-in: put data-log-live on the logger tab. Entries arrive oldest first.
// logger_read: {request, cursor:null|uint32}; loggerEntries: same request,
// cursor, reset, more, order (1 = newest first), limit, entries.
function initializeLiveLogger() {
  const page = document.querySelector("[data-log-live]");
  const output = document.getElementById("p10_log_output");
  if (!page || !output || isGitHubPages()) return;
  const scroller = page.closest(".home-section") || document.scrollingElement || document.documentElement;
  let cursor = null, pending = null, requestId = 0, retryTimer;
  let revision, order, dirty = false, reload = false;
  const visible = () => page.classList.contains("active") && !document.hidden;
  const connected = () => typeof ws !== "undefined" && ws?.readyState === WebSocket.OPEN;
  const cancel = () => { clearTimeout(retryTimer); pending = null; };
  const request = (full = false) => {
    if (!visible() || !connected()) return;
    if (pending) { reload ||= full; dirty = true; return; }
    if (full) cursor = null;
    dirty = false;
    pending = { request: ++requestId, cursor };
    sendData("logger_read", JSON.stringify(pending));
    // Retry only an unanswered request (e.g. a full ESP send queue), no polling.
    retryTimer = setTimeout(() => { cancel(); request(); }, 2000);
  };
  const updateVisibility = () => {
    cancel();
    reload = false;
    if (visible()) request(true);
  };
  new MutationObserver(updateVisibility).observe(page, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", updateVisibility);
  window.addEventListener("pagehide", cancel);
  window.addEventListener("pageshow", updateVisibility);
  window.addEventListener("webui:connected", updateVisibility);
  window.addEventListener("webui:disconnected", cancel);
  document.getElementById("p10_log_refresh_btn")?.addEventListener("click", () => request(true));
  window.addEventListener("webui:message", event => {
    const data = event.detail;
    if (data.type === "loggerChanged") {
      const changedOrder = order !== undefined && order !== data.order;
      revision = data.revision;
      order = data.order;
      if (visible() && (cursor !== revision || changedOrder)) request(changedOrder);
    } else if (data.type === "loggerEntries" && visible() && pending?.request === data.request) {
      cancel();
      const rows = Array.from(output.children);
      const descending = data.order === 1;
      const viewport = scroller === document.scrollingElement || scroller === document.documentElement ?
        { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
      const firstTop = rows[0]?.getBoundingClientRect().top;
      const follow = descending ? firstTop >= viewport.top - 8 :
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 48;
      const anchor = !data.reset && !follow ? rows.find(row => {
        const rect = row.getBoundingClientRect();
        return rect.bottom > viewport.top && rect.top < viewport.bottom;
      }) : null;
      const anchorTop = anchor?.getBoundingClientRect().top;
      if (data.reset) output.replaceChildren();
      for (const entry of data.entries) {
        const line = createLogLine(entry);
        if (descending) output.prepend(line);
        else output.appendChild(line);
      }
      while (output.children.length > data.limit) {
        (descending ? output.lastElementChild : output.firstElementChild).remove();
      }
      if (anchor?.isConnected) scroller.scrollTop += anchor.getBoundingClientRect().top - anchorTop;
      else if (!data.reset && follow && !descending) output.lastElementChild?.scrollIntoView({ block: "nearest" });
      cursor = data.cursor;
      order = data.order;
      const full = reload;
      reload = false;
      if (data.more || dirty || full) request(full);
    }
  });
  updateVisibility();
}

document.addEventListener("DOMContentLoaded", initializeLiveLogger);
