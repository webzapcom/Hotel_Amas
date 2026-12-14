import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';
import { isAdminAuthenticated } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Selecciona un archivo de imagen.' }, { status: 400 });
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: 'Formato no permitido. Usa JPG, PNG, WebP o AVIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'La imagen supera el máximo permitido de 8 MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const inputBuffer = Buffer.from(arrayBuffer);

    // Auto-orient EXIF, resize, compress to crisp WebP
    const isVercel = process.env.VERCEL === '1';
    const optimized = await sharp(inputBuffer)
      .rotate()
      .resize({ width: isVercel ? 1200 : 1600, withoutEnlargement: true })
      .webp({ quality: isVercel ? 78 : 82 })
      .toBuffer();

    // On Vercel serverless (read-only public/), return an optimized WebP data URL
    if (isVercel) {
      const dataUrl = `data:image/webp;base64,${optimized.toString('base64')}`;
      return NextResponse.json({
        url: dataUrl,
        sizeKb: Math.round(optimized.byteLength / 1024),
      });
    }

    const safeBase = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'evento';

    const filename = `${Date.now()}-${safeBase}.webp`;
    const uploadDir = path.join(process.cwd(), 'public', 'images', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), optimized);

    return NextResponse.json({
      url: `/images/uploads/${filename}`,
      sizeKb: Math.round(optimized.byteLength / 1024),
    });
  } catch (err) {
    console.error('Admin image upload error:', err);
    return NextResponse.json(
      { error: 'No se pudo procesar y subir la imagen.' },
      { status: 500 }
    );
  }
}
