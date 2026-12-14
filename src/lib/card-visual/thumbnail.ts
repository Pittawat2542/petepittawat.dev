import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

export async function thumbnail(source: URL) {
  const bytes = await sharp(fileURLToPath(source)).resize(800).webp({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
}
