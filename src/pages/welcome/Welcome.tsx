import { ScanText, Image, Copy, Download, Zap, Shield, Languages } from 'lucide-react';

const features = [
  {
    icon: Image,
    title: 'Supported Formats',
    desc: 'Upload JPG, JPEG, PNG, or WebP images — all processed locally in your browser.',
  },
  {
    icon: Zap,
    title: 'Fast Recognition',
    desc: 'Powered by Tesseract.js, a battle-tested OCR engine running entirely on-device.',
  },
  {
    icon: Copy,
    title: 'Copy & Export',
    desc: 'One-click copy to clipboard or download extracted text as a .txt file.',
  },
  {
    icon: Shield,
    title: '100% Private',
    desc: 'Images never leave your device. No servers, no uploads, no tracking.',
  },
  {
    icon: Languages,
    title: 'Multi-language',
    desc: 'Recognizes text in English and many other Latin-script languages.',
  },
  {
    icon: ScanText,
    title: 'Side Panel UI',
    desc: 'Works inside Chrome\'s side panel so it stays open while you browse.',
  },
];

export default function Welcome() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/15 rounded-2xl mb-6">
            <ScanText className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">OCR Text Extractor</h1>
          <p className="text-lg text-blue-100 max-w-xl mx-auto leading-relaxed">
            Extract text from any image instantly — right inside Chrome, entirely on your device.
          </p>
          <div className="mt-8 inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-medium text-blue-50">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Extension installed successfully
          </div>
        </div>
      </div>

      {/* How to use */}
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center">How to use</h2>
        <p className="text-gray-500 text-center mb-10">Three simple steps to extract text from any image</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { step: '1', title: 'Open Side Panel', desc: 'Click the extension icon in your toolbar to open the OCR panel.' },
            { step: '2', title: 'Upload Image', desc: 'Drag & drop or click to upload a JPG, PNG, or WebP image.' },
            { step: '3', title: 'Copy or Save', desc: 'Get your extracted text, copy it, or download as a .txt file.' },
          ].map(({ step, title, desc }) => (
            <div key={step} className="relative bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold mb-4">
                {step}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-gray-50 border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-semibold text-gray-900 mb-2 text-center">Features</h2>
          <p className="text-gray-500 text-center mb-10">Everything you need, nothing you don't</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-4 bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-1">{title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <p className="text-center text-sm text-gray-400">OCR Text Extractor &mdash; Open-source &bull; Privacy-first &bull; No account required</p>
      </footer>
    </div>
  );
}
