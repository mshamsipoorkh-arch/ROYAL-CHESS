import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const out = join(process.cwd(), 'www/assets/hall-of-fame');
await mkdir(out, { recursive: true });
const portraits = {
  "fischer": "https://upload.wikimedia.org/wikipedia/commons/0/06/Bobby_Fischer_1966_portrait.jpg",
  "kasparov": "https://www.press.org/sites/default/files/2020-09/garry1.jpg",
  "tal": "https://upload.wikimedia.org/wikipedia/commons/4/4e/Mikhail_Tal_1962.jpg",
  "capablanca": "https://img.europapress.es/fotoweb/fotonoticia_20170428084538_1200.jpg",
  "alekhine": "https://upload.wikimedia.org/wikipedia/commons/9/9f/Alexandre_Alekhine_01.jpg",
  "botvinnik": "https://commons.wikimedia.org/wiki/Special:FilePath/Botvinnik_1936.jpg?width=960",
  "karpov": "https://upload.wikimedia.org/wikipedia/commons/9/91/Anatoly_Karpov_2018.jpg",
  "anand": "https://commons.wikimedia.org/wiki/Special:FilePath/Viswanathan_Anand.jpg?width=683",
  "carlsen": "https://commons.wikimedia.org/wiki/Special:FilePath/CarlsenMagnus.jpg?width=960",
  "polgar": "https://print-static.hvg.hu/20261018portre1-web-resources/image/10-074-01.jpg"
};
let downloaded = 0;
const results = [];
for (const [id,url] of Object.entries(portraits)) {
  let lastError = null;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': 'ROYAL-CHESS-offline-bundler/1.0 (portrait attribution retained in app)' },
        signal: AbortSignal.timeout(25000)
      });
      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get('retry-after') || 0);
        throw Object.assign(new Error('HTTP ' + response.status), { retryAfter });
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const type = response.headers.get('content-type') || '';
      if (!type.startsWith('image/')) throw new Error('Unexpected content type: ' + type);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 4096) throw new Error('Image response too small');
      await writeFile(join(out, id + '.jpg'), bytes);
      downloaded++;
      results.push({id,ok:true,bytes:bytes.length});
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (attempt < 4) {
        const delay = Math.max(error.retryAfter ? error.retryAfter * 1000 : 0, 1200 * (2 ** attempt));
        await new Promise(resolve => setTimeout(resolve, Math.min(delay, 12000)));
      }
    }
  }
  if (lastError) {
    console.warn('Portrait unavailable after retries:', id, lastError.message);
    results.push({id,ok:false,error:lastError.message});
  }
}
if (downloaded !== Object.keys(portraits).length) throw new Error('Production bundle requires all 10 offline Hall portraits; received ' + downloaded + '/10.');
console.log('Bundled all ' + downloaded + ' Hall of Fame portraits for offline use.');
await writeFile(join(out, 'portrait-build-report.json'), JSON.stringify(results,null,2) + '\n');
