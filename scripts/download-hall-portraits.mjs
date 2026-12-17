import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const out = join(process.cwd(), 'www/assets/hall-of-fame');
await mkdir(out, { recursive: true });
const portraits = {
  "fischer": "https://commons.wikimedia.org/wiki/Special:FilePath/Bobby_Fischer_1966_portrait.jpg?width=720",
  "kasparov": "https://commons.wikimedia.org/wiki/Special:FilePath/KasparovG.jpg?width=720",
  "tal": "https://commons.wikimedia.org/wiki/Special:FilePath/Mikhail_Tal_1962.jpg?width=720",
  "capablanca": "https://commons.wikimedia.org/wiki/Special:FilePath/Jos%C3%A9_Ra%C3%BAl_Capablanca_1921.jpg?width=720",
  "alekhine": "https://commons.wikimedia.org/wiki/Special:FilePath/Alexander_Alekhine.jpg?width=720",
  "botvinnik": "https://commons.wikimedia.org/wiki/Special:FilePath/Botvinnik_1936.jpg?width=720",
  "karpov": "https://commons.wikimedia.org/wiki/Special:FilePath/Anatoly_Karpov.jpg?width=720",
  "anand": "https://commons.wikimedia.org/wiki/Special:FilePath/Viswanathan_Anand.jpg?width=720",
  "carlsen": "https://commons.wikimedia.org/wiki/Special:FilePath/CarlsenMagnus.jpg?width=720",
  "polgar": "https://commons.wikimedia.org/wiki/Special:FilePath/Judit_Polgar.jpg?width=720"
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
await writeFile(join(out, 'NOTICE.txt'), "ROYAL CHESS — Hall of Fame portrait credits\n\nAll ten portrait files are downloaded at build time from Wikimedia Commons Special:FilePath and bundled locally for offline display. Credits and license references:\n\n- Bobby Fischer — John Lent / Associated Press; public-domain scan (US publication without notice): https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1966_portrait.jpg\n- Garry Kasparov — Lev L. Medvedev; CC BY-SA 4.0: https://commons.wikimedia.org/wiki/File:KasparovG.jpg\n- Mikhail Tal — Harry Pot / Anefo; CC BY-SA 3.0 NL: https://commons.wikimedia.org/wiki/File:Mikhail_Tal_1962.jpg\n- José Raúl Capablanca — anonymous 1921 portrait; public domain: https://commons.wikimedia.org/wiki/File:José_Raúl_Capablanca_1921.jpg\n- Alexander Alekhine — unknown author; public domain: https://commons.wikimedia.org/wiki/File:Alexander_Alekhine.jpg\n- Mikhail Botvinnik — Nationaal Archief / Anefo; public domain: https://commons.wikimedia.org/wiki/File:Botvinnik_1936.jpg\n- Anatoly Karpov — Stefan64; CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:Anatoly_Karpov.jpg\n- Viswanathan Anand — Ravichandar84; public domain: https://commons.wikimedia.org/wiki/File:Viswanathan_Anand.jpg\n- Magnus Carlsen — Sergey Rassokha; CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:CarlsenMagnus.jpg\n- Judit Polgár — Stefan64; CC BY-SA 3.0: https://commons.wikimedia.org/wiki/File:Judit_Polgar.jpg\n\nFor CC BY-SA works, attribution and share-alike terms apply. Any edits to those portraits must be indicated. The exact downloaded files are kept unmodified.\n", 'utf8');
