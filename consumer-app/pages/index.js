import { useState } from 'react';
import Head from 'head';
import Link from 'next/link';
import { FiCamera, FiShield, FiCheckCircle, FiSearch } from 'react-icons/fi';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <Head>
        <title>Product Verification - Supply Chain Tracker</title>
      </Head>

      <main className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <FiShield className="w-20 h-20 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Verify Product Authenticity
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Scan QR code to check if your product is genuine
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <Link
            href="/scan"
            className="block w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 transition mb-4 flex items-center justify-center gap-2"
          >
            <FiCamera className="w-6 h-6" />
            <span className="text-lg font-semibold">Scan QR Code</span>
          </Link>

          <Link
            href="/manual-verify"
            className="block w-full bg-white text-green-600 border-2 border-green-600 py-4 px-6 rounded-lg hover:bg-green-50 transition flex items-center justify-center gap-2"
          >
            <FiSearch className="w-6 h-6" />
            <span className="text-lg font-semibold">Enter Product Code</span>
          </Link>
        </div>

        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FiCamera className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Instant Verification</h3>
            <p className="text-gray-600">
              Scan QR code with your camera for instant product verification
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FiShield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Blockchain Protected</h3>
            <p className="text-gray-600">
              Every product is registered on blockchain for tamper-proof records
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg text-center">
            <FiCheckCircle className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Complete History</h3>
            <p className="text-gray-600">
              View full product journey from manufacturing to delivery
            </p>
          </div>
        </div>

        <div className="mt-16 bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold mb-6">How to Verify</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold">Find the QR Code</h3>
                <p className="text-gray-600">
                  Look for the QR code on your product packaging
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold">Scan the Code</h3>
                <p className="text-gray-600">
                  Use your device camera to scan the QR code
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold">Check Authenticity</h3>
                <p className="text-gray-600">
                  Instantly verify if the product is genuine and view its complete history
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
