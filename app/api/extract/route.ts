import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { deductCredits } from '@/lib/credits';
import { CREDITS_PER_EXTRACTION } from '@/lib/constants';
import { GeneratedImage } from '@/lib/models/GeneratedImage';
import { connectDB } from '@/lib/db';
import { extractDesignWithNano } from '@/lib/nano';
import { convertImage, ImageFormat, ensureTransparency } from '@/lib/imageConverter';
import { removeBackground } from '@/lib/removebg';

type ExtractionMode = 'LOGO' | 'DESIGN' | 'GRAPHIC' | 'AUTO';

const EXTRACTION_MODES = {
  LOGO: { name: 'Logo Extraction' },
  DESIGN: { name: 'Design Extraction' },
  GRAPHIC: { name: 'Graphic Extraction' },
  AUTO: { name: 'Smart Auto' },
};

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readFormData(request: NextRequest) {
  const formData = await request.formData();
  const image = formData.get('image') as File;
  const mode = (formData.get('mode') as ExtractionMode) || 'AUTO';
  const format = (formData.get('format') as ImageFormat) || 'png';

  if (!image) {
    throw new Error('No image provided');
  }

  const buffer = Buffer.from(await image.arrayBuffer());
  return { buffer, mode, format, fileName: image.name };
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    const email = user?.emailAddresses[0]?.emailAddress;

    const { buffer, mode, format, fileName } = await readFormData(request);

    console.log(`🎨 Processing extraction with Nano AI - Mode: ${mode}, Format: ${format}`);

    const nanoResult = await extractDesignWithNano(buffer, mode);
    console.log(`✨ Nano extraction complete (with solid background) - Size: ${nanoResult.length} bytes`);

    let extractedBuffer: Buffer;
    try {
      extractedBuffer = await removeBackground(nanoResult);
      console.log(`🧹 Remove.bg processing complete - Size: ${extractedBuffer.length} bytes`);
    } catch (error) {
      console.warn('⚠️ Remove.bg failed, using Nano result as fallback:', error);
      extractedBuffer = nanoResult;
    }

    extractedBuffer = await ensureTransparency(extractedBuffer);
    console.log(`🔍 Verified transparency`);

    const converted = await convertImage(extractedBuffer, { format, quality: 90 });
    console.log(`🔄 Converted to ${format.toUpperCase()} - Size: ${converted.buffer.length} bytes`);

    const result = await deductCredits(
      userId,
      CREDITS_PER_EXTRACTION,
      `AI Extraction (${EXTRACTION_MODES[mode].name})`,
      undefined,
      email
    );

    if (!result.success) {
      return NextResponse.json(
        { error: 'Insufficient credits' },
        { status: 402 }
      );
    }

    await connectDB();

    const outputFileName = `${Date.now()}-${fileName.replace(/\.[^/.]+$/, '')}-extracted.${converted.extension}`;

    await GeneratedImage.create({
      userId,
      resultImageUrl: `/results/${outputFileName}`,
      fileName: outputFileName,
      fileSize: converted.buffer.length,
      creditsUsed: CREDITS_PER_EXTRACTION,
      transactionId: result.transactionId,
      status: 'completed',
      metadata: {
        extractionMode: mode,
        aiProvider: 'nano',
        outputFormat: format,
      },
    });

    return new NextResponse(new Uint8Array(converted.buffer), {
      headers: {
        'Content-Type': converted.mimeType,
        'Content-Disposition': `attachment; filename="${outputFileName}"`,
        'X-Credits-Remaining': result.balance.toString(),
        'X-Extraction-Mode': mode,
        'X-AI-Provider': 'nano',
      },
    });
  } catch (error: any) {
    console.error('❌ Extraction error:', error);

    const isRateLimitError = error?.http_code === 423 || error?.http_code === 420;
    const errorMessage = isRateLimitError
      ? 'AI is processing your image. Please try again in a few seconds.'
      : error?.message || 'Extraction failed';

    return NextResponse.json(
      {
        error: errorMessage,
        retry: isRateLimitError,
      },
      { status: isRateLimitError ? 423 : 500 }
    );
  }
}
