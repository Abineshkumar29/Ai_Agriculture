import { useState } from 'react';
import tutorialsData from '../data/tutorials.json';
import { Leaf, Droplets, Sun, Calendar, Globe, BookOpen, Clock, Activity, MapPin, Sprout } from 'lucide-react';

export default function Tutorials() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlant, setSelectedPlant] = useState(null);

  const filteredTutorials = tutorialsData.filter(t => 
    t['Plant Name']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t['Botanical Name']?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryEmoji = (category) => {
    if (!category) return '🌿';
    const cat = category.toLowerCase();
    if (cat.includes('flower')) return '🌸';
    if (cat.includes('tree')) return '🌳';
    if (cat.includes('crop') || cat.includes('vegetable')) return '🌾';
    return '🌿';
  };

  const handleSelect = (plant) => {
    setSelectedPlant(plant);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-earth-900 mb-4 tracking-tight">Plant Cultivation Database</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">Explore our comprehensive guide on growing and caring for various plants, from ornamentals to crops.</p>
      </div>

      <div className="mb-12">
        <div className="max-w-2xl mx-auto relative">
          <input 
            type="text" 
            placeholder="Search for a plant (e.g., Tomato, Rose)..." 
            className="w-full pl-14 pr-4 py-4 rounded-2xl border-2 border-green-100 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 outline-none text-lg transition-all shadow-sm font-medium bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-6 h-6 text-green-500 absolute left-5 top-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </div>

      {selectedPlant && (
        <div className="mb-16 bg-white rounded-3xl shadow-2xl border border-green-50 overflow-hidden transform transition-all">
          <div className="bg-gradient-to-r from-green-800 to-earth-900 p-8 text-white relative">
            <button 
              onClick={() => setSelectedPlant(null)}
              className="absolute top-6 right-6 bg-white/20 hover:bg-white/40 backdrop-blur-md p-2 rounded-full transition-colors"
              title="Close Profile"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
            <div className="inline-block px-4 py-1.5 rounded-full bg-green-500/30 border border-green-400/50 text-sm font-bold tracking-wider uppercase mb-4">
              {getCategoryEmoji(selectedPlant['Category'])} {selectedPlant['Category']}
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold mb-2">{selectedPlant['Plant Name']}</h2>
            <p className="text-green-100 text-xl font-light italic flex items-center gap-2">
              <Leaf size={20} /> {selectedPlant['Botanical Name']}
            </p>
          </div>

          <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-8">
              <section>
                <h3 className="text-2xl font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <BookOpen size={24} className="text-green-600" /> Description
                </h3>
                <p className="text-slate-600 leading-relaxed text-lg bg-slate-50 p-5 rounded-2xl border border-slate-100">
                  {selectedPlant['Description']}
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                  <h4 className="font-bold text-green-900 mb-2 flex items-center gap-2">
                    <Activity size={20} className="text-green-600" /> Features & Benefits
                  </h4>
                  <ul className="space-y-2 text-slate-700 text-sm">
                    <li><span className="font-semibold">Features:</span> {selectedPlant['Features']}</li>
                    <li><span className="font-semibold">Benefits:</span> {selectedPlant['Benefits']}</li>
                    <li><span className="font-semibold">Value:</span> {selectedPlant['Medicinal/Economic Value']}</li>
                  </ul>
                </div>
                
                <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                  <h4 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
                    <Globe size={20} className="text-amber-600" /> Origin & Lifecycle
                  </h4>
                  <ul className="space-y-2 text-slate-700 text-sm">
                    <li><span className="font-semibold">Native Region:</span> {selectedPlant['Native Region']}</li>
                    <li><span className="font-semibold">Lifespan:</span> {selectedPlant['Lifespan']}</li>
                    <li><span className="font-semibold">Season:</span> {selectedPlant['Flowering/Fruiting Season']}</li>
                  </ul>
                </div>
              </div>

              <section>
                <h3 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Sprout size={24} className="text-green-600" /> How to Plant
                </h3>
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <ol className="list-decimal list-inside space-y-3 text-slate-700">
                    {selectedPlant['How to Plant']?.split(/\d+\./).filter(Boolean).map((step, i) => (
                      <li key={i} className="pl-2 leading-relaxed">{step.trim()}</li>
                    ))}
                  </ol>
                </div>
              </section>
            </div>

            <div className="space-y-6 flex flex-col">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Growing Conditions</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="bg-orange-100 p-2 rounded-lg text-orange-600"><Sun size={20} /></div>
                    <div>
                      <p className="font-semibold text-slate-700 text-sm">Sunlight</p>
                      <p className="text-slate-500 text-sm">{selectedPlant['Sunlight Needs']}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg text-blue-600"><Droplets size={20} /></div>
                    <div>
                      <p className="font-semibold text-slate-700 text-sm">Watering</p>
                      <p className="text-slate-500 text-sm">{selectedPlant['Water Needs']}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="bg-earth-100 p-2 rounded-lg text-earth-600"><MapPin size={20} /></div>
                    <div>
                      <p className="font-semibold text-slate-700 text-sm">Soil Type</p>
                      <p className="text-slate-500 text-sm">{selectedPlant['Soil Type']}</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="bg-green-600 p-6 rounded-2xl text-white shadow-md">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Clock size={20} /> Growth Stages</h3>
                <div className="space-y-2 text-sm text-green-50">
                  {selectedPlant['Growth Stages']?.split('->').map((stage, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-300"></div>
                      {stage.trim()}
                    </div>
                  ))}
                </div>
              </div>

              {/* Wikipedia Iframe */}
              {selectedPlant['Wikipedia Link'] && (
                <div className="flex-grow bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
                  <div className="bg-slate-100 px-4 py-3 border-b flex justify-between items-center">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2">
                      <Globe size={18} /> Wikipedia Article
                    </h3>
                    <a 
                      href={selectedPlant['Wikipedia Link']} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Open in new tab
                    </a>
                  </div>
                  <iframe 
                    src={selectedPlant['Wikipedia Link'].replace('en.wikipedia.org', 'en.m.wikipedia.org')} 
                    className="w-full flex-grow border-none"
                    title={`Wikipedia article for ${selectedPlant['Plant Name']}`}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredTutorials.map((plant, idx) => (
          <div 
            key={idx} 
            className={`bg-white p-6 rounded-2xl border-2 ${selectedPlant?.['Plant Name'] === plant['Plant Name'] ? 'border-green-500 shadow-lg ring-4 ring-green-50' : 'border-slate-100 hover:border-green-400 hover:shadow-xl'} cursor-pointer transition-all duration-300 group`}
            onClick={() => handleSelect(plant)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner text-2xl">
                {getCategoryEmoji(plant['Category'])}
              </div>
              <span className="text-xs font-bold px-2 py-1 bg-slate-100 text-slate-500 rounded-full">{plant['Category']}</span>
            </div>
            <h3 className="font-extrabold text-xl text-slate-800 mb-1 group-hover:text-green-700 transition-colors">{plant['Plant Name']}</h3>
            <p className="text-slate-500 text-sm italic mb-4">{plant['Botanical Name']}</p>
            
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-auto pt-4 border-t border-slate-100">
              <span className="flex items-center gap-1" title="Sunlight"><Sun size={14} className="text-amber-500"/> Sun</span>
              <span className="flex items-center gap-1" title="Water"><Droplets size={14} className="text-blue-500"/> Water</span>
            </div>
          </div>
        ))}
      </div>
      
      {filteredTutorials.length === 0 && (
        <div className="text-center text-slate-500 py-16 bg-white rounded-3xl border border-slate-100 shadow-sm mt-8">
          <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <h3 className="text-xl font-bold text-slate-700 mb-2">No plants found</h3>
          <p>We couldn't find any plants matching "{searchTerm}". Try a different name.</p>
        </div>
      )}
    </div>
  );
}
