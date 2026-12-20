import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = 'd:/Tapswi/swap';
const SOURCE_DIR = path.join(ROOT, 'swap');
const OUT_PHOTOS = path.join(ROOT, 'public/media/photos');
const OUT_PHOTOS_SM = path.join(ROOT, 'public/media/photos-sm');
const OUT_VIDEOS = path.join(ROOT, 'public/media/videos');
const OUT_STOCK = path.join(ROOT, 'public/media/stock');
const OUT_LOTTIE = path.join(ROOT, 'src/assets/lottie');
const OUT_DATA = path.join(ROOT, 'src/data/generatedMedia.ts');

const STOCK_CLIPS = [
  {
    id: 'birthday-candles',
    title: 'Happy Birthday Letter Candles',
    category: 'Birthday Celebration',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/50051/50051-720.mp4',
  },
  {
    id: 'cake-balloons',
    title: 'Birthday Cake, Candies & Balloons',
    category: '3D Party Setup',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/5111/5111-720.mp4',
  },
  {
    id: 'confetti-explosion',
    title: 'Colorful Confetti Celebration Burst',
    category: 'Confetti Explosion',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/active_storage/video_items/99975/1718652324/99975-video-720.mp4',
  },
  {
    id: 'confetti-slowmo',
    title: 'Multicolored Confetti Slow-Mo Rain',
    category: 'Confetti Rain',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/active_storage/video_items/99974/1718652137/99974-video-720.mp4',
  },
  {
    id: 'fireworks-night',
    title: 'Golden Birthday Fireworks Finale',
    category: 'Fireworks Animation',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/4157/4157-720.mp4',
  },
  {
    id: 'party-lights',
    title: 'Colorful Abstract Party Bokeh Lights',
    category: 'Party Background',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/42230/42230-360.mp4',
  },
  {
    id: 'balloons-celebration',
    title: 'Party Balloons Celebration Floor',
    category: 'Floating Balloons',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/51544/51544-720.mp4',
  },
  {
    id: 'candle-walk',
    title: 'Glowing Birthday Cake in the Dark',
    category: 'Candlelight Moment',
    license: 'Mixkit Stock Video Free License',
    url: 'https://assets.mixkit.co/videos/5110/5110-720.mp4',
  },
];

const LOTTIE_FILES = [
  {
    name: 'confetti.json',
    url: 'https://raw.githubusercontent.com/fedemartinm/react-award/main/example/animations/confetti.json',
  },
  {
    name: 'celebration-burst.json',
    url: 'https://assets5.lottiefiles.com/packages/lf20_u4yrau.json',
  },
  {
    name: 'sparkle-star.json',
    url: 'https://assets9.lottiefiles.com/packages/lf20_aZTdD5.json',
  },
];

async function ensureDirs() {
  for (const dir of [
    OUT_PHOTOS,
    OUT_PHOTOS_SM,
    OUT_VIDEOS,
    OUT_STOCK,
    OUT_LOTTIE,
    path.dirname(OUT_DATA),
  ]) {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function processPhotosAndVideos() {
  const entries = (await fs.readdir(SOURCE_DIR)).sort();
  const seenHashes = new Set();
  const photos = [];
  const personalVideos = [];

  let photoIdx = 1;
  let videoIdx = 1;

  for (const name of entries) {
    const fullPath = path.join(SOURCE_DIR, name);
    const stat = await fs.stat(fullPath);
    if (!stat.isFile()) continue;

    const buf = await fs.readFile(fullPath);
    const hash = crypto.createHash('md5').update(buf).digest('hex');
    if (seenHashes.has(hash)) continue;
    seenHashes.add(hash);

    const ext = path.extname(name).toLowerCase();
    if (ext === '.jpeg' || ext === '.jpg' || ext === '.png' || ext === '.webp') {
      const slug = `swapnil-${String(photoIdx).padStart(3, '0')}.webp`;
      const outPath = path.join(OUT_PHOTOS, slug);
      const outSmPath = path.join(OUT_PHOTOS_SM, slug);

      const orientedBuf = await sharp(buf).rotate().toBuffer();
      const meta = await sharp(orientedBuf).metadata();

      const info = await sharp(orientedBuf)
        .resize({
          width: 1360,
          height: 1360,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toFile(outPath);

      await sharp(orientedBuf)
        .resize({
          width: 520,
          height: 520,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 74 })
        .toFile(outSmPath);

      const blurBuf = await sharp(orientedBuf)
        .resize({ width: 20, height: 20, fit: 'inside' })
        .webp({ quality: 35 })
        .toBuffer();
      const blurDataUrl = `data:image/webp;base64,${blurBuf.toString('base64')}`;

      const orientation =
        info.width > info.height ? 'landscape' : info.height > info.width ? 'portrait' : 'square';

      photos.push({
        id: `photo-${String(photoIdx).padStart(3, '0')}`,
        src: `/media/photos/${slug}`,
        thumbSrc: `/media/photos-sm/${slug}`,
        blurDataUrl,
        sourceName: name,
        width: info.width,
        height: info.height,
        origWidth: meta.width ?? info.width,
        origHeight: meta.height ?? info.height,
        orientation,
      });
      photoIdx++;
    } else if (ext === '.mp4') {
      const slug = `memory-clip-${String(videoIdx).padStart(2, '0')}.mp4`;
      const outPath = path.join(OUT_VIDEOS, slug);
      await fs.copyFile(fullPath, outPath);
      personalVideos.push({
        id: `personal-video-${videoIdx}`,
        src: `/media/videos/${slug}`,
        sourceName: name,
        sizeKB: Math.round(stat.size / 1024),
      });
      videoIdx++;
    }
  }

  return { photos, personalVideos };
}

async function downloadStockAndLottie() {
  const readyStock = [];
  for (const clip of STOCK_CLIPS) {
    const outPath = path.join(OUT_STOCK, `${clip.id}.mp4`);
    try {
      let exists = false;
      try {
        const s = await fs.stat(outPath);
        if (s.size > 40000) exists = true;
      } catch {}

      if (!exists) {
        const res = await fetch(clip.url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = Buffer.from(await res.arrayBuffer());
        if (arr.length < 40000) throw new Error('File too small');
        await fs.writeFile(outPath, arr);
      }
      readyStock.push({
        id: clip.id,
        title: clip.title,
        category: clip.category,
        license: clip.license,
        src: `/media/stock/${clip.id}.mp4`,
      });
      console.log(`Stock OK: ${clip.id}`);
    } catch (err) {
      console.warn(`Stock skipped (${clip.id}):`, err.message);
    }
  }

  for (const item of LOTTIE_FILES) {
    const outPath = path.join(OUT_LOTTIE, item.name);
    try {
      const res = await fetch(item.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      JSON.parse(text);
      await fs.writeFile(outPath, text, 'utf8');
      console.log(`Lottie OK: ${item.name}`);
    } catch (err) {
      console.warn(`Lottie skipped (${item.name}):`, err.message);
    }
  }

  return readyStock;
}

async function main() {
  await ensureDirs();
  const { photos, personalVideos } = await processPhotosAndVideos();
  const stockVideos = await downloadStockAndLottie();

  const tsContent = `// Auto-generated by scripts/prepare-assets.mjs
export interface GeneratedPhoto {
  id: string;
  src: string;
  thumbSrc: string;
  blurDataUrl: string;
  sourceName: string;
  width: number;
  height: number;
  origWidth: number;
  origHeight: number;
  orientation: 'landscape' | 'portrait' | 'square';
}

export interface GeneratedPersonalVideo {
  id: string;
  src: string;
  sourceName: string;
  sizeKB: number;
}

export interface GeneratedStockVideo {
  id: string;
  title: string;
  category: string;
  license: string;
  src: string;
}

export const GENERATED_PHOTOS: GeneratedPhoto[] = ${JSON.stringify(photos, null, 2)};

export const GENERATED_PERSONAL_VIDEOS: GeneratedPersonalVideo[] = ${JSON.stringify(personalVideos, null, 2)};

export const GENERATED_STOCK_VIDEOS: GeneratedStockVideo[] = ${JSON.stringify(stockVideos, null, 2)};
`;

  await fs.writeFile(OUT_DATA, tsContent, 'utf8');
  console.log(`Done! Photos: ${photos.length}, Personal videos: ${personalVideos.length}, Stock videos: ${stockVideos.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
