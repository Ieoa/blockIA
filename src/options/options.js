const status = document.getElementById("status");

async function removeItem(key, value) {
  const settings = await SemIA.getSettings();
  await SemIA.setSettings({ [key]: settings[key].filter((item) => item !== value) });
  await render();
}

function renderList(key, values) {
  const list = document.getElementById(key);
  list.replaceChildren();
  values.forEach((value) => {
    const item = document.createElement("li");
    item.append(document.createTextNode(value));
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Remover";
    button.addEventListener("click", () => removeItem(key, value));
    item.append(button);
    list.append(item);
  });
}

async function render() {
  const settings = await SemIA.getSettings();
  document.getElementById("strictMode").checked = settings.strictMode;
  renderList("allowlist", settings.allowlist);
  renderList("customDomains", settings.customDomains);
}

function bindForm(formId, inputId, key) {
  document.getElementById(formId).addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById(inputId);
    const domain = SemIA.normalizeDomain(input.value);
    if (!domain) {
      status.textContent = "Digite um domínio válido.";
      return;
    }
    const settings = await SemIA.getSettings();
    await SemIA.setSettings({ [key]: [...new Set([...settings[key], domain])] });
    input.value = "";
    status.textContent = "Lista atualizada.";
    await render();
  });
}

document.getElementById("strictMode").addEventListener("change", (event) => {
  SemIA.setSettings({ strictMode: event.target.checked });
});
bindForm("allowForm", "allowInput", "allowlist");
bindForm("blockForm", "blockInput", "customDomains");
render().catch((error) => { status.textContent = error.message; });
