const REMOVE_BG_API_KEY = process.env.REMOVE_BG_API_KEY;
const REMOVE_BG_API_URL = 'https://api.remove.bg/v1.0/removebg';

export async function removeBackground(imageBuffer: Buffer): Promise<Buffer> {
  if (!REMOVE_BG_API_KEY) {
    throw new Error('REMOVE_BG_API_KEY is not configured');
  }

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(imageBuffer)], { type: 'image/png' });
  formData.append('image_file', blob, 'image.png');
  formData.append('size', 'auto');

  console.log('🧹 Sending to Remove.bg API...');

  const response = await fetch(REMOVE_BG_API_URL, {
    method: 'POST',
    headers: {
      'X-Api-Key': REMOVE_BG_API_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Remove.bg API failed: ${response.status} - ${errorText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const resultBuffer = Buffer.from(arrayBuffer);

  console.log(`✅ Remove.bg complete - Size: ${resultBuffer.length} bytes`);

  return resultBuffer;
}
