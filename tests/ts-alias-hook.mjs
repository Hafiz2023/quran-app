import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT_DIR = process.cwd();

function resolveTsTarget(candidateBase) {
    const tries = [
        candidateBase,
        `${candidateBase}.ts`,
        `${candidateBase}.tsx`,
        `${candidateBase}.js`,
        path.join(candidateBase, 'index.ts'),
        path.join(candidateBase, 'index.tsx'),
    ];
    for (const t of tries) {
        if (existsSync(t) && statSync(t).isFile()) {
            return pathToFileURL(t).href;
        }
    }
    return null;
}

export async function resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
        const mapped = resolveTsTarget(path.join(ROOT_DIR, specifier.slice(2)));
        if (mapped) {
            return { url: mapped, shortCircuit: true };
        }
    }

    if (specifier === 'next/server' || specifier === 'next/headers') {
        const mapped = resolveTsTarget(path.join(ROOT_DIR, 'node_modules', specifier));
        if (mapped) {
            return { url: mapped, shortCircuit: true };
        }
    }

    if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL?.startsWith('file:')) {
        const parentDir = path.dirname(fileURLToPath(context.parentURL));
        const mapped = resolveTsTarget(path.resolve(parentDir, specifier));
        if (mapped) {
            return { url: mapped, shortCircuit: true };
        }
    }

    return nextResolve(specifier, context);
}
