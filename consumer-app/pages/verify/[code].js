import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import {
  FiCheckCircle,
  FiXCircle,
  FiAlertTriangle,
  FiMapPin,
  FiCalendar,
  FiPackage,
} from 'react-icons/fi';
import axios from 'axios';

export default function VerifyPage() {
  const router = useRouter();
  const { code } = router.query;
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (code) {
      verifyProduct();
    }
  }, [code]);

  const verifyProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/verify/qr`,
        { qrData: code }
      );

      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Verifying product...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-lg shadow-lg max-w-md text-center">
          <FiXCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Verification Failed</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const isAuthentic = result?.isAuthentic;
  const product = result?.product;
  const security = result?.security;

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>
          {isAuthentic ? 'Authentic Product' : 'Verification Result'}
        </title>
      </Head>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Verification Result Header */}
        <div
          className={`${
            isAuthentic ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
          } border-2 rounded-lg p-8 mb-6`}
        >
          <div className="flex items-center justify-center mb-4">
            {isAuthentic ? (
              <FiCheckCircle className="w-20 h-20 text-green-600" />
            ) : (
              <FiXCircle className="w-20 h-20 text-red-600" />
            )}
          </div>
          <h1
            className={`text-3xl font-bold text-center mb-2 ${
              isAuthentic ? 'text-green-800' : 'text-red-800'
            }`}
          >
            {isAuthentic ? 'Authentic Product' : 'Product Not Verified'}
          </h1>
          <p className="text-center text-gray-700">
            {isAuthentic
              ? 'This product is genuine and verified on blockchain'
              : 'Unable to verify this product. It may be counterfeit.'}
          </p>
        </div>

        {/* Security Score */}
        {security && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Security Analysis</h2>
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-700">Trust Level:</span>
              <span
                className={`px-4 py-1 rounded-full font-semibold ${
                  security.trustLevel === 'very-high'
                    ? 'bg-green-100 text-green-800'
                    : security.trustLevel === 'high'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {security.trustLevel?.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Risk Score:</span>
              <span className="text-2xl font-bold">{security.riskScore}/100</span>
            </div>
            {security.hasAnomalies && (
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
                <div className="flex items-center gap-2 text-yellow-800">
                  <FiAlertTriangle />
                  <span className="font-semibold">
                    {security.anomalies.length} anomal{security.anomalies.length > 1 ? 'ies' : 'y'} detected
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Product Details */}
        {product && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Product Details</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <FiPackage className="w-5 h-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-gray-600 text-sm">Product Name</p>
                  <p className="font-semibold">{product.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiCalendar className="w-5 h-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-gray-600 text-sm">Manufactured Date</p>
                  <p className="font-semibold">
                    {new Date(product.manufacturedDate).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiMapPin className="w-5 h-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-gray-600 text-sm">Origin</p>
                  <p className="font-semibold">{product.originCountry}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiPackage className="w-5 h-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-gray-600 text-sm">Batch Number</p>
                  <p className="font-semibold">{product.batchNumber}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiPackage className="w-5 h-5 text-gray-500 mt-1" />
                <div>
                  <p className="text-gray-600 text-sm">Manufacturer</p>
                  <p className="font-semibold">{product.manufacturer?.name}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Supply Chain Journey */}
        {result?.history?.transfers && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Supply Chain Journey</h2>
            <div className="space-y-4">
              {result.history.transfers.map((transfer, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                    {index < result.history.transfers.length - 1 && (
                      <div className="w-0.5 h-full bg-green-200 my-1"></div>
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-semibold">{transfer.location}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(transfer.timestamp).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">{transfer.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push('/')}
            className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700"
          >
            Scan Another Product
          </button>
        </div>
      </div>
    </div>
  );
}
