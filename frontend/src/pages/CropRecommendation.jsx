import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Sprout, MapPin, Droplets, CloudSun, Target, ArrowRight, TrendingUp } from 'lucide-react';
import axios from 'axios';

export default function CropRecommendation() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    location: '',
    soil_type: '',
    ph: '',
    acres: '',
    water: 'high',
    season: 'kharif'
  });

  const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/predict-crop', {
        soil_type: formData.soil_type,
        ph: parseFloat(formData.ph),
        acres: parseFloat(formData.acres),
        water: formData.water,
        season: formData.season
      });
      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Error connecting to AI Server. Please make sure the FastAPI backend is running.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-earth-900 mb-4">Smart Crop Recommendation</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">Input your farm details and our prediction models will suggest the most profitable crops suitable for your specific soil and climate conditions.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Form Section */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-4 glass-dark bg-white rounded-3xl p-6 shadow-xl border border-slate-100"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <MapPin size={16} className="text-green-600"/> Location
              </label>
              <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. Pune, Maharashtra" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all font-medium" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Soil Type</label>
                <select name="soil_type" value={formData.soil_type} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all" required>
                  <option value="">Select</option>
                  <option value="black">Black Soil</option>
                  <option value="alluvial">Alluvial</option>
                  <option value="red">Red Soil</option>
                  <option value="laterite">Laterite</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Soil pH</label>
                <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} placeholder="e.g. 6.5" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Target size={16} className="text-green-600"/> Land Size (Acres)
              </label>
              <input type="number" step="0.1" name="acres" value={formData.acres} onChange={handleChange} placeholder="Enter acres" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all" required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <Droplets size={16} className="text-green-600"/> Water Available
                </label>
                <select name="water" value={formData.water} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all" required>
                  <option value="high">High (Irrigation)</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low (Rainfed)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <CloudSun size={16} className="text-green-600"/> Season
                </label>
                <select name="season" value={formData.season} onChange={handleChange} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all" required>
                  <option value="kharif">Kharif (Monsoon)</option>
                  <option value="rabi">Rabi (Winter)</option>
                  <option value="zaid">Zaid (Summer)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-earth-800 hover:bg-earth-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-earth-800/30 transition-all flex justify-center items-center gap-2 mt-4"
              disabled={loading}
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : 'Generate Recommendation'}
            </button>
          </form>
        </motion.div>

        {/* Output Section */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!result && !loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200 p-8 text-center min-h-[500px]"
              >
                <Sprout size={80} className="text-slate-300 mb-4" />
                <h3 className="text-2xl font-bold text-slate-500">Waiting for data...</h3>
                <p className="text-slate-400 mt-2 max-w-sm">Fill in the farm details on the left to invoke the AI recommendation model.</p>
              </motion.div>
            )}

            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center bg-slate-50 rounded-3xl border border-slate-100 shadow-inner p-8 min-h-[500px]"
              >
                <div className="relative mb-6">
                  <Sprout size={60} className="text-green-300 animate-pulse" />
                  <div className="absolute inset-0 border-4 border-green-500 border-t-transparent rounded-full animate-spin" style={{ margin: '-10px' }}></div>
                </div>
                <h3 className="text-xl font-bold text-slate-700">Analyzing soil and market data via Model...</h3>
              </motion.div>
            )}

            {result && !loading && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 flex flex-col gap-6"
              >
                <div className="flex flex-wrap justify-between items-start">
                  <div>
                    <h2 className="text-sm font-bold text-green-600 uppercase tracking-wider mb-1">Top Recommendation</h2>
                    <h1 className="text-4xl font-extrabold text-slate-800 flex items-center gap-3">
                      {result.crop} <span className="bg-green-100 text-green-700 text-sm py-1 px-3 rounded-full flex items-center gap-1"><TrendingUp size={14} /> High Demand</span>
                    </h1>
                  </div>
                  <div className="bg-earth-50 px-6 py-3 rounded-2xl border border-earth-100 text-right">
                    <p className="text-sm text-earth-600 font-bold uppercase">Estimated Profit</p>
                    <p className="text-2xl font-extrabold text-earth-900">{result.profit}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-slate-500 text-sm font-medium mb-1">Suggested Intercrop</p>
                    <p className="font-bold text-slate-800 text-lg flex items-center gap-2"><Sprout size={18} className="text-green-500" /> + {result.intercrop}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-slate-500 text-sm font-medium mb-1">Water Requirement</p>
                    <p className="font-bold text-slate-800 text-lg">{result.waterReq}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-slate-500 text-sm font-medium mb-1">Time to Harvest</p>
                    <p className="font-bold text-slate-800 text-lg">{result.harvestTime}</p>
                  </div>
                </div>

                <div className="flex-grow bg-slate-50 rounded-2xl border border-slate-100 p-6">
                  <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-blue-500" /> Market Price Forecast (6 Months)
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={result.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} />
                        <Area type="monotone" dataKey="price" stroke="#16a34a" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
