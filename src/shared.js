const SemIA = (() => {
  const api = globalThis.browser ?? globalThis.chrome;
  const defaults = Object.freeze({
    enabled: true,
    blockSites: true,
    hideInterfaces: true,
    strictMode: false,
    allowlist: [],
    customDomains: []
  });

  function normalizeDomain(value) {
    let input = String(value || "").trim().toLowerCase();
    if (!input) return "";
    try {
      const url = new URL(input.includes("://") ? input : `https://${input}`);
      input = url.hostname;
    } catch (_) {
      return "";
    }
    return input.replace(/^www\./, "").replace(/\.$/, "");
  }

  async function getSettings() {
    return { ...defaults, ...(await api.storage.local.get(defaults)) };
  }

  async function setSettings(changes) {
    await api.storage.local.set(changes);
  }

  return { api, defaults, normalizeDomain, getSettings, setSettings };
})();
