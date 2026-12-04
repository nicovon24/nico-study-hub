import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const source=resolve(root,'docs/prototypes/red-bird');
const target=resolve(root,'public/architecture-game/lab');
const files=['index.html','cards.css','scene.css','viewport.css','models.js','scenario-rules.js','advanced-aws.js','aws-campaign.js','system-campaign.js','slots.js','game-data.js','diagram-layout.js','notifications.js','notifications.css','library-rules.js','progress.js','game.js','world3d.js'];
const vendor=resolve(target,'vendor/three');
await mkdir(vendor,{recursive:true});
await Promise.all(files.filter(name=>name!=='world3d.js').map(name=>copyFile(resolve(source,name),resolve(target,name))));
await Promise.all(['three.module.js','three.core.js'].map(name=>copyFile(resolve(root,'node_modules/three/build',name),resolve(vendor,name))));
await writeFile(resolve(target,'world3d.js'),(await readFile(resolve(source,'world3d.js'),'utf8')).replace('./node_modules/three/build/three.module.js','./vendor/three/three.module.js'));
await copyFile(resolve(root,'node_modules/three/LICENSE'),resolve(vendor,'LICENSE'));
const alerts=resolve(target,'vendor/sweetalert2');
await mkdir(alerts,{recursive:true});
await Promise.all(['sweetalert2.min.js','sweetalert2.min.css'].map(name=>copyFile(resolve(root,'node_modules/sweetalert2/dist',name),resolve(alerts,name))));
await copyFile(resolve(root,'node_modules/sweetalert2/LICENSE'),resolve(alerts,'LICENSE'));
console.log('Red Bird Lab assets prepared.');
