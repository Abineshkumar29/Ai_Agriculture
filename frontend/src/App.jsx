import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import DiseaseDetection from './pages/DiseaseDetection';
import CropRecommendation from './pages/CropRecommendation';
import FertilizerGuide from './pages/FertilizerGuide';
import Tutorials from './pages/Tutorials';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow pt-20">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/disease" element={<DiseaseDetection />} />
            <Route path="/crop" element={<CropRecommendation />} />
            <Route path="/fertilizer" element={<FertilizerGuide />} />
            <Route path="/tutorials" element={<Tutorials />} />
          </Routes>
        </main>
        <footer className="bg-earth-800 text-white py-12 mt-auto">
          <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="text-green-400">AgriVision</span> AI
              </h3>
              <p className="text-gray-300 text-sm mb-2">Empowering farmers with intelligent crop solutions and sustainable farming practices.</p>
              <p className="text-gray-300 text-sm">We are deeply committed to promoting organic farming methodologies. By leveraging cutting-edge AI and data analytics, we aim to minimize chemical usage, preserve soil health, and foster an eco-friendly agricultural ecosystem that ensures long-term sustainability and healthy yields.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Links</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><a href="/" className="hover:text-green-400 transition-colors">Home</a></li>
                <li><a href="/disease" className="hover:text-green-400 transition-colors">Disease Detection</a></li>
                <li><a href="/crop" className="hover:text-green-400 transition-colors">Crop Recommendation</a></li>
                <li><a href="/fertilizer" className="hover:text-green-400 transition-colors">Fertilizer Guide</a></li>
                <li><a href="/tutorials" className="hover:text-green-400 transition-colors">Tutorials</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-400 mt-12 pt-8 border-t border-earth-500/30">
            &copy; {new Date().getFullYear()} AgriVision AI. All rights reserved.
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
