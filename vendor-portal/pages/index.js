import Head from 'next/head';
import Link from 'next/link';
import { FiPackage, FiTrendingUp, FiShield, FiMap } from 'react-icons/fi';

export default function Home() {
  const features = [
    {
      icon: <FiPackage className="w-8 h-8" />,
      title: 'Product Management',
      description: 'Register and track products throughout the supply chain',
      href: '/products'
    },
    {
      icon: <FiMap className="w-8 h-8" />,
      title: 'Supply Chain Map',
      description: 'Visualize product movement in real-time',
      href: '/tracking'
    },
    {
      icon: <FiShield className="w-8 h-8" />,
      title: 'Anti-Counterfeit',
      description: 'AI-powered fraud detection and verification',
      href: '/verification'
    },
    {
      icon: <FiTrendingUp className="w-8 h-8" />,
      title: 'Analytics',
      description: 'Comprehensive insights and reports',
      href: '/analytics'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Head>
        <title>Supply Chain Tracking Platform</title>
        <meta name="description" content="Blockchain-powered supply chain tracking" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Blockchain Supply Chain
            <span className="text-blue-600"> Tracking Platform</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Ensure transparency, immutability, and anti-counterfeit verification
            across product lifecycles
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register-product"
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Register Product
            </Link>
            <Link
              href="/dashboard"
              className="px-8 py-3 bg-white text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50 transition"
            >
              View Dashboard
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <Link
              key={index}
              href={feature.href}
              className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition transform hover:-translate-y-1"
            >
              <div className="text-blue-600 mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </Link>
          ))}
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">Platform Statistics</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">1,234</div>
              <div className="text-gray-600 mt-2">Products Tracked</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600">98%</div>
              <div className="text-gray-600 mt-2">Verification Rate</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600">456</div>
              <div className="text-gray-600 mt-2">Active Vendors</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600">12</div>
              <div className="text-gray-600 mt-2">Counterfeits Detected</div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold mb-2">Manufacture</h3>
              <p className="text-gray-600 text-sm">
                Register product on blockchain with unique identity
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold mb-2">Track</h3>
              <p className="text-gray-600 text-sm">
                Monitor movement through supply chain stages
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold mb-2">Verify</h3>
              <p className="text-gray-600 text-sm">
                Scan QR code to verify authenticity
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                4
              </div>
              <h3 className="font-semibold mb-2">Analyze</h3>
              <p className="text-gray-600 text-sm">
                AI detects anomalies and counterfeits
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
