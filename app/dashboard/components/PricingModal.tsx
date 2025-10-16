'use client';

import { useState, useEffect } from 'react';
import { CREDIT_PACKAGES } from '@/lib/constants';

interface PricingModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

declare global {
  interface Window {
    paypal?: any;
  }
}

export default function PricingModal({ onClose, onSuccess }: PricingModalProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

    if (!clientId) {
      setError('PayPal Client ID not configured');
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD`;
    script.async = true;
    script.onload = () => {
      setSdkLoaded(true);
    };
    script.onerror = () => {
      setError('Failed to load PayPal SDK');
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!sdkLoaded || !selectedPackage || !window.paypal) return;

    const container = document.getElementById(`paypal-button-${selectedPackage}`);
    if (!container || container.children.length > 0) return;

    const packageInfo = CREDIT_PACKAGES.find((pkg) => pkg.id === selectedPackage);
    if (!packageInfo) return;

    window.paypal
      .Buttons({
        createOrder: async () => {
          const response = await fetch('/api/paypal/create-order', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ packageId: selectedPackage }),
          });

          if (!response.ok) {
            throw new Error('Failed to create order');
          }

          const data = await response.json();
          return data.orderId;
        },
        onApprove: async (data: any) => {
          setLoading(true);
          try {
            const response = await fetch('/api/paypal/capture-order', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                orderId: data.orderID,
                packageId: selectedPackage
              }),
            });

            if (!response.ok) {
              throw new Error('Failed to complete payment');
            }

            const result = await response.json();
            alert(`Success! ${result.creditsAdded} credits added to your account.`);
            onSuccess();
            onClose();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Payment failed');
          } finally {
            setLoading(false);
          }
        },
        onError: (err: any) => {
          console.error('PayPal error:', err);
          setError('Payment failed. Please try again.');
          setLoading(false);
        },
        onCancel: () => {
          setSelectedPackage(null);
        },
      })
      .render(`#paypal-button-${selectedPackage}`);
  }, [sdkLoaded, selectedPackage, onSuccess, onClose]);

  const handleSelectPackage = (packageId: string) => {
    setError(null);
    setSelectedPackage(packageId);
  };

  if (!sdkLoaded) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700">Loading payment options...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Buy Credits</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800">{error}</p>
            </div>
          )}

          {selectedPackage ? (
            <div className="max-w-md mx-auto">
              <button
                onClick={() => setSelectedPackage(null)}
                className="mb-4 text-blue-600 hover:text-blue-700 flex items-center"
              >
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to packages
              </button>
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold mb-2">
                  {CREDIT_PACKAGES.find((pkg) => pkg.id === selectedPackage)?.name}
                </h3>
                <p className="text-3xl font-bold text-gray-900">
                  ${CREDIT_PACKAGES.find((pkg) => pkg.id === selectedPackage)?.price}
                </p>
                <p className="text-gray-600">
                  {CREDIT_PACKAGES.find((pkg) => pkg.id === selectedPackage)?.credits} credits
                </p>
              </div>
              <div id={`paypal-button-${selectedPackage}`} className="min-h-[150px]"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {CREDIT_PACKAGES.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`bg-white rounded-xl shadow-lg p-6 border-2 transition-all ${
                    pkg.badge
                      ? 'border-blue-300 bg-gradient-to-br from-blue-50 to-indigo-50'
                      : 'border-gray-200 hover:border-blue-200'
                  }`}
                >
                  {pkg.badge && (
                    <div className="mb-3">
                      <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold">
                        {pkg.badge}
                      </span>
                    </div>
                  )}
                  <h3 className="text-xl font-bold mb-2">{pkg.name}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900">${pkg.price}</span>
                    <span className="text-gray-600 ml-2">/ {pkg.credits} credits</span>
                  </div>
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      {pkg.credits} design extractions
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      High-quality PNG output
                    </li>
                    <li className="flex items-center text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/>
                      </svg>
                      Credits never expire
                    </li>
                  </ul>
                  <button
                    onClick={() => handleSelectPackage(pkg.id)}
                    disabled={loading}
                    className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                      pkg.badge
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    Buy Now
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700 text-center">
              💳 Secure payment powered by PayPal • Credits never expire
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
