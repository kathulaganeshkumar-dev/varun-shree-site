import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const ROOT = process.cwd();
const LOGO_SRC = path.join(ROOT, 'VSIT-Logo Name-png.png');
const OUT_PUBLIC = path.join(ROOT, 'public');

fs.mkdirSync(OUT_PUBLIC, { recursive: true });

/**
 * Extract the monogram V+swoosh from the left side of VSIT-Logo Name-png.png
 * and convert its opaque white background to clean de-haloed alpha.
 */
async function extractMonogramBuffer() {
  // Tight region covering measured monogram bounds (x 31..198, y 40..295) with tiny safety margin.
  const { data, info } = await sharp(LOGO_SRC)
    .ensureAlpha()
    .extract({ left: 26, top: 35, width: 178, height: 266 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const origA = out[i + 3];
    if (origA === 0) continue;

    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const sat = maxC - minC;

    let alphaFactor = 1.0;
    if (minC > 224 && sat < 36) {
      const whiteness = (minC - 224) / (250 - 224);
      const lowSatWeight = 1 - sat / 36;
      alphaFactor = Math.max(0, 1 - whiteness * lowSatWeight * 1.15);
    }

    const newA = Math.round(origA * alphaFactor);
    out[i + 3] = newA;

    if (newA > 0 && newA < 255) {
      const aNorm = newA / 255;
      out[i] = Math.max(0, Math.min(255, Math.round((r - (1 - aNorm) * 255) / aNorm)));
      out[i + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - aNorm) * 255) / aNorm)));
      out[i + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - aNorm) * 255) / aNorm)));
    }
  }

  return sharp(out, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .trim({ threshold: 10 })
    .png()
    .toBuffer();
}

async function renderSquareIcon(monoBuf, size, { background = null, paddingRatio = 0.08, enhanceSmall = false } = {}) {
  const innerSize = Math.max(8, Math.round(size * (1 - paddingRatio * 2)));
  let iconPipe = sharp(monoBuf).resize({
    width: innerSize,
    height: innerSize,
    fit: 'contain',
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });

  if (enhanceSmall) {
    // Boost vividness slightly so the orange swoosh remains crisp at 16 and 32 pixels.
    iconPipe = iconPipe.modulate({ saturation: 1.12 }).sharpen({ sigma: 0.6 });
  }

  const iconResized = await iconPipe.png().toBuffer();
  const bg = background || { r: 0, g: 0, b: 0, alpha: 0 };

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: bg,
    },
  })
    .composite([{ input: iconResized, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function main() {
  const monoBuf = await extractMonogramBuffer();
  const monoMeta = await sharp(monoBuf).metadata();
  console.log(`Trimmed monogram dimensions: ${monoMeta.width}x${monoMeta.height}`);

  // Tight padding on small favicons so the orange curve reads clearly in browser tabs.
  const png16 = await renderSquareIcon(monoBuf, 16, { paddingRatio: 0.02, enhanceSmall: true });
  const png32 = await renderSquareIcon(monoBuf, 32, { paddingRatio: 0.03, enhanceSmall: true });
  const png48 = await renderSquareIcon(monoBuf, 48, { paddingRatio: 0.04, enhanceSmall: false });

  fs.writeFileSync(path.join(OUT_PUBLIC, 'favicon-16x16.png'), png16);
  fs.writeFileSync(path.join(OUT_PUBLIC, 'favicon-32x32.png'), png32);
  fs.writeFileSync(path.join(OUT_PUBLIC, 'favicon-48x48.png'), png48);

  // Build multi-size ICO (16, 32, 48).
  const icoBuf = await pngToIco([png16, png32, png48]);
  fs.writeFileSync(path.join(OUT_PUBLIC, 'favicon.ico'), icoBuf);

  // Apple touch icon: 180x180, monogram centered with about 15% padding on solid white.
  const apple180 = await renderSquareIcon(monoBuf, 180, {
    background: { r: 255, g: 255, b: 255, alpha: 1 },
    paddingRatio: 0.15,
  });
  fs.writeFileSync(path.join(OUT_PUBLIC, 'apple-touch-icon.png'), apple180);

  // Android Chrome 192 and 512.
  const android192 = await renderSquareIcon(monoBuf, 192, { paddingRatio: 0.07 });
  const android512 = await renderSquareIcon(monoBuf, 512, { paddingRatio: 0.07 });
  fs.writeFileSync(path.join(OUT_PUBLIC, 'android-chrome-192x192.png'), android192);
  fs.writeFileSync(path.join(OUT_PUBLIC, 'android-chrome-512x512.png'), android512);

  // Maskable 512x512: monogram inside central 80% safe zone (17% padding each side = 66% span) on white.
  const maskable512 = await renderSquareIcon(monoBuf, 512, {
    background: { r: 255, g: 255, b: 255, alpha: 1 },
    paddingRatio: 0.17,
  });
  fs.writeFileSync(path.join(OUT_PUBLIC, 'maskable-512x512.png'), maskable512);

  // site.webmanifest strictly per section 11.
  const manifest = {
    name: 'Varun Shree Infotech Pvt. Ltd.',
    short_name: 'Varun Shree',
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    theme_color: '#612268',
    background_color: '#FFFFFF',
    display: 'browser',
  };
  fs.writeFileSync(
    path.join(OUT_PUBLIC, 'site.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf-8'
  );

  console.log('Generated complete favicon set and site.webmanifest in public/.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
