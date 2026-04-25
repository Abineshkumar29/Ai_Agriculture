import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Leaf, Sprout, ShieldCheck, Sun, Video } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/', icon: <Sun size={18} /> },
    { name: 'Disease Detector', path: '/disease', icon: <ShieldCheck size={18} /> },
    { name: 'Recommendations', path: '/crop', icon: <Sprout size={18} /> },
    { name: 'Fertilizer Guide', path: '/fertilizer', icon: <Leaf size={18} /> },
    { name: 'Tutorials', path: '/tutorials', icon: <Video size={18} /> },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-green-800 shadow-md py-3' : 'bg-green-800 shadow-sm py-4'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-white p-1 rounded-xl shadow-lg shadow-green-600/30">
              <img src="/favicon.png" alt="AgriVision Logo" className="w-8 h-8 rounded-lg" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-white drop-shadow-md">
              AgriVision <span className="text-green-600">AI</span>
            </span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-1.5 font-medium text-sm transition-colors hover:text-green-600 ${
                  location.pathname === link.path 
                    ? 'text-green-400' 
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                {link.icon}
                {link.name}
              </Link>
            ))}
          </div>

          <div className="md:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-white hover:text-green-400 transition-colors"
            >
              {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full glass bg-white/95 border-b border-gray-200 py-4 px-4 shadow-xl flex flex-col gap-4">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 p-3 rounded-xl font-medium ${
                location.pathname === link.path 
                  ? 'bg-green-50 text-green-700' 
                  : 'text-slate-600'
              }`}
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
