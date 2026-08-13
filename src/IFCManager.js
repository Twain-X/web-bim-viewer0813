import { IFCLoader } from 'web-ifc-three/IFCLoader';

export class IFCManager {
  constructor(scene) {
    this.loader = new IFCLoader();
    // Files in public/ are served from the Vite base URL in dev and production.
    this.loader.ifcManager.setWasmPath(`${import.meta.env.BASE_URL}wasm/`);
    this.loader.ifcManager.applyWebIfcConfig({ USE_FAST_BOOLS: true, COORDINATE_TO_ORIGIN: true });
    this.scene = scene;
  }

  async load(file) {
    const url = URL.createObjectURL(file);
    try {
      const model = await this.loader.loadAsync(url);
      model.name = file.name;
      this.scene.add(model);
      return model;
    } finally { URL.revokeObjectURL(url); }
  }

  getSpatialStructure(modelID) { return this.loader.ifcManager.getSpatialStructure(modelID); }
  getProperties(modelID, expressID) { return this.loader.ifcManager.getItemProperties(modelID, expressID, true); }
  getExpressId(geometry, faceIndex) { return this.loader.ifcManager.getExpressId(geometry, faceIndex); }

  createSubset(modelID, ids, customID) {
    return this.loader.ifcManager.createSubset({ modelID, ids, scene: this.scene, removePrevious: true, customID });
  }

  removeSubset(modelID, customID) {
    try { this.loader.ifcManager.removeSubset(modelID, undefined, customID); } catch { /* Nothing to remove. */ }
  }

  dispose(modelID) {
    try { this.loader.ifcManager.close(modelID, this.scene); } catch { /* Model may already be gone. */ }
  }
}
