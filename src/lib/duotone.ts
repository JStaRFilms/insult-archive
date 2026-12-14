import sharp, { type Metadata } from "sharp";

export const MAX_AVATAR_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB input cap
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "avif", "gif"]);

// 3-stop archival risograph red-and-bone duotone ramp
// Shadow: #240808 -> Midtone: #C22B24 -> Highlight: #F4EFE7
const SHADOW: [number, number, number] = [36, 8, 8];
const MIDTONE: [number, number, number] = [194, 43, 36];
const HIGHLIGHT: [number, number, number] = [244, 239, 231];

function lerp(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : n;
}

/**
 * Decodes an uploaded user photo safely, strips all metadata/EXIF,
 * smart-crops to 320x320 focusing on faces, applies the signature
 * oxblood -> thermal-vermilion -> bone-paper duotone treatment,
 * and re-encodes to a clean JPEG buffer.
 */
export async function processDuotoneAvatar(inputBuffer: Buffer): Promise<Buffer> {
  if (!inputBuffer || inputBuffer.byteLength === 0) {
    throw new Error("Image file is empty.");
  }
  if (inputBuffer.byteLength > MAX_AVATAR_UPLOAD_BYTES) {
    throw new Error("Image is too large (max 4 MB).");
  }

  let meta: Metadata;
  try {
    meta = await sharp(inputBuffer, { limitInputPixels: 25_000_000 }).metadata();
  } catch {
    throw new Error("Unsupported or corrupted image file.");
  }

  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
    throw new Error("Only JPG, PNG, WebP, or GIF photos are supported.");
  }

  const size = 320;
  const { data: grayPixels } = await sharp(inputBuffer, {
    limitInputPixels: 25_000_000,
    animated: false,
  })
    .rotate() // honors EXIF orientation before stripping metadata
    .resize(size, size, {
      fit: "cover",
      position: "attention", // keeps faces centered automatically
    })
    .grayscale()
    .normalise({ lower: 2, upper: 98 })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rgb = Buffer.allocUnsafe(size * size * 3);

  for (let i = 0; i < size * size; i++) {
    // Gentle S-curve contrast boost for crisp risograph print feel
    let l = grayPixels[i] / 255;
    l = Math.pow(l, 0.92);

    // Subtle deterministic paper grain
    const grain = ((((i * 2654435761) >>> 24) & 7) - 3) * 0.004;
    l = Math.max(0, Math.min(1, l + grain));

    let r: number;
    let g: number;
    let b: number;

    if (l < 0.48) {
      const t = l / 0.48;
      r = lerp(SHADOW[0], MIDTONE[0], t);
      g = lerp(SHADOW[1], MIDTONE[1], t);
      b = lerp(SHADOW[2], MIDTONE[2], t);
    } else {
      const t = (l - 0.48) / 0.52;
      r = lerp(MIDTONE[0], HIGHLIGHT[0], t);
      g = lerp(MIDTONE[1], HIGHLIGHT[1], t);
      b = lerp(MIDTONE[2], HIGHLIGHT[2], t);
    }

    const offset = i * 3;
    rgb[offset] = clampByte(r);
    rgb[offset + 1] = clampByte(g);
    rgb[offset + 2] = clampByte(b);
  }

  return sharp(rgb, {
    raw: { width: size, height: size, channels: 3 },
  })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}

// Local dev fallback when DATABASE_URL is absent
const globalForAvatars = globalThis as unknown as {
  __insultLocalAvatars?: Map<string, string>;
};
function getLocalAvatarMap(): Map<string, string> {
  if (!globalForAvatars.__insultLocalAvatars) {
    globalForAvatars.__insultLocalAvatars = new Map<string, string>();
  }
  return globalForAvatars.__insultLocalAvatars;
}

export function saveLocalAvatar(username: string, base64Jpeg: string): void {
  getLocalAvatarMap().set(username.toLowerCase(), base64Jpeg);
}

export function getLocalAvatar(username: string): string | null {
  return getLocalAvatarMap().get(username.toLowerCase()) || null;
}
