
import React from 'react';
import { motion } from 'framer-motion';
import { Layout, Cpu, Network, Camera } from 'lucide-react';
import { SERVICES } from '../constants';
import { Reveal, Tilt } from '../components/InteractionEffects';

export const Services: React.FC = () => {
  const icons = [<Layout />, <Network />, <Camera />, <Cpu />];

  return (
    <section id="services" className="py-32 px-6 bg-surface scroll-mt-20">
      <div className="container mx-auto max-w-6xl">
        <div className="grid lg:grid-cols-12 gap-16">
          <Reveal className="lg:col-span-4">
            <span className="mb-5 block text-[10px] font-black uppercase tracking-[.3em] text-teal-light">Du code au terrain</span>
            <h2 className="text-4xl font-light text-mist mb-6 tracking-tight">Mes domaines <br /><span className="font-bold italic">d’intervention.</span></h2>
            <p className="text-mist-muted font-light leading-relaxed mb-8">
              Développement, infrastructures et systèmes connectés : un profil polyvalent, de l’interface aux équipements sur site.
            </p>
            <a href="#resume" className="flex items-center gap-4 group">
              <span className="w-10 h-[1px] bg-pumpkin group-hover:w-16 transition-all" />
              <span className="text-xs font-bold uppercase tracking-widest text-teal-light">Voir le parcours</span>
            </a>
          </Reveal>

          <div className="lg:col-span-8 grid md:grid-cols-2 gap-8">
            {SERVICES.map((service, idx) => (
              <Tilt key={idx} maxTilt={4}>
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-10 rounded-[40px] card-premium tilt-card"
                data-cursor="Explorer"
              >
                <div className="w-12 h-12 text-teal-light mb-8 border-b border-line pb-4">
                  {React.cloneElement(icons[idx] as React.ReactElement<any>, { size: 28, strokeWidth: 1.5 })}
                </div>
                <h3 className="text-xl font-bold text-mist mb-4">{service.title}</h3>
                <p className="text-mist-muted font-light text-sm leading-relaxed">
                  {service.description}
                </p>
              </motion.div>
              </Tilt>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
