import { useEffect, useState } from 'react';

interface PrecomputedPixel {
  offset: number; // byte offset in RGBA array (i * 4)
  dh: number; // relative hue offset from mascot base hue (-0.5..0.5)
  s: number; // original saturation (0..1)
  l: number; // original lightness (0..1)
  blend: number; // edge feather weight (0..1)
}

interface CachedMasterBackdrop {
  width: number;
  height: number;
  basePixels: Uint8ClampedArray;
  xPixels: PrecomputedPixel[];
  oPixels: PrecomputedPixel[];
}

export interface ThemedBackdropUrls {
  landscapeUrl: string;
  portraitUrl: string;
}

let masterCachePromise: Promise<CachedMasterBackdrop> | null = null;
const generatedCache = new Map<string, ThemedBackdropUrls>();

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) * 0.5;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [h, s, l];
}

function hue2rgb(p: number, q: number, t: number): number {
  let tn = t;
  if (tn < 0) tn += 1;
  if (tn > 1) tn -= 1;
  if (tn < 1 / 6) return p + (q - p) * 6 * tn;
  if (tn < 1 / 2) return q;
  if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
  return p;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let hn = h % 1;
  if (hn < 0) hn += 1;
  if (s <= 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const r = Math.round(hue2rgb(p, q, hn + 1 / 3) * 255);
  const g = Math.round(hue2rgb(p, q, hn) * 255);
  const b = Math.round(hue2rgb(p, q, hn - 1 / 3) * 255);
  return [r, g, b];
}

function hexToHsl(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return [0.58, 0.85, 0.52];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return rgbToHsl(r, g, b);
}

function loadMasterBackdrop(srcUrl: string): Promise<CachedMasterBackdrop> {
  if (masterCachePromise) return masterCachePromise;

  masterCachePromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const W = img.naturalWidth || 1376;
      const H = img.naturalHeight || 768;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('2D context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, W, H);
      const imgData = ctx.getImageData(0, 0, W, H);
      const data = imgData.data;
      const basePixels = new Uint8ClampedArray(data);

      // 1. Build exterior sky/cloud flood-fill mask around the Left X Cartoon (upper region y = 325..545)
      const sx = W / 1376;
      const sy = H / 768;
      const x0 = Math.round(130 * sx);
      const x1 = Math.round(445 * sx);
      const y0 = Math.round(325 * sy);
      const ySplit = Math.round(545 * sy);
      const y1 = Math.round(628 * sy);
      const bw = x1 - x0 + 1;
      const bh = ySplit - y0 + 1;
      const extSky = new Uint8Array(bw * bh);

      const isOutlineBarrier = (px: number, py: number): boolean => {
        const idx = (py * W + px) * 4;
        const g = basePixels[idx + 1];
        const b = basePixels[idx + 2];
        return g < 168 || b < 205;
      };

      const queueX = new Int32Array(bw * bh);
      const queueY = new Int32Array(bw * bh);
      let qHead = 0;
      let qTail = 0;

      const pushSeed = (px: number, py: number) => {
        const localIdx = (py - y0) * bw + (px - x0);
        if (extSky[localIdx] === 0 && !isOutlineBarrier(px, py)) {
          extSky[localIdx] = 1;
          queueX[qTail] = px;
          queueY[qTail] = py;
          qTail++;
        }
      };

      for (let x = x0; x <= x1; x++) {
        pushSeed(x, y0);
      }
      for (let y = y0; y <= ySplit; y++) {
        pushSeed(x0, y);
        pushSeed(x1, y);
      }

      while (qHead < qTail) {
        const cx = queueX[qHead];
        const cy = queueY[qHead];
        qHead++;

        if (cx > x0) pushSeed(cx - 1, cy);
        if (cx < x1) pushSeed(cx + 1, cy);
        if (cy > y0) pushSeed(cx, cy - 1);
        if (cy < ySplit) pushSeed(cx, cy + 1);
      }

      const xPixels: PrecomputedPixel[] = [];
      const ORIG_X_HUE = 202 / 360;

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (y <= ySplit) {
            const localIdx = (y - y0) * bw + (x - x0);
            if (extSky[localIdx] === 1) continue;
          } else {
            // Pedestal & shoes region (y > 545): keep within x = 162..424
            if (x < Math.round(162 * sx) || x > Math.round(424 * sx)) continue;
          }

          const offset = (y * W + x) * 4;
          const r = basePixels[offset];
          const g = basePixels[offset + 1];
          const b = basePixels[offset + 2];

          // Must be blue/cyan (b > r + 16), excluding white gloves/eyes/teeth and red tongue
          if (b <= r + 16) continue;
          const [h, s, l] = rgbToHsl(r, g, b);
          if (h < 176 / 360 || h > 242 / 360) continue;
          if (s < 0.22 || l > 0.88) continue;

          // Exclude white glove cool shadows on far left (x < 192, y in 478..540) and far right (x > 382, y in 342..415)
          const inLeftGlove =
            x < Math.round(192 * sx) &&
            y >= Math.round(478 * sy) &&
            y <= Math.round(540 * sy) &&
            l > 0.62;
          const inRightGlove =
            x > Math.round(380 * sx) &&
            y >= Math.round(340 * sy) &&
            y <= Math.round(418 * sy) &&
            l > 0.62;
          if (inLeftGlove || inRightGlove) continue;

          let dh = h - ORIG_X_HUE;
          if (dh > 0.5) dh -= 1;
          if (dh < -0.5) dh += 1;

          const blend = Math.min(1, (s - 0.22) / 0.22) * Math.min(1, (0.88 - l) / 0.12);
          xPixels.push({ offset, dh, s, l, blend });
        }
      }

      // 2. Build O Cartoon & Pedestal pixel list on the right (x = 935..1245, y = 335..632)
      // Pre-compute exact 244-pixel flood-fill of O's inner tongue inside the dark mouth outline
      // so the tongue stays natural pink/red while 100% of O's chin and lips recolor seamlessly!
      const tMinX = Math.round(1075 * sx);
      const tMaxX = Math.round(1112 * sx);
      const tMinY = Math.round(470 * sy);
      const tMaxY = Math.round(485 * sy);
      const tSeedX = Math.round(1094 * sx);
      const tSeedY = Math.round(478 * sy);
      const tongueSet = new Set<number>();
      const tQueue: Array<[number, number]> = [[tSeedX, tSeedY]];
      tongueSet.add(tSeedY * W + tSeedX);

      while (tQueue.length > 0) {
        const [tx, ty] = tQueue.shift()!;
        const neighbors: Array<[number, number]> = [
          [tx + 1, ty],
          [tx - 1, ty],
          [tx, ty + 1],
          [tx, ty - 1],
        ];
        for (const [nx, ny] of neighbors) {
          if (nx < tMinX || nx > tMaxX || ny < tMinY || ny > tMaxY) continue;
          const pIdx = ny * W + nx;
          if (tongueSet.has(pIdx)) continue;
          const bOff = pIdx * 4;
          const sum = basePixels[bOff] + basePixels[bOff + 1] + basePixels[bOff + 2];
          if (sum >= 195) {
            tongueSet.add(pIdx);
            tQueue.push([nx, ny]);
          }
        }
      }

      const ox0 = Math.round(935 * sx);
      const ox1 = Math.round(1245 * sx);
      const oy0 = Math.round(335 * sy);
      const oy1 = Math.round(632 * sy);
      const oPixels: PrecomputedPixel[] = [];
      const ORIG_O_HUE = 346 / 360;

      for (let y = oy0; y <= oy1; y++) {
        for (let x = ox0; x <= ox1; x++) {
          if (tongueSet.has(y * W + x)) continue;

          const offset = (y * W + x) * 4;
          const r = basePixels[offset];
          const g = basePixels[offset + 1];
          const b = basePixels[offset + 2];

          if (r <= g + 16) continue;
          const [h, s, l] = rgbToHsl(r, g, b);
          const isBerryPink = h >= 305 / 360 || h <= 24 / 360;
          if (!isBerryPink || s < 0.2 || l > 0.89) continue;

          let dh = h - ORIG_O_HUE;
          if (dh > 0.5) dh -= 1;
          if (dh < -0.5) dh += 1;

          const blend = Math.min(1, (s - 0.2) / 0.2) * Math.min(1, (0.89 - l) / 0.12);
          oPixels.push({ offset, dh, s, l, blend });
        }
      }

      resolve({
        width: W,
        height: H,
        basePixels,
        xPixels,
        oPixels,
      });
    };
    img.onerror = (err) => reject(err);
    img.src = srcUrl;
  });

  return masterCachePromise;
}

function buildThemedUrls(
  master: CachedMasterBackdrop,
  xHex: string,
  oHex: string
): ThemedBackdropUrls {
  const key = `${xHex.toLowerCase()}_${oHex.toLowerCase()}`;
  const existing = generatedCache.get(key);
  if (existing) return existing;

  const { width: W, height: H, basePixels, xPixels, oPixels } = master;
  const working = new Uint8ClampedArray(basePixels);

  const [targetXH, targetXS] = hexToHsl(xHex);
  const [targetOH, targetOS] = hexToHsl(oHex);

  // Recolor X Cartoon & Pedestal
  for (let i = 0; i < xPixels.length; i++) {
    const p = xPixels[i];
    const newH = targetXH + p.dh * 0.28;
    const newS = Math.min(1, Math.max(0.18, p.s * (0.65 + targetXS * 0.45)));
    const [nr, ng, nb] = hslToRgb(newH, newS, p.l);
    const w = p.blend;
    const off = p.offset;
    working[off] = Math.round(basePixels[off] * (1 - w) + nr * w);
    working[off + 1] = Math.round(basePixels[off + 1] * (1 - w) + ng * w);
    working[off + 2] = Math.round(basePixels[off + 2] * (1 - w) + nb * w);
  }

  // Recolor O Cartoon & Pedestal
  for (let i = 0; i < oPixels.length; i++) {
    const p = oPixels[i];
    const newH = targetOH + p.dh * 0.28;
    const newS = Math.min(1, Math.max(0.18, p.s * (0.65 + targetOS * 0.45)));
    const [nr, ng, nb] = hslToRgb(newH, newS, p.l);
    const w = p.blend;
    const off = p.offset;
    working[off] = Math.round(basePixels[off] * (1 - w) + nr * w);
    working[off + 1] = Math.round(basePixels[off + 1] * (1 - w) + ng * w);
    working[off + 2] = Math.round(basePixels[off + 2] * (1 - w) + nb * w);
  }

  // 1. Landscape / 16:9 Canvas (1376 x 768)
  const landCanvas = document.createElement('canvas');
  landCanvas.width = W;
  landCanvas.height = H;
  const landCtx = landCanvas.getContext('2d')!;
  landCtx.putImageData(new ImageData(working, W, H), 0, 0);
  const landscapeUrl = landCanvas.toDataURL('image/jpeg', 0.92);

  // 2. Portrait / Tall-Sky Expanded Canvas (1376 x 2100)
  // Seamlessly expands the sky & clouds all the way up to the NEXUS XO ARENA game title
  // while keeping the X & O cartoons and stone pedestal at exact 1:1 unstretched proportions!
  const PW = W;
  const PH = Math.round(H * 2.74); // ~2104px tall
  const portCanvas = document.createElement('canvas');
  portCanvas.width = PW;
  portCanvas.height = PH;
  const portCtx = portCanvas.getContext('2d')!;

  // Upper sky dome gradient (y = 0 .. 790) matching the exact painted sky hues
  const skyGrad = portCtx.createLinearGradient(0, 0, 0, Math.round(PH * 0.42));
  skyGrad.addColorStop(0, '#0673DC');
  skyGrad.addColorStop(0.55, '#128FEF');
  skyGrad.addColorStop(1, '#27A6F8');
  portCtx.fillStyle = skyGrad;
  portCtx.fillRect(0, 0, PW, Math.round(PH * 0.44));

  // Soft upper cloud banks on left and right edges so the expanded sky feels organically painted
  const leftCloudGrad = portCtx.createRadialGradient(
    PW * 0.06,
    PH * 0.24,
    PW * 0.02,
    PW * 0.08,
    PH * 0.24,
    PW * 0.34
  );
  leftCloudGrad.addColorStop(0, 'rgba(235, 248, 255, 0.55)');
  leftCloudGrad.addColorStop(0.6, 'rgba(180, 228, 255, 0.22)');
  leftCloudGrad.addColorStop(1, 'rgba(39, 166, 248, 0)');
  portCtx.fillStyle = leftCloudGrad;
  portCtx.fillRect(0, 0, PW * 0.48, PH * 0.44);

  const rightCloudGrad = portCtx.createRadialGradient(
    PW * 0.94,
    PH * 0.22,
    PW * 0.02,
    PW * 0.92,
    PH * 0.22,
    PW * 0.32
  );
  rightCloudGrad.addColorStop(0, 'rgba(235, 248, 255, 0.52)');
  rightCloudGrad.addColorStop(0.6, 'rgba(180, 228, 255, 0.2)');
  rightCloudGrad.addColorStop(1, 'rgba(39, 166, 248, 0)');
  portCtx.fillStyle = rightCloudGrad;
  portCtx.fillRect(PW * 0.52, 0, PW * 0.48, PH * 0.44);

  // Draw the upper sky/floating islands/castle band (srcY = 0..295) into dstY = 670..1045
  const skyBandTop = Math.round(PH * 0.32); // ~673
  const mascotStageTop = Math.round(PH * 0.5); // ~1052
  const srcSplitY = Math.round(H * 0.385); // ~296
  portCtx.drawImage(
    landCanvas,
    0,
    0,
    W,
    srcSplitY,
    0,
    skyBandTop,
    PW,
    mascotStageTop - skyBandTop
  );

  // Smoothly feather the top 68px of the skyBand into the upper sky dome so there is zero horizontal line
  const seamGrad = portCtx.createLinearGradient(0, skyBandTop - 4, 0, skyBandTop + 68);
  seamGrad.addColorStop(0, 'rgba(36, 162, 247, 1)');
  seamGrad.addColorStop(0.5, 'rgba(36, 162, 247, 0.45)');
  seamGrad.addColorStop(1, 'rgba(36, 162, 247, 0)');
  portCtx.fillStyle = seamGrad;
  portCtx.fillRect(0, skyBandTop - 4, PW, 74);

  // Draw the X & O Mascots, Stone Pedestal, and Leaves (srcY = 296..768) at EXACT 1:1 unstretched scale!
  const remainingSrcH = H - srcSplitY;
  portCtx.drawImage(
    landCanvas,
    0,
    srcSplitY,
    W,
    remainingSrcH,
    0,
    mascotStageTop,
    PW,
    remainingSrcH
  );

  // Fill below the stone pedestal (dstY = mascotStageTop + remainingSrcH .. PH) for the bottom dock area
  const stageBottomY = mascotStageTop + remainingSrcH;
  portCtx.drawImage(
    landCanvas,
    0,
    H - 48,
    W,
    48,
    0,
    stageBottomY - 2,
    PW,
    PH - stageBottomY + 4
  );
  const bottomShade = portCtx.createLinearGradient(0, stageBottomY - 10, 0, PH);
  bottomShade.addColorStop(0, 'rgba(7, 19, 43, 0)');
  bottomShade.addColorStop(0.35, 'rgba(7, 19, 43, 0.72)');
  bottomShade.addColorStop(1, 'rgba(5, 13, 31, 0.95)');
  portCtx.fillStyle = bottomShade;
  portCtx.fillRect(0, stageBottomY - 10, PW, PH - stageBottomY + 10);

  const portraitUrl = portCanvas.toDataURL('image/jpeg', 0.91);

  const result = { landscapeUrl, portraitUrl };
  generatedCache.set(key, result);
  return result;
}

export function useThemedArenaBackdrop(
  baseUrl: string,
  xHex: string,
  oHex: string
): ThemedBackdropUrls {
  const [urls, setUrls] = useState<ThemedBackdropUrls>({
    landscapeUrl: baseUrl,
    portraitUrl: baseUrl,
  });

  useEffect(() => {
    let cancelled = false;
    loadMasterBackdrop(baseUrl)
      .then((master) => {
        if (cancelled) return;
        const themed = buildThemedUrls(master, xHex, oHex);
        setUrls(themed);
      })
      .catch(() => {
        if (!cancelled) {
          setUrls({ landscapeUrl: baseUrl, portraitUrl: baseUrl });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [baseUrl, xHex, oHex]);

  return urls;
}
