export function getControlPanelScript(): string {
    return `
  const vscode = acquireVsCodeApi();
  
  let currentRegistryTab = "items";
  
  let registryData = {
    items: [],
    blocks: [],
    recipes: [],
    itemTags: [],
    blockTags: []
  };
  
  document.querySelectorAll("button[data-command]").forEach((button) => {
    button.addEventListener("click", () => {
      vscode.postMessage({
        command: button.dataset.command
      });
    });
  });
  
  document.querySelectorAll("button[data-registry-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      currentRegistryTab = button.dataset.registryTab;
  
      document.querySelectorAll("button[data-registry-tab]").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.registryTab === currentRegistryTab);
      });
  
      renderRegistryList();
    });
  });
  
  const searchInput = document.getElementById("registrySearch");
  
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      renderRegistryList();
    });
  }
  
  window.addEventListener("message", (event) => {
    const message = event.data;
  
    if (message.command === "state") {
      renderState(message.state);
      return;
    }
  
    if (message.command === "snapshot") {
      const snapshot = message.snapshot;
  
      registryData = {
        items: Object.keys(snapshot?.items ?? {}).sort(),
        blocks: Object.keys(snapshot?.blocks ?? {}).sort(),
        recipes: Object.keys(snapshot?.recipes ?? {}).sort(),
        itemTags: Object.keys(snapshot?.tags?.items ?? {}).sort(),
        blockTags: Object.keys(snapshot?.tags?.blocks ?? {}).sort()
      };
  
      renderRegistryList();
      return;
    }
  });
  
  function renderState(state) {
    const projectStatus = document.getElementById("projectStatus");
    const bridgeStatus = document.getElementById("bridgeStatus");
    const workspacePath = document.getElementById("workspacePath");
    const bridgeHint = document.getElementById("bridgeHint");
  
    workspacePath.textContent = state.workspacePath ?? "No workspace";
  
    projectStatus.textContent = state.hasConfig ? "Ready" : "Missing config";
    projectStatus.className = "pill " + (state.hasConfig ? "ok" : "bad");
  
    bridgeStatus.textContent = state.bridgeOnline ? "Connected" : "Offline";
    bridgeStatus.className = "pill " + (state.bridgeOnline ? "ok" : "bad");
  
    bridgeHint.textContent = state.bridgeStatus;
  
    const stats = state.snapshotStats;
  
    const statItems = document.getElementById("statItems");
    const statBlocks = document.getElementById("statBlocks");
    const statRecipes = document.getElementById("statRecipes");
    const statItemTags = document.getElementById("statItemTags");
    const statBlockTags = document.getElementById("statBlockTags");
  
    if (statItems) statItems.textContent = stats?.items ?? "—";
    if (statBlocks) statBlocks.textContent = stats?.blocks ?? "—";
    if (statRecipes) statRecipes.textContent = stats?.recipes ?? "—";
    if (statItemTags) statItemTags.textContent = stats?.itemTags ?? "—";
    if (statBlockTags) statBlockTags.textContent = stats?.blockTags ?? "—";
  }
  
  function renderRegistryList() {
    const list = document.getElementById("registryList");
    const search = document.getElementById("registrySearch")?.value?.toLowerCase() ?? "";
  
    if (!list) {
      return;
    }
  
    const currentValues = registryData[currentRegistryTab] ?? [];
  
    const filtered = currentValues
      .filter((id) => id.toLowerCase().includes(search))
      .slice(0, 250);
  
    if (filtered.length === 0) {
      list.innerHTML = '<div class="empty">No entries found.</div>';
      return;
    }
  
    list.innerHTML = "";
  
    for (const id of filtered) {
      const row = document.createElement("div");
      row.className = "item-row";
      row.textContent = id;
      row.title = "Click to copy";
      row.addEventListener("click", () => {
        vscode.postMessage({
          command: "copy",
          value: id
        });
      });
  
      list.appendChild(row);
    }
  }
  `;
}