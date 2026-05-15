export function getControlPanelStyles(): string {
    return `
  body {
    font-family: var(--vscode-font-family);
    color: var(--vscode-foreground);
    background: var(--vscode-sideBar-background);
    padding: 14px;
  }
  
  h2 {
    margin: 0 0 12px;
    font-size: 18px;
    font-weight: 700;
  }
  
  .card {
    border: 1px solid var(--vscode-panel-border);
    border-radius: 8px;
    padding: 10px;
    margin-bottom: 12px;
    background: var(--vscode-editor-background);
  }
  
  .status-row {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;
    margin-bottom: 6px;
  }
  
  .label {
    color: var(--vscode-descriptionForeground);
  }
  
  .pill {
    padding: 2px 6px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
  }
  
  .ok {
    background: rgba(80, 180, 120, 0.2);
    color: #6bd88f;
  }
  
  .bad {
    background: rgba(220, 80, 80, 0.2);
    color: #ff8a8a;
  }
  
  .button {
    width: 100%;
    margin-bottom: 8px;
    padding: 8px 10px;
    border: 1px solid var(--vscode-button-border, transparent);
    background: var(--vscode-button-background);
    color: var(--vscode-button-foreground);
    cursor: pointer;
    border-radius: 5px;
    text-align: left;
  }
  
  .button:hover {
    background: var(--vscode-button-hoverBackground);
  }
  
  .secondary {
    background: var(--vscode-button-secondaryBackground);
    color: var(--vscode-button-secondaryForeground);
  }
  
  .secondary:hover {
    background: var(--vscode-button-secondaryHoverBackground);
  }
  
  .hint {
    margin-top: 12px;
    color: var(--vscode-descriptionForeground);
    font-size: 12px;
    line-height: 1.4;
  }
  
  code {
    font-family: var(--vscode-editor-font-family);
    font-size: 11px;
  }

    .section-title {
    font-size: 12px;
    font-weight: 700;
    margin-bottom: 8px;
    color: var(--vscode-descriptionForeground);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    }

    .stat-row {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    margin-bottom: 6px;
    }

    .stat-row strong {
    font-weight: 700;
    }

    .input {
  width: 100%;
  box-sizing: border-box;
  margin-bottom: 8px;
  padding: 7px 8px;
  border-radius: 5px;
  border: 1px solid var(--vscode-input-border);
  background: var(--vscode-input-background);
  color: var(--vscode-input-foreground);
}

.item-list {
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid var(--vscode-panel-border);
  border-radius: 6px;
}

.item-row {
  padding: 6px 8px;
  font-family: var(--vscode-editor-font-family);
  font-size: 11px;
  cursor: pointer;
  border-bottom: 1px solid var(--vscode-panel-border);
}

.item-row:hover {
  background: var(--vscode-list-hoverBackground);
}

.item-row:last-child {
  border-bottom: none;
}

.empty {
  padding: 8px;
  color: var(--vscode-descriptionForeground);
  font-size: 12px;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
}

.tab {
  padding: 4px 7px;
  border-radius: 999px;
  border: 1px solid var(--vscode-button-border, transparent);
  background: var(--vscode-button-secondaryBackground);
  color: var(--vscode-button-secondaryForeground);
  cursor: pointer;
  font-size: 11px;
}

.tab:hover {
  background: var(--vscode-button-secondaryHoverBackground);
}

.tab.active {
  background: var(--vscode-button-background);
  color: var(--vscode-button-foreground);
}
  `;
}