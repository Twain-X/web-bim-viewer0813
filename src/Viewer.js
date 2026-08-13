import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class Viewer {
  constructor(canvas, host) {
    this.canvas = canvas;
    this.host = host;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x202631);
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.05, 5000);
    this.camera.position.set(14, 11, 14);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 1, 0);
    this.home = { position: this.camera.position.clone(), target: this.controls.target.clone() };
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x3d4657, 2.2));
    const directional = new THREE.DirectionalLight(0xffffff, 2.2);
    directional.position.set(10, 18, 10);
    this.scene.add(directional);
    this.grid = new THREE.GridHelper(100, 100, 0x465269, 0x303846);
    this.scene.add(this.grid);
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    this.renderer.setAnimationLoop(() => { this.controls.update(); this.renderer.render(this.scene, this.camera); });
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.host;
    this.camera.aspect = width / Math.max(height, 1);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  fitTo(object) {
    if (!object) return;
    const box = new THREE.Box3().setFromObject(object);
    if (box.isEmpty()) return;
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    // Keep the visual ground plane beneath the model rather than cutting through its base.
    this.grid.position.y = box.min.y - Math.max(size.y * 0.005, 0.02);
    const distance = Math.max(size.x, size.y, size.z) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))) * 1.35;
    const direction = new THREE.Vector3(1, 0.8, 1).normalize();
    this.camera.position.copy(center).addScaledVector(direction, Math.max(distance, 3));
    this.controls.target.copy(center);
    this.camera.near = Math.max(distance / 1000, 0.01);
    this.camera.far = Math.max(distance * 100, 1000);
    this.camera.updateProjectionMatrix();
    this.controls.update();
    this.home = { position: this.camera.position.clone(), target: this.controls.target.clone() };
  }

  reset() { this.camera.position.copy(this.home.position); this.controls.target.copy(this.home.target); this.controls.update(); }
}
