export class UI {
  constructor({ viewer, models, tree, selection, properties }) {
    this.viewer = viewer; this.models = models; this.tree = tree; this.selection = selection; this.properties = properties;
    this.statusElement = document.querySelector('#model-status');
    this.fileInput = document.querySelector('#ifc-file-input');
    this.host = document.querySelector('#viewer-host');
    this.hideButton = document.querySelector('#hide-button'); this.isolateButton = document.querySelector('#isolate-button'); this.showAllButton = document.querySelector('#show-all-button');
    this.layout = document.querySelector('.layout');
    document.querySelectorAll('.sidebar-toggle').forEach((button) => button.addEventListener('click', () => this.toggleSidebar(button.dataset.sidebar)));
    this.fileInput.addEventListener('change', (event) => event.target.files[0] && this.onIfcFile(event.target.files[0]));
    document.querySelector('#fit-button').addEventListener('click', () => viewer.fitTo(models.activeMesh));
    document.querySelector('#reset-button').addEventListener('click', () => viewer.reset());
    this.hideButton.addEventListener('click', () => this.onHide?.()); this.isolateButton.addEventListener('click', () => this.onIsolate?.()); this.showAllButton.addEventListener('click', () => this.onShowAll?.());
    document.querySelector('#fullscreen-button').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : this.host.requestFullscreen());
    const search = document.querySelector('#search-input'); const results = document.querySelector('#search-results');
    search.addEventListener('input', () => {
      results.innerHTML = '';
      for (const item of tree.search(search.value)) { const button = document.createElement('button'); button.className = 'tree-item'; button.textContent = `${item.displayName} (#${item.expressID})`; button.onclick = () => selection.select(item.modelID, item.expressID); results.append(button); }
    });
    ['dragenter', 'dragover'].forEach((type) => this.host.addEventListener(type, (event) => { event.preventDefault(); this.host.classList.add('dragging'); }));
    ['dragleave', 'drop'].forEach((type) => this.host.addEventListener(type, (event) => { event.preventDefault(); this.host.classList.remove('dragging'); }));
    this.host.addEventListener('drop', (event) => { const file = [...event.dataTransfer.files].find((f) => f.name.toLowerCase().endsWith('.ifc')); if (file) this.onIfcFile(file); });
  }
  setStatus(text, error = false) { this.statusElement.textContent = text; this.statusElement.classList.toggle('error', error); }
  setBusy(busy, text) { if (text) this.setStatus(text); this.fileInput.disabled = busy; }
  enableIfcControls(enabled) { [this.hideButton, this.isolateButton, this.showAllButton].forEach((button) => { button.disabled = !enabled; }); }
  toggleSidebar(side) {
    const panel = document.querySelector(`.${side}-panel`);
    const collapsed = panel.classList.toggle('collapsed');
    this.layout.classList.toggle(`${side}-collapsed`, collapsed);
    const toggle = panel.querySelector('.sidebar-toggle');
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.title = collapsed ? `显示${side === 'left' ? '左侧栏' : '属性'}` : `隐藏${side === 'left' ? '左侧栏' : '属性'}`;
    toggle.textContent = collapsed ? (side === 'left' ? '▶' : '属性 ◀') : (side === 'left' ? '◀' : '属性 ▶');
  }
}
