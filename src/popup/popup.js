const controls = ["enabled", "blockSites", "hideInterfaces"];
const status = document.getElementById("status");

async function init() {
  const settings = await SemIA.getSettings();
  controls.forEach((key) => {
    const input = document.getElementById(key);
    input.checked = settings[key];
    input.addEventListener("change", async () => {
      await SemIA.setSettings({ [key]: input.checked });
      status.textContent = "Configuração salva.";
    });
  });
}

document.getElementById("allowSite").addEventListener("click", async () => {
  const [tab] = await SemIA.api.tabs.query({ active: true, currentWindow: true });
  const domain = SemIA.normalizeDomain(tab?.url);
  if (!domain) {
    status.textContent = "Esta página não pode ser adicionada.";
    return;
  }
  const settings = await SemIA.getSettings();
  const allowlist = [...new Set([...settings.allowlist, domain])];
  await SemIA.setSettings({ allowlist });
  status.textContent = `${domain} foi permitido.`;
});

init().catch((error) => { status.textContent = error.message; });
