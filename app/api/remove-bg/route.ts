import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { deductCredits } from '@/lib/credits';
import { CREDITS_PER_EXTRACTION } from '@/lib/constants';
import { GeneratedImage } from '@/lib/models/GeneratedImage';
import { connectDB } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await currentUser();
    const email = user?.emailAddresses[0]?.emailAddress;

    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    const apiKey = process.env.REMOVE_BG_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key not configured' },
        { status: 500 }
      );
    }

    const removeBgFormData = new FormData();
    removeBgFormData.append('image_file', image);
    removeBgFormData.append('size', 'auto');

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: removeBgFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Remove.bg API error:', errorText);

      if (response.status === 403) {
        return NextResponse.json(
          { error: 'Invalid API key or insufficient credits' },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { error: 'Failed to process image' },
        { status: response.status }
      );
    }

    const blob = await response.blob();
    const buffer = await blob.arrayBuffer();

    const result = await deductCredits(
      userId,
      CREDITS_PER_EXTRACTION,
      'Background removal',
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

    const fileName = `${Date.now()}-${image.name.replace(/\.[^/.]+$/, '')}.png`;
    const imageUrl = `/results/${fileName}`;

    await GeneratedImage.create({
      userId,
      resultImageUrl: imageUrl,
      fileName,
      fileSize: buffer.byteLength,
      creditsUsed: CREDITS_PER_EXTRACTION,
      transactionId: result.transactionId,
      status: 'completed',
    });

    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'image/png',
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'X-Credits-Remaining': result.balance.toString(),
      },
    });
  } catch (error) {
    console.error('Error in remove-bg API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
