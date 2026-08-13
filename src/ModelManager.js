import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class ModelManager {
  constructor(scene, ifc) { this.scene = scene; this.ifc = ifc; this.glb = null; this.ifcModel = null; this.visibleIds = new Set(); }
  get activeMesh() { return this.ifcModel?.activeMesh ?? this.glb; }

  async loadDefaultGlb(url) {
    const gltf = await new GLTFLoader().loadAsync(url);
    this.glb = gltf.scene;
    this.glb.name = '办公楼.glb';
    this.scene.add(this.glb);
    return this.glb;
  }

  async loadIfc(file) {
    if (this.glb) this.glb.visible = false;
    if (this.ifcModel) this.disposeIfc();
    const mesh = await this.ifc.load(file);
    const idAttribute = mesh.geometry.getAttribute('expressID');
    if (!idAttribute) throw new Error('IFC 未生成 expressID 几何数据。请检查 web-ifc WASM 文件和 IFC 文件。');
    this.visibleIds = new Set(idAttribute.array);
    this.ifcModel = { modelID: mesh.modelID, mesh, activeMesh: mesh };
    return this.ifcModel;
  }

  async hide(expressID) { if (this.ifcModel && expressID != null) { this.visibleIds.delete(expressID); this.refreshVisibility(); } }
  async isolate(expressID) { if (this.ifcModel && expressID != null) { this.visibleIds = new Set([expressID]); this.refreshVisibility(); } }
  showAll() { if (this.ifcModel) { const ids = this.ifcModel.mesh.geometry.getAttribute('expressID').array; this.visibleIds = new Set(ids); this.refreshVisibility(); } }

  refreshVisibility() {
    const { modelID, mesh } = this.ifcModel;
    mesh.visible = false;
    const ids = [...this.visibleIds];
    this.ifc.removeSubset(modelID, 'visibility');
    this.ifcModel.activeMesh = ids.length ? this.ifc.createSubset(modelID, ids, 'visibility') : null;
  }

  disposeIfc() {
    this.ifc.removeSubset(this.ifcModel.modelID, 'visibility');
    this.ifc.removeSubset(this.ifcModel.modelID, 'selection');
    this.ifc.dispose(this.ifcModel.modelID);
    this.ifcModel = null;
  }
}
