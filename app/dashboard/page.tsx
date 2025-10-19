'use client';

import { useState, useCallback, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import Image from 'next/image';
import ImageUpload from '../components/ImageUpload';
import ImageCropper from '../components/ImageCropper';
import ResultPreview from '../components/ResultPreview';
import CreditsDisplay from './components/CreditsDisplay';
import PricingModal from './components/PricingModal';

export default function Dashboard() {
  const { user } = useUser();
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<Blob | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [credits, setCredits] = useState<number>(0);
  const [showPricing, setShowPricing] = useState(false);

  useEffect(() => {
    fetchCredits();
  }, []);

  const fetchCredits = async () => {
    try {
      const response = await fetch('/api/credits');
      const data = await response.json();
      setCredits(data.credits);
    } catch (err) {
      console.error('Failed to fetch credits:', err);
    }
  };

  const handleImageUpload = useCallback((imageUrl: string) => {
    setUploadedImage(imageUrl);
    setCroppedImage(null);
    setResultImage(null);
    setError(null);
  }, []);

  const handleCropComplete = useCallback((blob: Blob, mode: string, enhance: boolean, format: string) => {
    setCroppedImage(blob);
  }, []);

  const handleExtractDesign = useCallback(async (mode: string, enhance: boolean, format: string) => {
    if (!croppedImage) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('image', croppedImage, 'cropped-image.png');
      formData.append('mode', mode);
      formData.append('enhance', enhance.toString());
      formData.append('format', format);

      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();

        if (response.status === 402) {
          setError('Insufficient credits. Please purchase more credits to continue.');
          setShowPricing(true);
          return;
        }

        throw new Error(errorData.error || 'Extraction failed');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setResultImage(url);

      await fetchCredits();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed, please try again.');
    } finally {
      setLoading(false);
    }
  }, [croppedImage]);

  const handleReset = useCallback(() => {
    setUploadedImage(null);
    setCroppedImage(null);
    setResultImage(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-3">
              <Image src="/assets/logo.png" alt="Logo Extractor" width={150} height={50} className="object-contain" />
              {/* <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Logo Extractor
              </span> */}
            </Link>
            <div className="flex items-center gap-4">
              <CreditsDisplay credits={credits} onBuyCredits={() => setShowPricing(true)} />
              <UserButton />
            </div>
          </div>
        </div>
      </nav>

      <main className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!
            </h1>
            <p className="text-lg text-gray-600">
              Upload an image, crop the design, and extract it with a transparent background
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start justify-between">
              <p className="text-red-800">{error}</p>
              <button
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}

          {!uploadedImage && (
            <ImageUpload onImageUpload={handleImageUpload} />
          )}

          {uploadedImage && !resultImage && (
            <ImageCropper
              image={uploadedImage}
              onCropComplete={handleCropComplete}
              onExtract={handleExtractDesign}
              onReset={handleReset}
              loading={loading}
            />
          )}

          {resultImage && (
            <ResultPreview
              imageUrl={resultImage}
              onReset={handleReset}
            />
          )}
        </div>
      </main>

      {showPricing && (
        <PricingModal
          onClose={() => setShowPricing(false)}
          onSuccess={fetchCredits}
        />
      )}
    </div>
  );
}
