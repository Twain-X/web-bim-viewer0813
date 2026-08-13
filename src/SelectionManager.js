import * as THREE from 'three';

export class SelectionManager {
  constructor(viewer, models, ifc, callbacks) {
    this.viewer = viewer; this.models = models; this.ifc = ifc; this.onSelection = callbacks.onSelection; this.current = null;
    this.raycaster = new THREE.Raycaster(); this.pointer = new THREE.Vector2();
    this.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false });
    viewer.canvas.addEventListener('pointerup', (event) => this.pick(event));
  }

  pick(event) {
    if (event.button !== 0 || !this.models.ifcModel?.activeMesh) return;
    const rect = this.viewer.canvas.getBoundingClientRect();
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.viewer.camera);
    const hit = this.raycaster.intersectObject(this.models.ifcModel.activeMesh, false)[0];
    if (!hit) return this.clear();
    const expressID = this.ifc.getExpressId(hit.object.geometry, hit.faceIndex);
    this.select(this.models.ifcModel.modelID, expressID);
  }

  select(modelID, expressID) {
    if (expressID == null) return;
    this.ifc.removeSubset(modelID, 'selection');
    // A neutral, transparent overlay preserves the model's original material/color.
    this.ifc.loader.ifcManager.createSubset({ modelID, ids: [expressID], scene: this.viewer.scene, removePrevious: true, customID: 'selection', material: this.material });
    this.current = { modelID, expressID };
    this.onSelection(this.current);
  }

  clear() {
    if (this.current) this.ifc.removeSubset(this.current.modelID, 'selection');
    this.current = null;
    this.onSelection(null);
  }
}
