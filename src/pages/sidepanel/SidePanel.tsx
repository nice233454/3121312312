import { useState, useRef, useCallback, useEffect } from 'react';
import { createWorker } from 'tesseract.js';
import { ScanText, Upload, Copy, Download, CheckCheck, X, Image as ImageIcon, FileText, RefreshCw, AlertCircle } from 'lucide-react';

type Stage = 'idle' | 'preview' | 'processing' | 'done' | 'error';

interface OcrProgress {
  status: string;
  progress: number;
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXT = '.jpg,.jpeg,.png,.webp';

export default function SidePanel() {
  const [stage, setStage] = useState<Stage>('idle');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [ocrProgress, setOcrProgress] = useState<OcrProgress>({ status: '', progress: 0 });
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Awaited<ReturnType<typeof createWorker>> | null>(null);

  useEffect(() => {
    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  const loadFile = useCallback((file: File) => {
    if (!ACCEPTED.includes(file.type)) {
      setErrorMsg('Unsupported file type. Please upload JPG, JPEG, PNG, or WebP.');
      setStage('error');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('File is too large. Maximum supported size is 20 MB.');
      setStage('error');
      return;
    }
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setFileName(file.name);
    setOcrText('');
    setStage('preview');
  }, [imageUrl]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = '';
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) loadFile(file);
  }, [loadFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const runOcr = async () => {
    if (!imageUrl) return;
    setStage('processing');
    setOcrProgress({ status: 'Initializing…', progress: 0 });

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m: { status: string; progress: number }) => {
          setOcrProgress({ status: formatStatus(m.status), progress: Math.round(m.progress * 100) });
        },
      });
      workerRef.current = worker;
      const { data: { text } } = await worker.recognize(imageUrl);
      await worker.terminate();
      workerRef.current = null;
      setOcrText(text.trim());
      setStage('done');
    } catch {
      setErrorMsg('Recognition failed. Please try a different image.');
      setStage('error');
    }
  };

  const formatStatus = (s: string) => {
    const map: Record<string, string> = {
      'loading tesseract core': 'Loading OCR engine…',
      'initializing tesseract': 'Initializing…',
      'loading language traineddata': 'Loading language model…',
      'initializing api': 'Preparing API…',
      'recognizing text': 'Recognizing text…',
    };
    return map[s] ?? s;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(ocrText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([ocrText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = fileName.replace(/\.[^.]+$/, '') || 'extracted';
    a.href = url;
    a.download = `${base}_text.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(null);
    setFileName('');
    setOcrText('');
    setErrorMsg('');
    setStage('idle');
  };

  return (
    <div
      className="flex flex-col h-screen bg-white"
      style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
          <ScanText className="w-4 h-4 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold text-gray-900 leading-tight">OCR Text Extractor</h1>
          <p className="text-xs text-gray-400">Extract text from images</p>
        </div>
        {stage !== 'idle' && (
          <button
            onClick={handleReset}
            className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Start over"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Idle — Drop Zone */}
        {(stage === 'idle' || stage === 'error') && (
          <div className="p-4 flex flex-col gap-4">
            <div
              className={`relative rounded-2xl border-2 border-dashed transition-all cursor-pointer
                ${dragOver
                  ? 'border-blue-500 bg-blue-50'
                  : stage === 'error'
                  ? 'border-red-300 bg-red-50'
                  : 'border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/40'
                }`}
              onClick={() => fileInputRef.current?.click()}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_EXT}
                className="hidden"
                onChange={handleFileInput}
              />
              <div className="flex flex-col items-center justify-center py-12 px-6 text-center gap-3">
                {stage === 'error' ? (
                  <>
                    <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center">
                      <AlertCircle className="w-7 h-7 text-red-500" />
                    </div>
                    <p className="text-sm font-medium text-red-600">{errorMsg}</p>
                    <p className="text-xs text-gray-400">Click to try a different file</p>
                  </>
                ) : (
                  <>
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${dragOver ? 'bg-blue-100' : 'bg-gray-100'}`}>
                      <Upload className={`w-7 h-7 transition-colors ${dragOver ? 'text-blue-500' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">
                        {dragOver ? 'Drop image here' : 'Drop image or click to upload'}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">JPG, JPEG, PNG, WebP &bull; max 20 MB</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide px-1">How it works</p>
              {[
                { icon: Upload, text: 'Upload an image file' },
                { icon: ScanText, text: 'OCR engine scans the image' },
                { icon: FileText, text: 'Copy or download the result' },
              ].map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50">
                  <div className="w-6 h-6 rounded-md bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-3 h-3 text-blue-600" />
                  </div>
                  <span className="text-sm text-gray-600">{text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preview */}
        {stage === 'preview' && (
          <div className="p-4 flex flex-col gap-4">
            <div className="relative rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
              <img
                src={imageUrl!}
                alt="Preview"
                className="w-full object-contain max-h-56"
              />
              <button
                onClick={handleReset}
                className="absolute top-2 right-2 w-7 h-7 bg-black/50 hover:bg-black/70 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-3.5 h-3.5 text-white" />
              </button>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
              <ImageIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-600 truncate flex-1">{fileName}</span>
            </div>

            <button
              onClick={runOcr}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-medium text-sm py-3 px-4 rounded-xl transition-colors"
            >
              <ScanText className="w-4 h-4" />
              Extract Text
            </button>
          </div>
        )}

        {/* Processing */}
        {stage === 'processing' && (
          <div className="p-4 flex flex-col gap-6">
            <div className="rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
              <img src={imageUrl!} alt="Processing" className="w-full object-contain max-h-40 opacity-50" />
            </div>

            <div className="flex flex-col items-center gap-5 py-4">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="#e5e7eb" strokeWidth="6" />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - ocrProgress.progress / 100)}`}
                    style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-blue-600">
                  {ocrProgress.progress}%
                </span>
              </div>

              <div className="text-center">
                <p className="text-sm font-medium text-gray-800">{ocrProgress.status || 'Processing…'}</p>
                <p className="text-xs text-gray-400 mt-1">This may take a few seconds</p>
              </div>

              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
                  style={{ width: `${ocrProgress.progress}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Done */}
        {stage === 'done' && (
          <div className="p-4 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
                <CheckCheck className="w-3 h-3 text-emerald-600" />
              </div>
              <span className="text-sm font-medium text-emerald-600">Text extracted successfully</span>
            </div>

            <div className="relative rounded-xl border border-gray-200 bg-gray-50 overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 bg-white">
                <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Extracted text
                </span>
                <span className="text-xs text-gray-400">{ocrText.length} chars</span>
              </div>
              <textarea
                value={ocrText}
                onChange={(e) => setOcrText(e.target.value)}
                className="w-full min-h-48 resize-y p-3 text-sm text-gray-800 bg-gray-50 focus:outline-none focus:bg-white transition-colors leading-relaxed"
                placeholder="No text was detected in the image."
                spellCheck={false}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleCopy}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium transition-all
                  ${copied
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                  }`}
              >
                {copied ? <CheckCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Download .txt
              </button>
            </div>

            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Process another image
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
