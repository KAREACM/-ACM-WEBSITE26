import React from 'react';
import { Mail, Github, Linkedin, Instagram } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="py-12 bg-black border-t border-white/10">
      <div className="container mx-auto px-6 text-center">
        <div className="w-16 h-16 mx-auto mb-6 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <img src="/assets/images/logo/acm_logo.png" alt="KARE ACM Logo" className="w-full h-full object-contain" />
        </div>
        
        {/* Social and Contact Links */}
        <div className="flex justify-center items-center gap-6 mb-6">
          <a href="mailto:kareacm@klu.ac.in" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10 transition-all" title="Email Us">
            <Mail size={16} />
          </a>
          <a href="https://github.com/KAREACM" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10 transition-all" title="GitHub">
            <Github size={16} />
          </a>
          <a href="https://www.instagram.com/acm_kare" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10 transition-all" title="Instagram">
            <Instagram size={16} />
          </a>
          <a href="https://www.linkedin.com/company/acmkare/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:border-cyan-400/50 hover:bg-cyan-500/10 transition-all" title="LinkedIn">
            <Linkedin size={16} />
          </a>
        </div>

        <p className="text-[10px] text-slate-500 font-bold tracking-[0.5em] uppercase">
          © 2026 Kalasalingam Academy KARE ACM Student Chapter
        </p>
      </div>
    </footer>
  );
};
