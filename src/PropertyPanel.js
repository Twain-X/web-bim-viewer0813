export class PropertyPanel {
  constructor(element) { this.element = element; }
  show(properties) {
    this.element.innerHTML = '';
    if (!properties) { this.element.innerHTML = '<div class="empty">选择 IFC 构件以查看属性</div>'; return; }
    const fields = [
      ['类型', 'type'], ['名称', 'Name'], ['类别', 'ObjectType'], ['预定义类型', 'PredefinedType'],
      ['编号', 'Tag'], ['全局 ID', 'GlobalId'], ['描述', 'Description'], ['构件 ID', 'expressID']
    ];
    for (const [labelText, key] of fields) {
      const raw = properties[key];
      const value = typeof raw === 'object' && raw !== null && 'value' in raw ? raw.value : raw;
      if (value == null || value === '' || typeof value === 'object') continue;
      const row = document.createElement('div'); row.className = 'property-row';
      const label = document.createElement('div'); label.className = 'property-key'; label.textContent = labelText;
      const text = document.createElement('div'); text.className = 'property-value'; text.textContent = String(value ?? '');
      row.append(label, text); this.element.append(row);
    }
  }
}
