const FLOOR_TYPE = 'IFCBUILDINGSTOREY';

export class ModelTree {
  constructor(element, floorSelect, getProperties) {
    this.element = element; this.floorSelect = floorSelect; this.getProperties = getProperties; this.items = []; this.onSelect = () => {};
    floorSelect.addEventListener('change', () => this.filterFloor(floorSelect.value));
  }

  async render(structure, modelID) {
    this.modelID = modelID;
    this.items = [];
    this.element.innerHTML = '';
    this.addNode(structure, this.element, 0);
    this.populateFloors();
    await this.resolveLabels();
  }

  addNode(node, parent, depth) {
    const data = { ...node, modelID: this.modelID, depth, displayName: this.fallbackName(node) };
    this.items.push(data);
    const row = document.createElement('button');
    row.className = 'tree-item'; row.dataset.id = node.expressID; row.dataset.depth = depth;
    row.style.paddingInlineStart = `${10 + depth * 14}px`;
    row.textContent = data.displayName;
    row.title = `${node.type || 'IFC'} #${node.expressID}`;
    row.addEventListener('click', () => this.onSelect(data));
    parent.append(row);
    for (const child of node.children ?? []) this.addNode(child, parent, depth + 1);
  }

  fallbackName(node) { return node.Name?.value || node.ObjectType?.value || node.type?.replace(/^IFC/, '') || `构件 #${node.expressID}`; }

  async resolveLabels() {
    // Spatial structures omit most readable names. Fetch the lightweight item data so
    // the tree shows actual Revit/IFC component names instead of raw IFC type codes.
    const groups = Array.from({ length: Math.ceil(this.items.length / 12) }, (_, i) => this.items.slice(i * 12, i * 12 + 12));
    for (const group of groups) {
      await Promise.all(group.map(async (item) => {
        try {
          const props = await this.getProperties(item.modelID, item.expressID);
          const name = props?.Name?.value || props?.LongName?.value || props?.ObjectType?.value;
          if (name) item.displayName = name;
          const row = this.element.querySelector(`[data-id="${item.expressID}"]`);
          if (row) { row.textContent = item.displayName; row.title = `${item.type} · #${item.expressID}`; }
        } catch { /* Keep the IFC type fallback for malformed or unnamed items. */ }
      }));
    }
  }

  populateFloors() {
    this.floorSelect.innerHTML = '<option value="">全部楼层</option>';
    const floors = this.items.filter((item) => item.type === FLOOR_TYPE);
    for (const floor of floors) {
      const option = new Option(floor.displayName || `楼层 #${floor.expressID}`, floor.expressID);
      this.floorSelect.add(option);
    }
    this.floorSelect.disabled = floors.length === 0;
  }

  filterFloor(expressID) {
    const permitted = new Set();
    if (expressID) {
      const root = this.items.find((item) => String(item.expressID) === String(expressID));
      if (root) {
        permitted.add(root.expressID);
        for (const item of this.items) if (item.depth > root.depth) permitted.add(item.expressID);
      }
    }
    this.element.querySelectorAll('.tree-item').forEach((row) => {
      row.hidden = Boolean(expressID) && !permitted.has(Number(row.dataset.id));
    });
  }

  setSelected(expressID) {
    this.element.querySelectorAll('.tree-item').forEach((row) => row.classList.toggle('selected', String(row.dataset.id) === String(expressID)));
  }

  search(query) {
    const normalized = query.trim().toLowerCase();
    return !normalized ? [] : this.items.filter((item) => `${item.displayName} ${item.type ?? ''} ${item.expressID}`.toLowerCase().includes(normalized)).slice(0, 50);
  }
}
