import { mkdir, writeFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

// Portraits are sourced from Wikimedia Commons. They are downloaded at build time,
// then precached locally so installed Windows/Android builds do not need a network.
const portraits = {
  fischer: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/06/Bobby_Fischer_1966_portrait.jpg/960px-Bobby_Fischer_1966_portrait.jpg', page: 'https://commons.wikimedia.org/wiki/File:Bobby_Fischer_1966_portrait.jpg' },
  kasparov: { url: 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Garri_Kasparow_%2818776605665%29_%28cropped%29_2.jpg', page: 'https://commons.wikimedia.org/wiki/File:Garri_Kasparow_(18776605665)_(cropped)_2.jpg' },
  tal: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Mikhail_Tal_1962.jpg/960px-Mikhail_Tal_1962.jpg', page: 'https://commons.wikimedia.org/wiki/File:Mikhail_Tal_1962.jpg' },
  karpov: { url: 'https://upload.wikimedia.org/wikipedia/commons/e/e6/Anatoly_Karpov_2017_april.jpg', page: 'https://commons.wikimedia.org/wiki/File:Anatoly_Karpov_2017_april.jpg' },
  capablanca: { url: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Jos%C3%A9_Ra%C3%BAl_Capablanca_1931.jpg', page: 'https://commons.wikimedia.org/wiki/File:José_Raúl_Capablanca_1931.jpg' },
  alekhine: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Alexandre_Alekhine_01.jpg/960px-Alexandre_Alekhine_01.jpg', page: 'https://commons.wikimedia.org/wiki/File:Alexandre_Alekhine_01.jpg' },
  anand: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Viswanathan_Anand_%282016%29_%28cropped%29.jpeg/960px-Viswanathan_Anand_%282016%29_%28cropped%29.jpeg', page: 'https://commons.wikimedia.org/wiki/File:Viswanathan_Anand_(2016)_(cropped).jpeg' },
  carlsen: { url: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Magnus_Carlsen_in_2025.jpg', page: 'https://commons.wikimedia.org/wiki/File:Magnus_Carlsen_in_2025.jpg' },
  polgar: { url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Judit_Polgar.jpg/1280px-Judit_Polgar.jpg', page: 'https://commons.wikimedia.org/wiki/File:Judit_Polgar.jpg' }
};
const out = join(process.cwd(), 'assets', 'hall-of-fame');
await mkdir(out, { recursive: true });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function downloadPortrait(id, source) {
  let lastError;
  for (let attempt = 0; attempt < 6; attempt++) {
    // Wikimedia may temporarily rate-limit parallel CI jobs. Respect Retry-After
    // and back off rather than failing every platform build on a transient 429.
    if (attempt > 0) await wait(Math.min(30000, 1500 * (2 ** (attempt - 1))) + Math.floor(Math.random() * 900));
    try {
      const response = await fetch(source.url, {
        headers: {
          'User-Agent': 'ROYAL-CHESS-build/1.0 (offline asset packaging; licensed portrait attribution in CREDITS_AND_LICENSES.md)',
          'Accept': 'image/jpeg,image/*;q=0.9,*/*;q=0.1'
        }
      });
      if (response.status === 429 || response.status >= 500) {
        const retryAfter = Number(response.headers.get('retry-after'));
        lastError = new Error('HTTP ' + response.status);
        if (attempt < 5 && Number.isFinite(retryAfter) && retryAfter > 0) {
          await wait(Math.min(60000, retryAfter * 1000));
        }
        continue;
      }
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      lastError = error;
      if (attempt === 5) break;
    }
  }
  throw new Error('Could not download Hall of Fame portrait ' + id + ' after retries: ' + (lastError?.message || 'unknown network error'));
}
for (const [id, source] of Object.entries(portraits)) {
  const bytes = await downloadPortrait(id, source);
  if (bytes.length < 10000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Invalid JPEG portrait downloaded for ' + id);
  await writeFile(join(out, id + '.jpg'), bytes);
  console.log('Prepared Hall of Fame portrait:', id, bytes.length, 'bytes');
}
