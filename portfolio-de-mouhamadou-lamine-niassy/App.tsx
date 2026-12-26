
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Menu, X, ArrowUp, Github, Linkedin, Instagram, Twitter, ChevronDown, ArrowUpRight } from 'lucide-react';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Services } from './pages/Services';
import { Resume } from './pages/Resume';
import { Portfolio } from './pages/Portfolio';
import { Contact } from './pages/Contact';
import { PERSONAL_INFO } from './constants';
import { CursorEffects, Magnetic } from './components/InteractionEffects';

const App: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reduceMotion = useReducedMotion();

  const navItems = [
    { id: 'hero', label: 'Accueil' },
    { id: 'about', label: 'Parcours' },
    { id: 'services', label: 'Expertises' },
    { id: 'resume', label: 'CV' },
    { id: 'portfolio', label: 'Projets' },
    { id: 'contact', label: 'Contact' },
  ];

  const serviceLinks = [
    { label: 'Développement web & mobile', detail: 'React, Laravel, Node.js' },
    { label: 'Réseaux & systèmes', detail: 'DNS, VPN, serveurs' },
    { label: 'Vidéosurveillance & IoT', detail: 'Caméras, ESP32, MQTT' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 50);
      setShowBackToTop(scrollY > 600);
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0);
      const sections = navItems.map(item => document.getElementById(item.id));
      const scrollPosition = scrollY + 120;

      sections.forEach(section => {
        if (section) {
          const sectionTop = section.offsetTop;
          const sectionHeight = section.offsetHeight;
          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            setActiveSection(section.id);
          }
        }
      });
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      window.scrollTo({ top: element.offsetTop - 80, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    setIsMenuOpen(false);
    setDropdownOpen(false);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const renderNavItem = (item: { id: string; label: string }) => {
    const linkClass = `text-[10px] font-black uppercase tracking-[0.2em] transition-all relative ${
      activeSection === item.id ? 'text-teal-light' : 'text-mist-muted hover:text-mist'
    }`;
    const activeDot = activeSection === item.id && (
      <motion.div layoutId="navDot" className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-pumpkin rounded-full" />
    );

    if (item.id !== 'services') {
      return (
        <a key={item.id} href={`#${item.id}`} onClick={(e) => scrollToSection(e, item.id)} className={linkClass}>
          {item.label}
          {activeDot}
        </a>
      );
    }

    return (
      <div
        key={item.id}
        className="relative"
        onMouseEnter={() => setDropdownOpen(true)}
        onMouseLeave={() => setDropdownOpen(false)}
        onFocus={() => setDropdownOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDropdownOpen(false);
        }}
      >
        <a
          href="#services"
          onClick={(e) => scrollToSection(e, 'services')}
          className={linkClass}
          aria-haspopup="menu"
          aria-expanded={dropdownOpen}
        >
          <span className="inline-flex items-center gap-1.5">
            {item.label}
            <ChevronDown size={12} className={`transition-transform duration-300 ${dropdownOpen ? 'rotate-180' : ''}`} />
          </span>
          {activeDot}
        </a>
        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="nav-dropdown"
            >
              {serviceLinks.map((link) => (
                <a
                  key={link.label}
                  role="menuitem"
                  href="#services"
                  onClick={(e) => scrollToSection(e, 'services')}
                  className="nav-dropdown-item"
                >
                  <span><strong>{link.label}</strong><small>{link.detail}</small></span>
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <CursorEffects />
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-500 ${scrolled ? 'glass-nav py-3 shadow-sm' : 'bg-transparent py-8'}`}>
        <div className="container mx-auto px-8 flex justify-between items-center">
          <a href="#hero" onClick={(e) => scrollToSection(e, 'hero')} className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-pumpkin rounded-xl flex items-center justify-center text-bottle font-black text-xl group-hover:rotate-12 transition-transform">M.L</div>
            <span className="text-mist font-black tracking-tighter text-xl">NIASSY</span>
          </a>

          <div className="hidden lg:flex items-center gap-12">
            {navItems.map(renderNavItem)}
            <Magnetic>
              <a
                href="#contact"
                onClick={(e) => scrollToSection(e, 'contact')}
                className="bg-pumpkin text-bottle px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-pumpkin-hover transition-all shadow-xl shadow-black/20"
              >
                Lancer un projet
              </a>
            </Magnetic>
          </div>

          <button className="lg:hidden text-mist" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={32} /> : <Menu size={32} />}
          </button>
        </div>
        <motion.div className="nav-progress" style={{ scaleX: scrollProgress }} aria-hidden="true" />
      </nav>

      {/* Menu Mobile */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            className="fixed inset-0 bg-surface z-[999] flex flex-col items-center justify-center p-12 lg:hidden"
          >
            <div className="flex flex-col gap-8 text-center">
              {navItems.map((item) => (
                <a key={item.id} href={`#${item.id}`} onClick={(e) => scrollToSection(e, item.id)} className="text-4xl font-black text-mist hover:text-teal-light transition-colors uppercase tracking-tighter">{item.label}</a>
              ))}
            </div>
            <div className="mt-16 flex gap-8">
              <a href={PERSONAL_INFO.socials.github} className="text-mist-muted hover:text-mist transition-colors"><Github size={32} /></a>
              <a href={PERSONAL_INFO.socials.linkedin} className="text-mist-muted hover:text-mist transition-colors"><Linkedin size={32} /></a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <Home />
        <About />
        <Services />
        <Resume />
        <Portfolio />
        <Contact />
      </main>

      {/* Footer Premium */}
      <footer className="bg-surface border-t border-line pt-32 pb-16 px-8 relative overflow-hidden">
        <div className="container mx-auto max-w-6xl relative z-10">
          <div className="grid lg:grid-cols-12 gap-16 mb-24">
            
            <div className="lg:col-span-6">
              <h2 className="text-5xl md:text-7xl font-black text-mist tracking-tighter leading-[0.9] mb-8">
                Prêt à construire <br />le <span className="text-teal-light">futur ?</span>
              </h2>
              <p className="text-xl text-mist-muted font-light max-w-md leading-relaxed">
                Fusionnons votre vision et mon expertise pour créer des expériences digitales hors du commun.
              </p>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-mist-muted mb-8">Navigation</h4>
              <ul className="space-y-4">
                {navItems.map(item => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} onClick={(e) => scrollToSection(e, item.id)} className="text-mist font-bold hover:text-teal-light transition-colors">{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-mist-muted mb-8">Réseaux</h4>
              <div className="flex flex-col gap-4">
                <a href={PERSONAL_INFO.socials.linkedin} className="group flex items-center gap-3 text-mist font-bold hover:text-teal-light transition-colors">
                  <Linkedin size={20} className="text-mist-muted group-hover:text-teal-light transition-colors" /> LinkedIn
                </a>
                <a href={PERSONAL_INFO.socials.github} className="group flex items-center gap-3 text-mist font-bold hover:text-teal-light transition-colors">
                  <Github size={20} className="text-mist-muted group-hover:text-mist transition-colors" /> GitHub
                </a>
                <a href={PERSONAL_INFO.socials.instagram} className="group flex items-center gap-3 text-mist font-bold hover:text-teal-light transition-colors">
                  <Instagram size={20} className="text-mist-muted group-hover:text-teal-light transition-colors" /> Instagram
                </a>
                <a href={PERSONAL_INFO.socials.twitter} className="group flex items-center gap-3 text-mist font-bold hover:text-teal-light transition-colors">
                  <Twitter size={20} className="text-mist-muted group-hover:text-teal-light transition-colors" /> Twitter
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center pt-16 border-t border-line gap-8">
            <div className="flex items-center gap-4">
               <div className="w-8 h-8 bg-pumpkin rounded-lg flex items-center justify-center text-bottle font-black text-sm">MLN</div>
               <span className="text-mist-muted text-[10px] font-black uppercase tracking-[0.4em]">Mouhamadou Lamine Niassy • © {new Date().getFullYear()}</span>
            </div>
            
            <button 
              onClick={scrollToTop}
              className="w-12 h-12 rounded-full border border-line flex items-center justify-center text-mist-muted hover:bg-pumpkin-hover hover:text-bottle hover:border-pumpkin transition-all"
            >
              <ArrowUp size={20} />
            </button>
            
            <div className="text-mist-muted text-[10px] font-black uppercase tracking-[0.4em]">
              <span className="footer-handle text-teal-light">#al_amine1903</span>
            </div>
          </div>
        </div>

        {/* Typographie géante décorative en fond */}
        <div className="absolute -bottom-20 -right-20 text-[20vw] font-black text-mist/5 -z-0 select-none pointer-events-none">
          NIASSY
        </div>
      </footer>
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 12 }}
            onClick={scrollToTop}
            className="back-to-top"
            aria-label="Retour en haut"
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
