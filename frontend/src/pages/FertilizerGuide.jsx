import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Bug, AlertCircle, Droplets, ArrowRight } from 'lucide-react';

export default function FertilizerGuide() {
  const [crop, setCrop] = useState('');
  const [stage, setStage] = useState('');
  const [problem, setProblem] = useState('Poor Growth');
  const [loading, setLoading] = useState(false);
  const [guide, setGuide] = useState(null);

  const fetchGuide = async (e) => {
    e.preventDefault();
    if (!crop || !stage) return;
    
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/recommend-treatment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crop: crop, problem: problem })
      });
      const data = await res.json();
      
      setGuide({
        natural: [data.organic, "Composted Manure", "Neem Seed Kernel Extract"],
        compost: `Preparation: ${data.preparation}. Mix 3 parts brown matter with 1 part green matter for compost base.`,
        traditional: `Expected Result: ${data.expected_result}. Application is recommended during the ${stage} stage.`,
        pestControl: [`Use ${data.organic}`, `Follow preparation: ${data.preparation}`],
        prevention: 'Maintain proper spacing for aeration. Check soil moisture daily.',
        chemical: `${data.chemical} (${data.usage})`
      });
    } catch (error) {
      console.error(error);
      setGuide({
        natural: ['Vermicompost', 'Cow dung manure', 'Banana peel fertilizer (for potassium)'],
        compost: 'Mix 3 parts brown matter (dry leaves) with 1 part green matter. Keep moist and turn every 2 weeks.',
        traditional: 'Jeevamrutham: Mix 10kg cow dung, 10L cow urine, 2kg jaggery, 2kg pulse flour. Ferment 48h.',
        pestControl: ['Neem cake application at roots', 'Garlic-chili spray for aphids'],
        prevention: 'Maintain proper spacing for aeration. Avoid overhead watering to prevent fungal issues.',
        chemical: 'Urea (46-0-0) or NPK 19:19:19'
      });
    }
    setLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-earth-900 mb-4">Natural Fertilizer & Pest Control Guider</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">Select your crop and its current growth stage to get AI-tailored organic nutritional and pest control strategies tailored to your exact needs.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="grid md:grid-cols-3">
          
          {/* Sidebar Form */}
          <div className="bg-slate-50 p-8 border-r border-slate-100">
            <form onSubmit={fetchGuide} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Select Crop</label>
                <select 
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all font-medium"
                >
                  <option value="">Choose...</option>
                  <option value="Tomato">Tomato</option>
                  <option value="Wheat">Wheat</option>
                  <option value="Rice">Rice</option>
                  <option value="Sugarcane">Sugarcane</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Maize">Maize</option>
                  <option value="Brinjal">Brinjal</option>
                  <option value="Groundnut">Groundnut</option>
                  <option value="Chilli">Chilli</option>
                  <option value="Banana">Banana</option>
                  <option value="Potato">Potato</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Specific Problem / Goal</label>
                <select 
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 transition-all font-medium"
                >
                  <option value="Poor Growth">General / Poor Growth</option>
                  <option value="Low Nitrogen">Low Nitrogen</option>
                  <option value="Low Phosphorus">Low Phosphorus</option>
                  <option value="Low Potassium">Low Potassium</option>
                  <option value="Fruit Borer">Fruit Borer</option>
                  <option value="Aphids">Aphids</option>
                  <option value="Root Rot">Root Rot</option>
                  <option value="Leaf Curl">Leaf Curl</option>
                  <option value="Powdery Mildew">Powdery Mildew</option>
                  <option value="Blast Disease">Blast Disease</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Growth Stage</label>
                <div className="space-y-3">
                  {['Seedling', 'Vegetative', 'Flowering', 'Fruiting/Maturity'].map((s) => (
                    <label key={s} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-white cursor-pointer hover:border-green-400 transition-colors">
                      <input 
                        type="radio" 
                        name="stage" 
                        value={s} 
                        checked={stage === s}
                        onChange={(e) => setStage(e.target.value)}
                        className="text-green-600 focus:ring-green-500 w-5 h-5" 
                      />
                      <span className="font-medium text-slate-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || !crop || !stage}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-lg transition-all flex justify-center items-center gap-2"
              >
                {loading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Generate Guide'}
              </button>
            </form>
          </div>

          {/* Results Area */}
          <div className="md:col-span-2 p-8 bg-white relative">
            <AnimatePresence mode="wait">
              {!guide && !loading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-8"
                >
                  <Leaf size={64} className="mb-4 opacity-50 text-green-300" />
                  <h3 className="text-xl font-bold text-slate-500 mb-2">No Crop Selected</h3>
                  <p>Choose your plant and its stage to unlock the best organic practices.</p>
                </motion.div>
              ) : loading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center text-slate-500"
                >
                  <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
                  <p className="font-semibold text-lg">Curating the best organic guidelines...</p>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full overflow-y-auto pr-2 custom-scrollbar"
                >
                  <h2 className="text-3xl font-extrabold text-slate-800 mb-2 capitalize">{crop} Care Plan</h2>
                  <p className="text-green-600 font-bold mb-8 uppercase tracking-widest text-sm text-green-600 bg-green-50 inline-block px-3 py-1 rounded-full">{stage} Stage</p>

                  <div className="space-y-8">
                    {/* Nutritional section */}
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-green-50/50 p-6 rounded-2xl border border-green-100">
                        <h4 className="flex items-center gap-2 font-bold text-green-800 text-lg mb-4">
                          <Leaf /> Top Natural Fertilizers
                        </h4>
                        <ul className="space-y-3">
                          {guide.natural.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-green-900/80">
                              <ArrowRight size={18} className="text-green-500 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-earth-50/50 p-6 rounded-2xl border border-earth-100">
                        <h4 className="flex items-center gap-2 font-bold text-earth-800 text-lg mb-4">
                          <Droplets /> Traditional Concoctions
                        </h4>
                        <p className="text-earth-900/80 text-sm leading-relaxed">{guide.traditional}</p>
                      </div>
                    </div>

                    {/* Compost Guide */}
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <h4 className="font-bold text-slate-800 mb-2">DIY Compost Guide for this Stage</h4>
                      <p className="text-slate-600">{guide.compost}</p>
                    </div>

                    {/* Pest Control */}
                    <div>
                      <h4 className="flex items-center gap-2 font-bold text-slate-800 text-xl mb-4 border-b pb-2">
                        <Bug className="text-orange-500" /> Organic Pest Control
                      </h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-orange-50 p-5 rounded-xl border border-orange-100">
                          <h5 className="font-bold text-orange-800 mb-2">Active Solutions</h5>
                          <ul className="list-disc pl-5 text-orange-900/80 text-sm space-y-1">
                            {guide.pestControl.map((p, i) => <li key={i}>{p}</li>)}
                          </ul>
                        </div>
                        <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                          <h5 className="font-bold text-blue-800 mb-2">Prevention Tips</h5>
                          <p className="text-sm text-blue-900/80">{guide.prevention}</p>
                        </div>
                      </div>
                    </div>

                    {/* Chemical Warning */}
                    <div className="bg-red-50 p-6 rounded-2xl border border-red-200 mt-4 flex gap-4 items-start">
                      <AlertCircle className="text-red-500 shrink-0 mt-1" size={24} />
                      <div>
                        <h4 className="font-bold text-red-800 mb-1">Severe Deficiency Protocol</h4>
                        <p className="text-red-900/80 text-sm mb-2">If symptoms do not improve after organic treatments, use these chemicals sparingly:</p>
                        <p className="font-mono bg-white inline-block px-3 py-1 rounded text-red-800 font-bold border border-red-200">{guide.chemical}</p>
                      </div>
                    </div>

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
