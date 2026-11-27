import {copyFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const pkg=JSON.parse(await readFile(new URL('package.json',root),'utf8'));
const source=await readFile(new URL('moonraker-display-card.js',root),'utf8');
assert.ok(source.startsWith(`/* 3D Printer Card ${pkg.version}.`),'Version mismatch');
await copyFile(new URL('moonraker-display-card.js',root),new URL('3d-printer-card.js',root));
console.log(`3D Printer Card ${pkg.version}: 3d-printer-card.js generated`);
