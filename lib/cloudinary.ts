import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;

export const EXTRACTION_MODES = {
  LOGO: {
    id: 'logo',
    name: 'Logo Extraction',
    description: 'Best for extracting logos from products',
    prompt: 'logo',
    transformations: [
      { effect: 'background_removal:fineedges_y' },
      // { effect: 'improve' },
      // { effect: 'contrast:50' },
      // { effect: 'brightness:10' },
    ],
  },
  DESIGN: {
    id: 'design',
    name: 'Design Extraction',
    description: 'Best for extracting designs from clothing',
    prompt: 'design on clothing',
    transformations: [
      // { effect: "trim" },
      // { effect: "contrast:100" },
      // { effect: "brightness:-10" },
      // { effect: "sharpen:100" },
      { effect: "background_removal:fineedges_y" },
      // { effect: "trim" },
      // { effect: 'auto_color' },
      // { effect: "make_transparenat:50" },  // softens leftover white halo
      // { effect: "contrast:-50" },
      // { effect: "sharpen:-50" },
    ],
  },
  GRAPHIC: {
    id: 'graphic',
    name: 'Graphic Extraction',
    description: 'Best for colorful graphics and art',
    prompt: 'graphic',
    transformations: [
      { effect: 'background_removal:fineedges_y' },
      // { effect: 'vibrance:50' },
      // { effect: 'brightness:20' },
      // { effect: 'contrast:70' },
      // { effect: 'sharpen:120' },
      // { effect: 'improve' },
      // { effect: 'auto_color' },
    ],
  },
  AUTO: {
    id: 'auto',
    name: 'Smart Auto',
    description: 'AI decides the best extraction method',
    prompt: 'main subject',
    transformations: [
      { effect: 'background_removal:fineedges_y' },
      // { effect: 'improve' },
      // { effect: 'brightness:10' },
      // { effect: 'contrast:40' },
      // { effect: 'sharpen:80' },
    ],
  },
} as const;

export type ExtractionMode = keyof typeof EXTRACTION_MODES;

export function getOptimizedTransformations(mode: ExtractionMode, enhanceQuality: boolean = true) {
  const baseTransformations = EXTRACTION_MODES[mode].transformations;

  if (!enhanceQuality) {
    return baseTransformations.filter(t =>
      !t.effect.includes('improve') &&
      !t.effect.includes('sharpen')
    );
  }

  return baseTransformations;
}

export async function uploadToCloudinary(
  imageBuffer: Buffer,
  folder: string = 'logo-extractor'
): Promise<{ public_id: string; secure_url: string; resource_type: string }> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        quality: 'auto:best',
        fetch_format: 'auto',
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result) {
          resolve({
            public_id: result.public_id,
            secure_url: result.secure_url,
            resource_type: result.resource_type,
          });
        } else {
          reject(new Error('Upload failed'));
        }
      }
    );

    uploadStream.end(imageBuffer);
  });
}

export function getTransformedUrl(
  publicId: string,
  mode: ExtractionMode,
  enhanceQuality: boolean = true
): string {
  const transformations = getOptimizedTransformations(mode, enhanceQuality);

  return cloudinary.url(publicId, {
    transformation: transformations,
    format: 'png',
    quality: 'auto:best',
  });
}

export async function extractAndEnhance(
  publicId: string,
  mode: ExtractionMode,
  enhanceQuality: boolean = true
): Promise<Buffer> {
  const url = getTransformedUrl(publicId, mode, enhanceQuality);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Cloudinary transformation failed: ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function removeBackgroundOnly(
  publicId: string,
  mode: ExtractionMode = 'AUTO',
  enhance: boolean = true
): Promise<Buffer> {
  const modeTransformations = {
    LOGO: [
      { effect: 'background_removal' },
      { effect: 'improve' },
      { effect: 'contrast:50' },
      { effect: 'brightness:10' },
    ],
    DESIGN: [
      { effect: 'background_removal' },
      { effect: 'improve:indoor' },
      { effect: 'brightness:15' },
      { effect: 'contrast:60' },
      { effect: 'sharpen:100' },
      { effect: 'auto_color' },
    ],
    GRAPHIC: [
      { effect: 'background_removal' },
      { effect: 'vibrance:50' },
      { effect: 'brightness:20' },
      { effect: 'contrast:70' },
      { effect: 'sharpen:120' },
      { effect: 'improve' },
      { effect: 'auto_color' },
    ],
    AUTO: [
      { effect: 'background_removal' },
      { effect: 'improve' },
      { effect: 'brightness:10' },
      { effect: 'contrast:40' },
      { effect: 'sharpen:80' },
    ],
  };

  let transformations = modeTransformations[mode] || modeTransformations.AUTO;

  if (!enhance) {
    transformations = transformations.filter(t =>
      !t.effect.includes('improve') &&
      !t.effect.includes('sharpen') &&
      !t.effect.includes('vibrance')
    );
  }

  const url = cloudinary.url(publicId, {
    transformation: transformations,
    format: 'png',
    quality: 'auto:best',
  });

  console.log(`🧹 Cloudinary processing with ${transformations.length} transformations`);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Cloudinary transformation failed: ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
