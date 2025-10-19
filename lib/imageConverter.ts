import sharp from 'sharp';

export type ImageFormat = 'png' | 'jpg' | 'webp' | 'svg' | 'avif';

export async function ensureTransparency(inputBuffer: Buffer): Promise<Buffer> {
  try {
    const image = sharp(inputBuffer);
    const metadata = await image.metadata();

    if (!metadata.hasAlpha) {
      console.log('⚠️ Image has no alpha channel, adding transparency...');
      return await image
        .ensureAlpha()
        .png()
        .toBuffer();
    }

    return inputBuffer;
  } catch (error) {
    console.error('Error ensuring transparency:', error);
    return inputBuffer;
  }
}

export interface ConversionOptions {
  format: ImageFormat;
  quality?: number;
}

export async function convertImage(
  inputBuffer: Buffer,
  options: ConversionOptions
): Promise<{ buffer: Buffer; mimeType: string; extension: string }> {
  const { format, quality = 90 } = options;

  let sharpInstance = sharp(inputBuffer);

  switch (format) {
    case 'png':
      sharpInstance = sharpInstance.png({ quality, compressionLevel: 9 });
      return {
        buffer: await sharpInstance.toBuffer(),
        mimeType: 'image/png',
        extension: 'png',
      };

    case 'jpg':
      sharpInstance = sharpInstance.flatten({ background: { r: 255, g: 255, b: 255 } }).jpeg({ quality });
      return {
        buffer: await sharpInstance.toBuffer(),
        mimeType: 'image/jpeg',
        extension: 'jpg',
      };

    case 'webp':
      sharpInstance = sharpInstance.webp({ quality });
      return {
        buffer: await sharpInstance.toBuffer(),
        mimeType: 'image/webp',
        extension: 'webp',
      };

    case 'avif':
      sharpInstance = sharpInstance.avif({ quality });
      return {
        buffer: await sharpInstance.toBuffer(),
        mimeType: 'image/avif',
        extension: 'avif',
      };

    case 'svg':
      const pngBuffer = await sharp(inputBuffer).png().toBuffer();
      const base64 = pngBuffer.toString('base64');
      const metadata = await sharp(inputBuffer).metadata();

      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${metadata.width}" height="${metadata.height}" viewBox="0 0 ${metadata.width} ${metadata.height}">
  <image width="${metadata.width}" height="${metadata.height}"
         xlink:href="data:image/png;base64,${base64}"/>
</svg>`;

      return {
        buffer: Buffer.from(svg, 'utf-8'),
        mimeType: 'image/svg+xml',
        extension: 'svg',
      };

    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

export const SUPPORTED_FORMATS = [
  { id: 'png', name: 'PNG', description: 'Best for transparency', supportsAlpha: true },
  { id: 'webp', name: 'WebP', description: 'Modern format, smaller size', supportsAlpha: true },
  { id: 'jpg', name: 'JPEG', description: 'Smaller size, no transparency', supportsAlpha: false },
  { id: 'avif', name: 'AVIF', description: 'Smallest size, newest format', supportsAlpha: true },
  { id: 'svg', name: 'SVG', description: 'Vector format (embedded PNG)', supportsAlpha: true },
] as const;
