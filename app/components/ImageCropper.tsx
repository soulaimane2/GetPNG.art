import { useState, useCallback, useRef } from 'react';
import { Cropper, CropperRef } from 'react-advanced-cropper';
import 'react-advanced-cropper/dist/style.css';
import ExtractionModeSelector from './ExtractionModeSelector';

interface ImageCropperProps {
  image: string;
  onCropComplete: (blob: Blob, mode: string, enhance: boolean, format: string) => void;
  onExtract: (mode: string, enhance: boolean, format: string) => void;
  onReset: () => void;
  loading: boolean;
}

async function getCroppedImg(
  canvas: HTMLCanvasElement | null,
  maxWidth: number = 1024
): Promise<Blob> {
  if (!canvas) {
    throw new Error('No canvas available');
  }

  let width = canvas.width;
  let height = canvas.height;

  if (width > maxWidth) {
    height = (height * maxWidth) / width;
    width = maxWidth;
  }

  if (width === canvas.width && height === canvas.height) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas is empty'));
        }
      }, 'image/png');
    });
  }

  const resizedCanvas = document.createElement('canvas');
  const ctx = resizedCanvas.getContext('2d');

  if (!ctx) {
    throw new Error('Could not get canvas context');
  }

  resizedCanvas.width = width;
  resizedCanvas.height = height;

  ctx.drawImage(canvas, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    resizedCanvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Canvas is empty'));
      }
    }, 'image/png');
  });
}

export default function ImageCropper({
  image,
  onCropComplete,
  onExtract,
  onReset,
  loading,
}: ImageCropperProps) {
  const cropperRef = useRef<CropperRef>(null);
  const [extractionMode, setExtractionMode] = useState('AUTO');
  const [enhanceQuality, setEnhanceQuality] = useState(true);
  const [outputFormat, setOutputFormat] = useState('png');

  const handleCropAndExtract = useCallback(async () => {
    if (!cropperRef.current) return;

    try {
      const canvas = cropperRef.current.getCanvas();
      const croppedBlob = await getCroppedImg(canvas);
      onCropComplete(croppedBlob, extractionMode, enhanceQuality, outputFormat);
      onExtract(extractionMode, enhanceQuality, outputFormat);
    } catch (e) {
      console.error('Failed to crop image:', e);
    }
  }, [extractionMode, enhanceQuality, outputFormat, onCropComplete, onExtract]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Crop & Extract Your Design
        </h2>
        <p className="text-gray-600">
          Drag corners and edges to resize freely, drag center to move
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
            <Cropper
              ref={cropperRef}
              src={image}
              className="h-full w-full"
              stencilProps={{
                movable: true,
                resizable: true,
                lines: true,
                handlers: true,
              }}
              backgroundWrapperProps={{
                scaleImage: true,
                moveImage: true,
              }}
            />
          </div>

          <div className="mt-4 text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <span className="font-semibold text-blue-700">💡 Controls:</span>
            <ul className="mt-2 space-y-1 ml-4 list-disc">
              <li>Drag corners/edges to resize crop area</li>
              <li>Drag center to move crop area</li>
              <li>Scroll or pinch to zoom image</li>
            </ul>
          </div>
        </div>

        <ExtractionModeSelector
          selectedMode={extractionMode}
          onModeChange={setExtractionMode}
          enhanceQuality={enhanceQuality}
          onEnhanceChange={setEnhanceQuality}
          selectedFormat={outputFormat}
          onFormatChange={setOutputFormat}
        />
      </div>

      <div className="flex gap-4">
        <button
          onClick={onReset}
          className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          disabled={loading}
        >
          Cancel
        </button>
        <button
          onClick={handleCropAndExtract}
          disabled={loading}
          className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-lg"
        >
          {loading ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Extracting with AI...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Extract Design
            </>
          )}
        </button>
      </div>
    </div>
  );
}
