import { useState, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { FiCamera, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ScanPage() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const router = useRouter();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startScanning = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setScanning(true);
      }
    } catch (error) {
      toast.error('Camera access denied');
      console.error('Camera error:', error);
    }
  };

  const stopScanning = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      setScanning(false);
    }
  };

  const handleScan = (data) => {
    if (data) {
      setResult(data);
      stopScanning();
      // Navigate to verification result
      router.push(`/verify/${encodeURIComponent(data)}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <Head>
        <title>Scan QR Code - Product Verification</title>
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-white">Scan QR Code</h1>
            <button
              onClick={() => router.back()}
              className="text-white hover:text-gray-300"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-xl overflow-hidden">
            {!scanning ? (
              <div className="p-12 text-center">
                <FiCamera className="w-24 h-24 text-gray-400 mx-auto mb-6" />
                <h2 className="text-xl font-semibold mb-4">
                  Ready to Scan
                </h2>
                <p className="text-gray-600 mb-8">
                  Position the QR code within the camera frame
                </p>
                <button
                  onClick={startScanning}
                  className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition"
                >
                  Start Camera
                </button>
              </div>
            ) : (
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full"
                />
                <canvas ref={canvasRef} className="hidden" />

                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 border-4 border-green-500 rounded-lg"></div>
                </div>

                <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                  <button
                    onClick={stopScanning}
                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 bg-gray-800 p-4 rounded-lg">
            <p className="text-white text-sm text-center">
              Point your camera at the QR code on the product packaging
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
