import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Activity, CloudRain, Droplets, ShieldCheck, Sprout, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [locationError, setLocationError] = useState(false);
  const [cityInput, setCityInput] = useState('');
  const [loadingWeather, setLoadingWeather] = useState(false);

  useEffect(() => {
    // Request location on mount
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchWeather(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          setLocationError(true);
        }
      );
    } else {
      setLocationError(true);
    }
  }, []);

  const fetchWeather = async (lat, lon, cityName = null) => {
    setLoadingWeather(true);
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code`);
      const data = await res.json();
      setWeather({
        temp: data.current.temperature_2m,
        humidity: data.current.relative_humidity_2m,
        code: data.current.weather_code,
        city: cityName || "Your Location"
      });
      setLocationError(false);
    } catch (e) {
      console.error(e);
      setLocationError(true);
    } finally {
      setLoadingWeather(false);
    }
  };

  const handleManualLocation = async (e) => {
    e.preventDefault();
    if (!cityInput) return;
    setLoadingWeather(true);
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityInput)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();
      if (geoData.results && geoData.results.length > 0) {
        const { latitude, longitude, name } = geoData.results[0];
        fetchWeather(latitude, longitude, name);
      } else {
        alert("City not found");
        setLoadingWeather(false);
      }
    } catch(e) {
      console.error(e);
      setLoadingWeather(false);
    }
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative w-full h-[90vh] flex items-center justify-center overflow-hidden bg-earth-900 -mt-20">
        <div className="absolute inset-0 w-full h-full">
          <img src="/hero_farm.png" alt="Futuristic Farm" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-r from-earth-900/90 via-earth-900/60 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full flex flex-col items-start gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-block bg-green-500/20 glass-dark text-green-300 font-semibold px-4 py-2 rounded-full border border-green-400/30 mb-2"
          >
            Revolutionizing Agriculture
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl font-extrabold text-white tracking-tight max-w-3xl leading-tight"
          >
            Smart Farming <br/> <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-200">Powered by AI</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-gray-200 max-w-2xl"
          >
            Detect crop diseases instantly, find the most profitable crops for your land, and improve your yield naturally with our state-of-the-art predictive models.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap gap-4 mt-4"
          >
            <Link to="/disease" className="bg-green-600 hover:bg-green-500 text-white px-8 py-4 rounded-full font-semibold transition-all shadow-lg shadow-green-600/40 flex items-center gap-2 group">
              Start Disease Detection
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/crop" className="glass hover:bg-white/20 text-white px-8 py-4 rounded-full font-semibold transition-all border border-white/40 flex items-center gap-2">
              Find Best Crop
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Stats/Weather Banner UI Element */}
      <section className="relative z-20 max-w-6xl mx-auto px-4 -mt-16 mb-20">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="glass bg-white/90 shadow-2xl rounded-3xl p-6 md:p-8 flex items-center justify-between flex-wrap gap-8 border border-green-100"
        >
          <div className="flex items-center gap-4 min-w-[240px]">
            <div className="bg-blue-50 p-4 rounded-2xl text-blue-500">
              {locationError && !weather ? <MapPin size={32} /> : <CloudRain size={32} />}
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Weather ({weather ? weather.city : (locationError ? 'Location Required' : 'Locating...')})</p>
              {weather ? (
                <h3 className="text-xl font-bold text-gray-900">{weather.temp}°C</h3>
              ) : locationError ? (
                <form onSubmit={handleManualLocation} className="flex gap-2 mt-1">
                  <input type="text" value={cityInput} onChange={e => setCityInput(e.target.value)} placeholder="Enter city" className="border border-gray-300 px-3 py-1.5 rounded-lg text-sm w-32 focus:outline-none focus:border-green-500 bg-white" />
                  <button type="submit" disabled={loadingWeather} className="bg-earth-600 hover:bg-earth-700 text-white px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">Find</button>
                </form>
              ) : (
                <h3 className="text-sm text-gray-400 mt-1 font-medium italic">Please allow access</h3>
              )}
            </div>
          </div>
          <div className="w-px h-16 bg-gray-200 hidden md:block"></div>
          <div className="flex items-center gap-4">
            <div className="bg-green-50 p-4 rounded-2xl text-green-500"><Droplets size={32} /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Current Humidity</p>
              <h3 className="text-xl font-bold text-gray-900">{weather ? `${weather.humidity}%` : '--'}</h3>
            </div>
          </div>
          <div className="w-px h-16 bg-gray-200 hidden md:block"></div>
          <div className="flex items-center gap-4">
            <div className="bg-earth-50 p-4 rounded-2xl text-earth-500"><Activity size={32} /></div>
            <div>
              <p className="text-sm text-gray-500 font-medium">Market Demand</p>
              <h3 className="text-xl font-bold text-gray-900">High (Wheat)</h3>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Overview */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-extrabold text-earth-900 mb-6">Complete Ecosystem for Smart Farming</h2>
            <p className="text-lg text-slate-600">Our suite of AI-powered features helps you monitor, predict and optimize everything from seeds to harvest seamlessly.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div whileHover={{ y: -10 }} className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col h-full">
              <div className="bg-red-50 w-16 h-16 rounded-2xl flex items-center justify-center text-red-500 mb-6">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4">Plant Disease AI</h3>
              <p className="text-slate-600 mb-6 flex-grow">Upload a leaf image and let our deep learning models detect diseases early, offering both organic and chemical recovery steps.</p>
              <Link to="/disease" className="text-green-600 font-semibold flex items-center gap-1 hover:text-green-800">Try Detector <ArrowRight size={18} /></Link>
            </motion.div>

            <motion.div whileHover={{ y: -10 }} className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col h-full">
              <div className="bg-green-50 w-16 h-16 rounded-2xl flex items-center justify-center text-green-500 mb-6">
                <Sprout size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4">Smart Recommendations</h3>
              <p className="text-slate-600 mb-6 flex-grow">Provide soil and climate metrics to get tailored, AI-backed profitable crop suggestions and yield estimations.</p>
              <Link to="/crop" className="text-green-600 font-semibold flex items-center gap-1 hover:text-green-800">Get Advice <ArrowRight size={18} /></Link>
            </motion.div>

            <motion.div whileHover={{ y: -10 }} className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col h-full">
              <div className="bg-earth-50 w-16 h-16 rounded-2xl flex items-center justify-center text-earth-500 mb-6">
                <Activity size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-4">Fertilizer Pro</h3>
              <p className="text-slate-600 mb-6 flex-grow">Get custom plans encompassing organic fertilizers, sustainable pest control, and nutrient deficiency guidance.</p>
              <Link to="/fertilizer" className="text-green-600 font-semibold flex items-center gap-1 hover:text-green-800">View Guide <ArrowRight size={18} /></Link>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
