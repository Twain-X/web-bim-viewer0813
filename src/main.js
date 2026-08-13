import './style.css';
import { Viewer } from './Viewer.js';
import { IFCManager } from './IFCManager.js';
import { ModelManager } from './ModelManager.js';
import { SelectionManager } from './SelectionManager.js';
import { ModelTree } from './ModelTree.js';
import { PropertyPanel } from './PropertyPanel.js';
import { UI } from './UI.js';

const viewer = new Viewer(document.querySelector('#viewer-canvas'), document.querySelector('#viewer-host'));
const ifc = new IFCManager(viewer.scene);
const models = new ModelManager(viewer.scene, ifc);
const properties = new PropertyPanel(document.querySelector('#property-panel'));
const tree = new ModelTree(document.querySelector('#model-tree'), document.querySelector('#floor-select'), (modelID, expressID) => ifc.getProperties(modelID, expressID));
const selection = new SelectionManager(viewer, models, ifc, {
  onSelection: async (selectionInfo) => {
    tree.setSelected(selectionInfo?.expressID);
    properties.show(selectionInfo ? await ifc.getProperties(selectionInfo.modelID, selectionInfo.expressID) : null);
  }
});

const ui = new UI({ viewer, models, ifc, tree, selection, properties });
tree.onSelect = (item) => selection.select(item.modelID, item.expressID);

async function loadIfc(file) {
  ui.setBusy(true, `正在读取 ${file.name}…`);
  try {
    selection.clear();
    const model = await models.loadIfc(file);
    const structure = await ifc.getSpatialStructure(model.modelID);
    await tree.render(structure, model.modelID);
    ui.enableIfcControls(true);
    viewer.fitTo(model.activeMesh);
    ui.setStatus(`已加载 IFC：${file.name}`);
  } catch (error) {
    console.error(error);
    ui.setStatus(`IFC 加载失败：${error.message}`, true);
    alert(`无法加载 IFC。请确认文件有效且 WASM 已放在 public/wasm/。\n\n${error.message}`);
  } finally {
    ui.setBusy(false);
  }
}

ui.onIfcFile = loadIfc;
ui.onHide = () => models.hide(selection.current?.expressID).then(() => selection.clear());
ui.onIsolate = () => models.isolate(selection.current?.expressID).then(() => selection.clear());
ui.onShowAll = () => { models.showAll(); selection.clear(); };

models.loadDefaultGlb('/models/办公楼.glb')
  .then((model) => { viewer.fitTo(model); ui.setStatus('已加载默认 GLB 模型'); })
  .catch((error) => {
    console.warn('Default GLB was not loaded:', error);
    ui.setStatus('未找到默认 GLB：请放入 public/models/办公楼.glb', true);
  });
