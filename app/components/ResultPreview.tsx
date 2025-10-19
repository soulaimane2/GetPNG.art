'use client';

import Image from 'next/image';

interface ResultPreviewProps {
  imageUrl: string;
  onReset: () => void;
}

export default function ResultPreview({ imageUrl, onReset }: ResultPreviewProps) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = 'design-transparent.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Your Transparent Design
        </h2>
        <p className="text-gray-600">
          Design Extracted successfully!
        </p>
      </div>

      <div className="relative mb-6 rounded-lg overflow-hidden bg-gray-100 bg-[linear-gradient(45deg,#f3f4f6_25%,transparent_25%,transparent_75%,#f3f4f6_75%,#f3f4f6),linear-gradient(45deg,#f3f4f6_25%,transparent_25%,transparent_75%,#f3f4f6_75%,#f3f4f6)] bg-[length:20px_20px] bg-[position:0_0,10px_10px]">
        <div className="p-8 flex items-center justify-center min-h-[400px]">
          <Image
            src={imageUrl}
            alt="Transparent design"
            className="max-w-full max-h-[500px] object-contain"
            width={500}
            height={500}
            unoptimized
          />
        </div>
      </div>

      <div className="flex gap-4">
        <button
          onClick={onReset}
          className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          Extract Another
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download PNG
        </button>
      </div>
    </div>
  );
}
