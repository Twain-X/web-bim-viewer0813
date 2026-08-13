# Web BIM Viewer

一个可部署到 Vercel 的第一版 Web BIM Viewer。默认加载 `public/models/办公楼.glb`；用户上传 IFC 后，默认 GLB 会隐藏且当前场景只保留该 IFC。

## 使用

```bash
npm install
npm run dev
```

将默认模型放到 `public/models/办公楼.glb`。然后打开本地地址，或上传 IFC 文件。

## web-ifc WASM

本项目不使用 `GetFlatMesh()`：IFC 文件由 `web-ifc-three` 的 `IFCLoader.loadAsync()` 解析、生成 Three.js 几何体。因此不会走此前“手动取平面网格但没有几何数据”的路径。

`web-ifc-three@0.0.126` 自带并依赖 `web-ifc@0.0.39`。`npm install` 时会运行 `scripts/copy-wasm.mjs`，从 `node_modules/web-ifc-three/node_modules/web-ifc` 复制匹配版本的 `.wasm` 文件到 `public/wasm/`。`src/IFCManager.js` 通过 `setWasmPath(`${import.meta.env.BASE_URL}wasm/`)` 指向这些文件，适配 Vite 开发环境、Vercel Preview 与生产部署的基础路径。

如果禁用了安装脚本，请手动将 `node_modules/web-ifc-three/node_modules/web-ifc/*.wasm` 复制到 `public/wasm/`，再执行构建。

## Vercel

Vercel 项目设置可保持默认：安装命令 `npm install`，构建命令 `npm run build`，输出目录 `dist`。仓库中需要提交 `public/models/办公楼.glb`（或通过其他静态资产方式提供同一路径）。

## 架构

- `Viewer.js`：Three.js 场景、相机、控制器和 Fit/Reset。
- `IFCManager.js`：唯一的 IFC Loader 与 WASM 配置入口。
- `ModelManager.js`：GLB/IFC 生命周期与按构件可见性子集。
- `SelectionManager.js`：射线选取和不修改原材质的半透明中性叠加层。
- `ModelTree.js`、`PropertyPanel.js`、`UI.js`：UI 层。

`Viewer`、`ModelManager` 与 UI 被分离，后续可以增加 `SectionBoxManager`、`MeasureManager`、`FirstPersonController`，而不需要改写 IFC 加载或选择逻辑。
