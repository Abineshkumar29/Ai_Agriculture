import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Camera, AlertTriangle, CheckCircle, Leaf, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function DiseaseDetection() {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImage(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setImageFile(file);
      setImage(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const scanLeaf = async () => {
    if (!imageFile) return;
    setLoading(true);
    
    try {
      const reader = new FileReader();
      reader.readAsDataURL(imageFile);
      reader.onload = async () => {
        const base64Data = reader.result;
        
        try {
          const response = await axios.post('http://localhost:8000/api/detect-disease', {
            image_base64: base64Data
          });
          setResult(response.data);
        } catch (error) {
          console.error("Error predicting disease:", error);
          setResult({
            disease: "Error connecting to AI Server",
            confidence: 0,
            cause: "Backend service might be offline.",
            prevention: "Check backend server status.",
            recovery_organic: "N/A",
            recovery_chemical: "N/A",
            severity: "low"
          });
        } finally {
          setLoading(false);
        }
      };
    } catch (error) {
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-earth-900 mb-4">AI Crop Disease Detector</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">Upload a photo of a sick plant leaf or capture it directly. Our vision AI will analyze it instantly and recommend treatments.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Upload Section */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100 flex flex-col items-center justify-center min-h-[400px]"
        >
          {!image ? (
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="w-full h-full border-2 border-dashed border-green-300 rounded-2xl flex flex-col items-center justify-center bg-green-50/50 hover:bg-green-50 transition-colors p-8 text-center cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="bg-green-100 p-4 rounded-full text-green-600 mb-6 border-8 border-white shadow-sm">
                <Upload size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Upload or Drag & Drop</h3>
              <p className="text-slate-500 mb-8">Supports JPG, PNG (Max 5MB)</p>
              
              <div className="flex gap-4">
                <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors">
                  <Upload size={18} /> Browse File
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); /* Camera logic placeholder */ }}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors"
                >
                  <Camera size={18} /> Camera
                </button>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleImageUpload}
              />
            </div>
          ) : (
            <div className="w-full flex items-center justify-center flex-col">
              <div className="relative rounded-2xl overflow-hidden shadow-lg border-4 border-white mb-6">
                <img src={image} alt="Uploaded Leaf" className="max-h-64 object-contain" />
                {loading && (
                  <div className="absolute inset-0 bg-green-900/40 backdrop-blur-sm flex items-center justify-center">
                    <div className="relative">
                      <div className="w-20 h-20 border-4 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
                      <MonitorScanner />
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => {setImage(null); setResult(null);}} 
                  disabled={loading}
                  className="text-slate-500 hover:text-slate-700 font-medium px-4 py-2 disabled:opacity-50"
                >
                  Try Another Image
                </button>
                <button 
                  onClick={scanLeaf}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-600/30 flex items-center gap-2"
                >
                  {loading ? <><Loader2 className="animate-spin" size={20} /> Scanning...</> : 'Analyze Leaf'}
                </button>
              </div>
            </div>
          )}
        </motion.div>

        {/* Results Section */}
        <div className="flex items-center justify-center h-full">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center p-8 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200 w-full h-full flex flex-col items-center justify-center text-slate-400"
              >
                <Leaf size={64} className="mb-4 opacity-50" />
                <p className="text-lg">Upload an image to see the AI analysis results here.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                  <Leaf size={120} />
                </div>
                
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                    <CheckCircle className="text-green-500" /> Analysis Complete
                  </h3>
                  <span className="bg-green-100 text-green-700 font-bold px-3 py-1 rounded-full text-sm">
                    {result.confidence}% Match
                  </span>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Detected Disease</h4>
                    <p className="text-2xl font-bold text-red-500">{result.disease}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-slate-700 mb-2">Cause & Prevention</h4>
                    <p className="text-slate-600 bg-slate-50 p-4 rounded-xl text-sm border border-slate-100">{result.cause}. {result.prevention}</p>
                  </div>

                  <div className="bg-green-50 p-5 rounded-2xl border border-green-100">
                    <h4 className="font-bold text-green-800 mb-2 flex items-center gap-2">
                      <Leaf size={18} /> Recommended Organic Treatment
                    </h4>
                    <p className="text-green-700">{result.recovery_organic}</p>
                  </div>

                  {result.severity === 'high' && (
                    <div className="bg-red-50 p-5 rounded-2xl border border-red-100">
                      <h4 className="font-bold text-red-800 mb-2 flex items-center gap-2">
                        <AlertTriangle size={18} /> Severe Case chemical Recommendation
                      </h4>
                      <p className="text-red-700 text-sm">Only use if organic methods fail: <span className="font-semibold">{result.recovery_chemical}</span>. Always wear protective gear.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MonitorScanner() {
  return (
    <div className="absolute inset-x-0 h-1 bg-green-400 shadow-[0_0_15px_3px_#4ade80] animate-[scan_2s_ease-in-out_infinite]"></div>
  )
}
