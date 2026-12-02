import {defineConfig} from '@playwright/test';
import {fileURLToPath} from 'node:url';
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.spec.mjs',timeout:50000,workers:1,
 outputDir:'../../../test-results/red-bird-v1',
 use:{baseURL:'http://127.0.0.1:8766',viewport:{width:1160,height:668}},
 webServer:{command:'python3 -m http.server 8766 --bind 127.0.0.1',cwd:fileURLToPath(new URL('.',import.meta.url)),url:'http://127.0.0.1:8766',reuseExistingServer:false}
});
