(() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const HIDDEN_CLASS = "sem-ia-hidden";
  const MARKER = "data-sem-ia-hidden";
  const strongTerms = /\b(chatgpt|openai|gemini|copilot|claude|perplexity|ask ai|ai assistant|assistente de ia|inteligência artificial|artificial intelligence|gerar com ia|escrever com ia|resumir com ia)\b/i;
  const broadTerms = /\b(ai|ia|inteligência artificial|artificial intelligence|assistant|assistente|rewrite|reescrever|generate|gerar)\b/i;
  const candidateSelector = [
    "button", "[role='button']", "[role='dialog']", "[aria-label]", "[title]",
    "[class*='assistant' i]", "[class*='copilot' i]", "[class*='chatbot' i]",
    "[id*='assistant' i]", "[id*='copilot' i]", "[id*='chatbot' i]"
  ].join(",");

  let settings = null;
  let observer = null;
  let noticeTimer = null;

  function hostAllowed() {
    const host = location.hostname.replace(/^www\./, "");
    return settings.allowlist.some((item) => host === item || host.endsWith(`.${item}`));
  }

  function evidence(element) {
    const label = [
      element.getAttribute("aria-label"), element.getAttribute("title"),
      element.id, element.className, element.textContent?.slice(0, 180)
    ].filter((value) => typeof value === "string").join(" ");
    if (strongTerms.test(label)) return 3;
    if (!settings.strictMode) return 0;
    const hasChatShape = element.matches("[role='dialog'], [class*='chat' i], [id*='chat' i]");
    return broadTerms.test(label) && hasChatShape ? 2 : 0;
  }

  function showNotice(count) {
    if (!count || document.getElementById("sem-ia-notice")) return;
    const notice = document.createElement("div");
    notice.id = "sem-ia-notice";
    notice.textContent = `${count} interface${count > 1 ? "s" : ""} de IA ocultada${count > 1 ? "s" : ""}.`;
    const undo = document.createElement("button");
    undo.type = "button";
    undo.textContent = "Mostrar nesta página";
    undo.addEventListener("click", () => {
      document.querySelectorAll(`[${MARKER}]`).forEach((el) => {
        el.classList.remove(HIDDEN_CLASS);
        el.removeAttribute(MARKER);
      });
      notice.remove();
      observer?.disconnect();
    });
    notice.append(undo);
    document.documentElement.append(notice);
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => notice.remove(), 7000);
  }

  function scan(root = document) {
    if (!settings?.enabled || !settings.hideInterfaces || hostAllowed()) return;
    const candidates = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches?.(candidateSelector)) candidates.push(root);
    candidates.push(...(root.querySelectorAll?.(candidateSelector) || []));
    let count = 0;
    for (const element of candidates) {
      if (element.hasAttribute(MARKER) || element.closest(`#sem-ia-notice, [${MARKER}]`)) continue;
      if (evidence(element) >= 2) {
        element.classList.add(HIDDEN_CLASS);
        element.setAttribute(MARKER, "true");
        count += 1;
      }
    }
    showNotice(count);
  }

  async function start() {
    const defaults = { enabled: true, hideInterfaces: true, strictMode: false, allowlist: [] };
    settings = { ...defaults, ...(await api.storage.local.get(defaults)) };
    settings.allowlist = settings.allowlist.map((item) => String(item).toLowerCase());
    document.querySelectorAll(`[${MARKER}]`).forEach((element) => {
      element.classList.remove(HIDDEN_CLASS);
      element.removeAttribute(MARKER);
    });
    document.getElementById("sem-ia-notice")?.remove();
    scan();
    observer?.disconnect();
    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) scan(node);
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  api.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") start().catch(console.error);
  });
  start().catch(console.error);
})();
