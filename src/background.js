if (typeof importScripts === "function") importScripts("shared.js");

const { api, defaults, normalizeDomain } = SemIA;
const CUSTOM_RULE_START = 10000;
const ALLOW_RULE_START = 20000;
const ALLOW_INITIATOR_RULE_START = 30000;

async function syncRules() {
  const settings = { ...defaults, ...(await api.storage.local.get(defaults)) };
  const active = settings.enabled && settings.blockSites;

  await api.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: active ? ["ai_sites"] : [],
    disableRulesetIds: active ? [] : ["ai_sites"]
  });

  const current = await api.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = current.map((rule) => rule.id);
  const addRules = [];

  if (active) {
    [...new Set(settings.customDomains.map(normalizeDomain).filter(Boolean))]
      .forEach((domain, index) => addRules.push({
        id: CUSTOM_RULE_START + index,
        priority: 10,
        action: { type: "block" },
        condition: {
          urlFilter: `||${domain}^`,
          resourceTypes: ["main_frame", "sub_frame", "xmlhttprequest", "websocket"]
        }
      }));

    [...new Set(settings.allowlist.map(normalizeDomain).filter(Boolean))]
      .forEach((domain, index) => {
        addRules.push({
          id: ALLOW_RULE_START + index,
          priority: 100,
          action: { type: "allow" },
          condition: {
            urlFilter: `||${domain}^`,
            resourceTypes: ["main_frame", "sub_frame", "xmlhttprequest", "websocket"]
          }
        });
        addRules.push({
          id: ALLOW_INITIATOR_RULE_START + index,
          priority: 100,
          action: { type: "allow" },
          condition: {
            initiatorDomains: [domain],
            resourceTypes: ["sub_frame", "xmlhttprequest", "websocket"]
          }
        });
      });
  }

  await api.declarativeNetRequest.updateDynamicRules({ removeRuleIds, addRules });
}

api.runtime.onInstalled.addListener(async () => {
  const saved = await api.storage.local.get(defaults);
  await api.storage.local.set({ ...defaults, ...saved });
  await syncRules();
});

api.runtime.onStartup.addListener(syncRules);
api.storage.onChanged.addListener((_changes, area) => {
  if (area === "local") syncRules().catch(console.error);
});
api.runtime.onMessage.addListener((message) => {
  if (message?.type === "SYNC_RULES") return syncRules();
});
