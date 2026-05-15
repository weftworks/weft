import { getControlPanelScript } from "./script.js";
import { getControlPanelStyles } from "./styles.js";

export function getControlPanelHtml(): string {
    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    http-equiv="Content-Security-Policy"
    content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src http://127.0.0.1:47831;"
  />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Weft</title>
  <style>
    ${getControlPanelStyles()}
  </style>
</head>
<body>
  <h2>Weft</h2>

  <div class="card">
    <div class="status-row">
      <span class="label">Project</span>
      <span id="projectStatus" class="pill bad">Unknown</span>
    </div>
    <div class="status-row">
      <span class="label">Bridge</span>
      <span id="bridgeStatus" class="pill bad">Unknown</span>
    </div>
    <div class="hint">
      <code id="workspacePath">No workspace</code>
    </div>
  </div>

  <div class="card">
    <div class="section-title">Live Snapshot</div>
    <div class="stat-row">
        <span>Items</span>
        <strong id="statItems">—</strong>
    </div>
    <div class="stat-row">
        <span>Blocks</span>
        <strong id="statBlocks">—</strong>
    </div>
    <div class="stat-row">
        <span>Recipes</span>
        <strong id="statRecipes">—</strong>
    </div>
    <div class="stat-row">
        <span>Item Tags</span>
        <strong id="statItemTags">—</strong>
    </div>
    <div class="stat-row">
        <span>Block Tags</span>
        <strong id="statBlockTags">—</strong>
    </div>
    </div>

  <button class="button" data-command="build">Build</button>
  <button class="button" data-command="dev">Dev Loop</button>
  <button class="button" data-command="snapshot">Pull Snapshot</button>
  <button class="button" data-command="deploy">Deploy</button>
  <button class="button secondary" data-command="refresh">Refresh Status</button>

  <div class="card">
  <div class="section-title">Live Registry</div>

  <div class="tabs">
    <button class="tab active" data-registry-tab="items">Items</button>
    <button class="tab" data-registry-tab="blocks">Blocks</button>
    <button class="tab" data-registry-tab="recipes">Recipes</button>
    <button class="tab" data-registry-tab="itemTags">Item Tags</button>
    <button class="tab" data-registry-tab="blockTags">Block Tags</button>
  </div>

  <input
    id="registrySearch"
    class="input"
    placeholder="Search registry..."
  />

  <div id="registryList" class="item-list">
    <div class="empty">No snapshot loaded.</div>
  </div>
</div>

  <div class="hint" id="bridgeHint">
    Start Minecraft with Weft Dev loaded and open a world to connect the bridge.
  </div>

  <script nonce="${nonce}">
    ${getControlPanelScript()}
  </script>
</body>
</html>`;
}

function getNonce(): string {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    let text = "";

    for (let i = 0; i < 32; i++) {
        text += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return text;
}