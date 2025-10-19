const NANO_API_KEY = process.env.NANO_API_KEY;
const MODEL_ID = 'gemini-2.5-flash-image';
const API_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_ID}:streamGenerateContent`;

export async function extractDesignWithNano(
  imageBuffer: Buffer,
  mode: string
): Promise<Buffer> {
  if (!NANO_API_KEY) {
    throw new Error('NANO_API_KEY is not configured');
  }

  const base64Image = imageBuffer.toString('base64');
  const mimeType = 'image/png';

  const prompt = getPromptForMode(mode);

  const requestBody = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `${prompt} !IMPORTANT: KEEP THE BACKGROUND AS THE SAME AS THE ORIGINAL WITH MORE CONTRAST SO IT'S EASIER TO BACKGROUND REMOVE!`,
          },
          {
            inlineData: {
              mimeType,
              data: base64Image,
            },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['IMAGE'],
    },
  };

  const response = await fetch(`${API_ENDPOINT}?key=${NANO_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Nano API failed: ${response.status} - ${errorText}`);
  }

  const data = await response.text();

  console.log('📦 Nano response preview:', data.substring(0, 500));

  const imageData = parseNanoResponse(data);

  return Buffer.from(imageData, 'base64');
}

function getPromptForMode(mode: string): string {
  const prompts: Record<string, string> = {
    LOGO: 'Extract the logo from this image and place it on a solid white background if the logo is dark/colorful, or a solid black background if the logo is light/white. Make sure the background is a single solid color for easy removal later.',

    DESIGN: 'Extract the design or graphic from this clothing item and place it on a plain solid background. Use white background if the design has dark colors, or black background if the design is light colored. The background must be a uniform solid color.',

    GRAPHIC: 'Extract the graphic design from this image and place it centered on a solid color background. Choose white background for dark graphics, or black background for light graphics. Make the background completely uniform and solid.',

    AUTO: 'Extract the main design element from this image and place it on a plain solid background that contrasts with the design. Use white for dark designs or black for light designs. Ensure the background is a single uniform color for clean removal.',
  };

  return prompts[mode] || prompts.AUTO;
}

function parseNanoResponse(streamResponse: string): string {
  try {
    const parsed = JSON.parse(streamResponse);

    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item.candidates?.[0]?.content?.parts) {
          for (const part of item.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              console.log('✅ Found image data in array response');
              return part.inlineData.data;
            }
          }
        }
      }
    } else if (parsed.candidates?.[0]?.content?.parts) {
      for (const part of parsed.candidates[0].content.parts) {
        if (part.inlineData?.data) {
          console.log('✅ Found image data in object response');
          return part.inlineData.data;
        }
      }
    }
  } catch (e) {
    console.error('JSON parse error:', e);
  }

  const lines = streamResponse.split('\n').filter(line => line.trim());
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const jsonStr = line.substring(6);
      if (jsonStr === '[DONE]') continue;

      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.candidates?.[0]?.content?.parts) {
          for (const part of parsed.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              console.log('✅ Found image data in stream response');
              return part.inlineData.data;
            }
          }
        }
      } catch (e) {
        continue;
      }
    }
  }

  console.error('❌ Failed to find image data. Response length:', streamResponse.length);
  throw new Error('No image data found in Nano response');
}
