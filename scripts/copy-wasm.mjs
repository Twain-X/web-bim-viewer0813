import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const require = createRequire(import.meta.url);

const projectRoot = path.resolve(__dirname, '..');

const targetDir = path.join(
    projectRoot,
    'public',
    'wasm'
);

function findWasm(startDir) {

    let currentDir = startDir;

    for (let i = 0; i < 8; i++) {

        if (!currentDir) {
            break;
        }

        const wasmPath = path.join(
            currentDir,
            'web-ifc.wasm'
        );

        if (fs.existsSync(wasmPath)) {
            return wasmPath;
        }

        const parentDir = path.dirname(
            currentDir
        );

        if (parentDir === currentDir) {
            break;
        }

        currentDir = parentDir;
    }

    return null;
}


function findWebIfc() {

    let resolved;

    try {

        resolved = require.resolve(
            'web-ifc'
        );

    } catch (error) {

        console.error(
            'Cannot resolve web-ifc:',
            error
        );

        return null;
    }


    const resolvedDir =
        path.dirname(resolved);


    return findWasm(
        resolvedDir
    );
}


const wasmSource =
    findWebIfc();


if (!wasmSource) {

    console.error(
        'web-ifc.wasm was not found.'
    );

    process.exit(1);

}


fs.mkdirSync(
    targetDir,
    {
        recursive: true
    }
);


const wasmTarget =
    path.join(
        targetDir,
        'web-ifc.wasm'
    );


fs.copyFileSync(
    wasmSource,
    wasmTarget
);


console.log(
    'web-ifc.wasm copied successfully:'
);


console.log(
    wasmSource
);


console.log(
    '→',
    wasmTarget
);