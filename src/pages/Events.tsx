import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useScroll } from 'framer-motion';
import { Nav } from '@/components/acm/Nav';
import { Footer } from '@/components/acm/Footer';
import { allEvents, ACMEvent, getAvailableYears, groupEventsByYear, YearGroup } from '@/components/acm/eventsData';
import { Calendar, MapPin, X, Globe, Building, Users, Search, Layers, Grid, Sparkles, ArrowUpRight, History } from 'lucide-react';
import { LogoPreloader } from '@/components/acm/LogoPreloader';

type Tab = 'upcoming' | 'ongoing' | 'past';
type EventType = 'All' | 'hackathon' | 'seminar' | 'workshop' | 'talk' | 'other';
type ViewMode = 'timeline' | 'grid';

const TYPE_COLORS: Record<string, string> = {
  hackathon: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
  seminar: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  workshop: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  talk: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  other: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
};

// ── Cursor Glow ──
const CursorGlow = () => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handle = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handle);
    return () => window.removeEventListener("mousemove", handle);
  }, []);
  return <div className="cursor-glow mix-blend-screen pointer-events-none" style={{ left: pos.x, top: pos.y }} />;
};

// ── Professional Mesh Gradient Background ──
const MeshGradientBackground = React.memo(() => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* SVG Grain Texture */}
      <svg className="fixed inset-0 w-full h-full opacity-[0.035] mix-blend-overlay pointer-events-none z-[2]">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>

      {/* Blurred mesh container */}
      <div className="absolute inset-0" style={{ filter: 'blur(100px)' }}>
        <motion.div
          animate={{
            x: ['-5%', '15%', '-10%', '-5%'],
            y: ['-10%', '10%', '5%', '-10%'],
            scale: [1, 1.15, 0.95, 1],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[5%] left-[10%] w-[45vw] h-[45vw] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.20) 0%, transparent 70%)' }}
        />
        <motion.div
          animate={{
            x: ['5%', '-20%', '10%', '5%'],
            y: ['10%', '-5%', '15%', '10%'],
            scale: [1, 1.1, 1.2, 1],
          }}
          transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute bottom-[5%] right-[5%] w-[55vw] h-[55vw] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)' }}
        />
        <motion.div
          animate={{
            x: ['0%', '10%', '-15%', '0%'],
            y: ['0%', '-15%', '10%', '0%'],
            scale: [0.9, 1.1, 1, 0.9],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 7 }}
          className="absolute top-[35%] left-[30%] w-[35vw] h-[35vw] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)' }}
        />
      </div>

      {/* Grid lines */}
      <div
        className="absolute inset-0 opacity-[0.06] z-[1]"
        style={{
          backgroundImage: 'linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
          maskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 60% at 50% 40%, black 30%, transparent 80%)',
        }}
      />
    </div>
  );
});

// ── 3D Hologram Event Card Component ──
const EventHologramCard = React.memo(React.forwardRef<HTMLDivElement, { event: ACMEvent; index: number; onClick: () => void }>(({ event, index, onClick }, ref) => {
  const localRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['8deg', '-8deg']);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-8deg', '8deg']);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = localRef.current?.getBoundingClientRect();
    if (rect) {
      const xPct = (e.clientX - rect.left) / rect.width - 0.5;
      const yPct = (e.clientY - rect.top) / rect.height - 0.5;
      x.set(xPct);
      y.set(yPct);
    }
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.94, y: 24 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      exit={{ opacity: 0, scale: 0.94, y: -20 }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      key={event.title + (event.startDate || event.date)}
    >
      <motion.div
        ref={localRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative cursor-pointer group h-full"
      >
        <div 
          className="h-full rounded-[24px] overflow-hidden bg-white/[0.02] border border-white/10 backdrop-blur-sm flex flex-col transition-all duration-500 group-hover:bg-white/[0.04] group-hover:border-cyan-500/40 group-hover:shadow-[0_0_35px_rgba(6,182,212,0.18)]"
        >
          {/* Image Container */}
          <div className="relative h-52 w-full overflow-hidden shrink-0 bg-[#030712]">
            <img
              src={event.images?.[0] || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80'}
              alt={event.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-70 grayscale-[30%] group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/30 to-transparent"></div>

            {/* Type badge */}
            <div className="absolute top-4 left-4 z-10">
              <span className={`px-2.5 py-1 rounded-md text-[9px] font-mono font-bold tracking-widest uppercase backdrop-blur-md border ${TYPE_COLORS[event.type] || TYPE_COLORS.other}`}>
                {event.type}
              </span>
            </div>
            
            {/* Mode + Price */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
              <span className={`px-2 py-1.5 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[9px] font-mono font-bold tracking-widest uppercase flex items-center gap-1.5 ${event.mode === 'online' ? 'text-blue-400' : 'text-amber-400'}`}>
                {event.mode === 'online' ? <Globe size={11} /> : <Building size={11} />}
                {event.mode}
              </span>
              <span className="bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1.5 rounded-md text-[9px] font-mono text-white font-bold">
                {event.price}
              </span>
            </div>

            {/* Year Stamp Ribbon */}
            <div className="absolute bottom-3 right-4 z-10">
              <span className="bg-cyan-500/10 border border-cyan-500/30 backdrop-blur-md text-cyan-300 px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">
                {event.year}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 flex flex-col flex-grow relative z-10 bg-[#030712]" style={{ transform: 'translateZ(20px)' }}>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-cyan-400 mb-3 uppercase tracking-widest font-bold">
              <div className="flex items-center gap-1.5">
                <Calendar size={12} className="text-cyan-500" />
                <span>{event.date ? `${event.date}, ${event.year}` : `${event.year}`}</span>
              </div>
              {event.maxCapacity && (
                <>
                  <span className="text-white/20">•</span>
                  <div className="flex items-center gap-1 text-purple-400">
                    <Users size={12} />
                    <span>{event.maxCapacity} Seats</span>
                  </div>
                </>
              )}
            </div>

            <h3 className="text-lg md:text-xl font-bold mb-3 text-white leading-snug line-clamp-2 tracking-tight group-hover:text-cyan-300 transition-colors duration-300">
              {event.title}
            </h3>

            <p className="text-slate-400 text-xs line-clamp-2 mb-4 leading-relaxed">
              {event.desc}
            </p>

            <div className="flex items-center justify-between text-slate-400 text-xs font-mono mt-auto pt-4 border-t border-white/5">
              <div className="flex items-center gap-1.5 truncate pr-2">
                <MapPin size={13} className="text-cyan-500 shrink-0" />
                <span className="truncate">{event.venue || 'Online / KARE'}</span>
              </div>
              <ArrowUpRight size={14} className="text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300 shrink-0" />
            </div>
          </div>
        </div>

        {/* Hover Glow */}
        <div className="absolute inset-0 bg-cyan-500/15 rounded-[24px] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 pointer-events-none"></div>
      </motion.div>
    </motion.div>
  );
}));

export default function Events() {
  const [activeTab, setActiveTab] = useState<Tab>('upcoming');
  const [activeType, setActiveType] = useState<EventType>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<'All' | number>('All');
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [activeScrollYear, setActiveScrollYear] = useState<number | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<ACMEvent | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => !sessionStorage.getItem('introPlayed'));

  const timelineContainerRef = useRef<HTMLDivElement>(null);

  // Scroll Progress for Glowing Laser Spine
  const { scrollYProgress } = useScroll({
    target: timelineContainerRef,
    offset: ["start 30%", "end 80%"]
  });
  const laserScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  // Reset tab scroll
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Derived event status counts
  const counts = useMemo(() => ({
    upcoming: allEvents.filter(e => e.status === 'upcoming').length,
    ongoing: allEvents.filter(e => e.status === 'ongoing').length,
    past: allEvents.filter(e => e.status === 'past').length,
  }), []);

  // Filtered past events
  const pastEvents = useMemo(() => allEvents.filter(e => e.status === 'past'), []);
  const availableYears = useMemo(() => getAvailableYears(pastEvents), [pastEvents]);

  // Event counts by year
  const yearCounts = useMemo(() => {
    const map: Record<number, number> = {};
    pastEvents.forEach(e => {
      map[e.year] = (map[e.year] || 0) + 1;
    });
    return map;
  }, [pastEvents]);

  // Filtered events overall
  const filteredEvents = useMemo(() => {
    return allEvents.filter(e => {
      // 1. Tab check
      if (e.status !== activeTab) return false;

      // 2. Type check
      if (activeType !== 'All' && e.type !== activeType) return false;

      // 3. Search query check
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = e.title.toLowerCase().includes(q);
        const matchDesc = e.desc.toLowerCase().includes(q);
        const matchVenue = (e.venue || '').toLowerCase().includes(q);
        const matchTags = e.tags?.some(t => t.toLowerCase().includes(q));
        const matchYear = e.year.toString().includes(q);
        if (!matchTitle && !matchDesc && !matchVenue && !matchTags && !matchYear) return false;
      }

      // 4. Year check (for Past events in Grid Mode)
      if (activeTab === 'past' && selectedYear !== 'All' && viewMode === 'grid') {
        if (e.year !== selectedYear) return false;
      }

      return true;
    }).sort((a, b) => {
      const t1 = a.startDate ? new Date(a.startDate).getTime() : 0;
      const t2 = b.startDate ? new Date(b.startDate).getTime() : 0;
      return activeTab === 'past' ? t2 - t1 : t1 - t2;
    });
  }, [activeTab, activeType, searchQuery, selectedYear, viewMode]);

  // Grouped Past Events (for Timeline Mode)
  const groupedPastEvents: YearGroup[] = useMemo(() => {
    if (activeTab !== 'past') return [];
    const groups = groupEventsByYear(filteredEvents);
    if (selectedYear !== 'All' && viewMode === 'timeline') {
      return groups.filter(g => g.year === selectedYear);
    }
    return groups;
  }, [activeTab, filteredEvents, selectedYear, viewMode]);

  // Scroll Spy for Year Sections
  useEffect(() => {
    if (activeTab !== 'past' || viewMode !== 'timeline') return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      for (const year of availableYears) {
        const section = document.getElementById(`year-section-${year}`);
        if (section) {
          const top = section.offsetTop;
          const height = section.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveScrollYear(year);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab, viewMode, availableYears]);

  // Smooth Scroll to Year Section
  const scrollToYearSection = (year: number | 'All') => {
    setSelectedYear(year);
    if (year === 'All') {
      const topEl = document.getElementById('past-events-start');
      if (topEl) {
        const targetPos = topEl.getBoundingClientRect().top + window.scrollY - 160;
        window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
      }
    } else {
      const el = document.getElementById(`year-section-${year}`);
      if (el) {
        const targetPos = el.getBoundingClientRect().top + window.scrollY - 160;
        window.scrollTo({ top: Math.max(0, targetPos), behavior: 'smooth' });
      }
    }
  };

  const handleEventClick = (event: ACMEvent) => {
    setSelectedEvent(event);
    setSelectedImage(event.images && event.images.length > 0 ? event.images[0] : null);
    document.body.style.overflow = 'hidden';
  };

  const closeEvent = () => {
    setSelectedEvent(null);
    setSelectedImage(null);
    document.body.style.overflow = '';
  };

  return (
    <>
      <AnimatePresence>
        {loading && <LogoPreloader onComplete={() => { sessionStorage.setItem('introPlayed', 'true'); setLoading(false); }} />}
      </AnimatePresence>

      {!loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="min-h-screen bg-[#030712] text-white font-sans selection:bg-cyan-500/30 selection:text-cyan-200 overflow-x-hidden relative flex flex-col"
        >
          <MeshGradientBackground />
          <Nav />
          <CursorGlow />

          <main className="flex-grow pt-32 pb-28 container mx-auto px-4 sm:px-6 max-w-7xl relative z-10">

            {/* Header Title Section */}
            <div className="mb-12">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-[10px] font-bold tracking-[0.4em] uppercase mb-4">
                <Sparkles size={14} className="animate-pulse text-cyan-400" />
                <span>KARE ACM Chapter</span>
              </div>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tighter text-white mb-6">
                Explore Events
              </h1>

              {/* Main Status Tab Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div className="inline-flex p-1.5 bg-[#0a0a0c]/80 border border-white/10 rounded-full backdrop-blur-md shadow-2xl">
                  {(['upcoming', 'ongoing', 'past'] as Tab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => { setActiveTab(tab); setActiveType('All'); setSelectedYear('All'); setSearchQuery(''); }}
                      className={`relative px-6 py-2.5 rounded-full text-[11px] font-bold tracking-widest uppercase transition-all duration-300 flex items-center gap-2 ${activeTab === tab ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      {activeTab === tab && (
                        <motion.div
                          layoutId="activeStatusTab"
                          className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-cyan-500/30 to-purple-500/20 border border-cyan-400/40 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        {tab === 'past' && <History size={13} className="text-cyan-400" />}
                        {tab}
                      </span>
                      <span className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors duration-300 ${activeTab === tab ? 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/30' : 'bg-white/5 text-slate-500'}`}>
                        {counts[tab]}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search Input Bar */}
                <div className="relative w-full sm:w-72">
                  <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search events, tags, venue..."
                    className="w-full pl-10 pr-9 py-2.5 bg-[#0a0a0c]/80 border border-white/10 focus:border-cyan-500/50 rounded-full text-xs text-white placeholder:text-slate-500 focus:outline-none backdrop-blur-md transition-all shadow-inner"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Event Type Filter Pills */}
              <div className="flex flex-wrap gap-2.5">
                {(['All', 'hackathon', 'seminar', 'workshop', 'talk', 'other'] as EventType[]).map((type) => {
                  const isActive = activeType === type;
                  let colorText = 'text-cyan-400';
                  let colorBg = 'bg-cyan-400';
                  let borderClass = 'border-cyan-500/30 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]';
                  
                  if (type === 'hackathon') { colorText = 'text-purple-400'; colorBg = 'bg-purple-400'; borderClass = 'border-purple-500/30 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.2)]'; }
                  if (type === 'seminar') { colorText = 'text-blue-400'; colorBg = 'bg-blue-400'; borderClass = 'border-blue-500/30 bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.2)]'; }
                  if (type === 'workshop') { colorText = 'text-emerald-400'; colorBg = 'bg-emerald-400'; borderClass = 'border-emerald-500/30 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.2)]'; }
                  if (type === 'talk') { colorText = 'text-amber-400'; colorBg = 'bg-amber-400'; borderClass = 'border-amber-500/30 bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.2)]'; }

                  return (
                    <button
                      key={type}
                      onClick={() => setActiveType(type)}
                      className={`group flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-mono tracking-widest uppercase border transition-all duration-300 ${
                        isActive
                          ? `${borderClass} ${colorText}`
                          : 'bg-[#0a0a0c]/60 border-white/10 text-slate-400 hover:bg-white/5 hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${isActive ? colorBg + ' shadow-[0_0_8px_currentColor]' : 'bg-slate-600 group-hover:bg-slate-400'}`}></span>
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ── STICKY GLASSMORPHIC YEAR TIMELINE NAVIGATOR (Visible in Past Tab) ── */}
            <AnimatePresence>
              {activeTab === 'past' && (
                <motion.div
                  initial={{ opacity: 0, y: -15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="sticky top-20 z-40 mb-12 p-3 bg-[#030712]/90 backdrop-blur-xl border border-cyan-500/20 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.6)] flex flex-wrap items-center justify-between gap-4"
                  id="past-events-start"
                >
                  {/* Year Segment Pills */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest pl-2 pr-1 shrink-0 flex items-center gap-1.5">
                      <History size={13} />
                      Year Archive:
                    </span>

                    {/* All Years Pill */}
                    <button
                      onClick={() => scrollToYearSection('All')}
                      className={`relative px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                        selectedYear === 'All'
                          ? 'text-cyan-300 font-extrabold'
                          : 'text-slate-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {selectedYear === 'All' && (
                        <motion.div
                          layoutId="activeYearPill"
                          className="absolute inset-0 bg-cyan-500/20 border border-cyan-400/40 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                          transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
                        />
                      )}
                      <span className="relative z-10">ALL</span>
                      <span className={`relative z-10 px-1.5 py-0.5 rounded text-[9px] ${selectedYear === 'All' ? 'bg-cyan-400/30 text-cyan-200' : 'bg-white/5 text-slate-500'}`}>
                        {counts.past}
                      </span>
                    </button>

                    {/* Individual Year Pills */}
                    {availableYears.map((year) => {
                      const isSelected = selectedYear === year;
                      const isScrolledActive = activeScrollYear === year && selectedYear === 'All';

                      return (
                        <button
                          key={year}
                          onClick={() => scrollToYearSection(year)}
                          className={`relative px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                            isSelected || isScrolledActive
                              ? 'text-cyan-300 font-extrabold'
                              : 'text-slate-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          {(isSelected || isScrolledActive) && (
                            <motion.div
                              layoutId="activeYearPill"
                              className="absolute inset-0 bg-cyan-500/20 border border-cyan-400/40 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                              transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}
                            />
                          )}
                          <span className="relative z-10">{year}</span>
                          <span className={`relative z-10 px-1.5 py-0.5 rounded text-[9px] ${isSelected || isScrolledActive ? 'bg-cyan-400/30 text-cyan-200' : 'bg-white/5 text-slate-500'}`}>
                            {yearCounts[year] || 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* View Mode Toggle Button */}
                  <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10 shrink-0">
                    <button
                      onClick={() => setViewMode('timeline')}
                      title="Timeline Segregated View"
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                        viewMode === 'timeline'
                          ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] font-extrabold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Layers size={13} />
                      <span className="hidden sm:inline">Timeline</span>
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      title="Unified Grid View"
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                        viewMode === 'grid'
                          ? 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.4)] font-extrabold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Grid size={13} />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── EVENTS CONTENT AREA ── */}
            {activeTab === 'past' && viewMode === 'timeline' ? (
              /* ────── TIMELINE VIEW (YEAR SEGREGATED WITH SCROLL LASER) ────── */
              <div ref={timelineContainerRef} className="relative pl-8 sm:pl-14 md:pl-20 space-y-24">

                {/* Vertical Laser Spine Line */}
                <div className="absolute left-3 sm:left-5 md:left-7 top-0 bottom-0 w-[3px] bg-white/[0.06] z-0 rounded-full">
                  <motion.div
                    style={{ scaleY: laserScaleY, transformOrigin: 'top center' }}
                    className="w-full h-full rounded-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                  >
                    <div className="w-full h-full bg-gradient-to-b from-cyan-400 via-purple-500 to-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.6),0_0_5px_rgba(139,92,246,0.4)] rounded-full" />
                  </motion.div>
                </div>

                {groupedPastEvents.length > 0 ? (
                  groupedPastEvents.map((group, groupIdx) => (
                    <motion.section
                      key={group.year}
                      id={`year-section-${group.year}`}
                      className="relative scroll-mt-44"
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {/* Year Section Header */}
                      <motion.div
                        className="flex items-center gap-4 mb-10 relative z-10"
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-60px" }}
                        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {/* Glowing Interactive Year Node Marker */}
                        <div
                          onClick={() => scrollToYearSection(group.year)}
                          className="absolute -left-8 sm:-left-9 md:-left-13 top-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer group/node"
                        >
                          {/* Outer Pulse Ring */}
                          <div className="absolute inset-0 w-10 h-10 -m-2 rounded-full bg-cyan-400/10 animate-ping opacity-50 group-hover/node:opacity-80" />
                          {/* Main Node */}
                          <div className="relative w-7 h-7 rounded-full bg-[#030712] border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.7)] group-hover/node:border-purple-400 group-hover/node:shadow-[0_0_25px_rgba(139,92,246,0.6)] transition-all duration-300">
                            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 group-hover/node:bg-purple-400 transition-colors duration-300 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                          </div>
                        </div>

                        {/* Year Title + Count Badge */}
                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
                          <h2 className="text-4xl sm:text-6xl font-black font-mono tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-purple-400 drop-shadow-[0_0_30px_rgba(6,182,212,0.35)] select-none">
                            {group.year}
                          </h2>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-cyan-400/90 uppercase font-bold tracking-[0.15em] bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-1.5 rounded-full">
                              {group.events.length} {group.events.length === 1 ? 'Event' : 'Events'}
                            </span>
                            <span className="hidden sm:inline-block text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                              Conducted
                            </span>
                          </div>
                        </div>

                        {/* Gradient divider line */}
                        <div className="flex-grow h-[1px] bg-gradient-to-r from-cyan-500/40 via-purple-500/20 to-transparent ml-2" />
                      </motion.div>

                      {/* Year Events Grid with Staggered Reveal */}
                      <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        style={{ perspective: '1200px' }}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true, margin: "-40px" }}
                        variants={{
                          hidden: {},
                          visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } }
                        }}
                      >
                        {group.events.map((event, index) => (
                          <EventHologramCard
                            key={event.title + (event.startDate || event.date || index)}
                            event={event}
                            index={index}
                            onClick={() => handleEventClick(event)}
                          />
                        ))}
                      </motion.div>

                      {/* Subtle Year Section Separator */}
                      {groupIdx < groupedPastEvents.length - 1 && (
                        <div className="mt-16 flex items-center justify-center">
                          <div className="w-1/4 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/15 to-transparent" />
                        </div>
                      )}
                    </motion.section>
                  ))
                ) : (
                  /* Empty state for filtered timeline */
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-20 text-center flex flex-col items-center justify-center border border-white/5 rounded-[2.5rem] bg-white/[0.02]"
                  >
                    <div className="w-14 h-14 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-5">
                      <Search size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No matching events found</h3>
                    <p className="text-slate-400 text-xs max-w-sm">
                      Try clearing your search term or adjusting filters.
                    </p>
                    <button
                      onClick={() => { setActiveType('All'); setSelectedYear('All'); setSearchQuery(''); }}
                      className="mt-6 px-5 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      Clear Filters
                    </button>
                  </motion.div>
                )}

              </div>
            ) : (
              /* ────── UNIFIED GRID VIEW (UPCOMING, ONGOING OR GRID PAST) ────── */
              <div className="w-full">
                {filteredEvents.length > 0 ? (
                  <motion.div
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredEvents.map((event, index) => (
                        <EventHologramCard
                          key={event.title + event.startDate}
                          event={event}
                          index={index}
                          onClick={() => handleEventClick(event)}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  /* Empty State */
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-24 text-center flex flex-col items-center justify-center border border-white/5 rounded-[3rem] bg-white/[0.02]"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6">
                      <Calendar size={24} />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">No events found</h3>
                    <p className="text-slate-400 text-sm max-w-sm">
                      We couldn't find any {activeType !== 'All' ? activeType : ''} events in this section.
                    </p>
                    <button
                      onClick={() => { setActiveType('All'); setSelectedYear('All'); setSearchQuery(''); setActiveTab('past'); }}
                      className="mt-8 px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-xs font-bold uppercase tracking-widest text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      Clear Filters
                    </button>
                  </motion.div>
                )}
              </div>
            )}

          </main>

          <Footer />

          {/* Event Detail Modal */}
          <AnimatePresence>
            {selectedEvent && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm"
              >
                <div className="absolute inset-0 cursor-pointer" onClick={closeEvent} />

                <motion.div
                  initial={{ scale: 0.95, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0, y: 20 }}
                  transition={{ type: "spring", damping: 25, stiffness: 300 }}
                  className="relative w-full max-w-4xl bg-[#030712] border border-cyan-500/30 rounded-[2rem] overflow-hidden shadow-[0_0_80px_rgba(6,182,212,0.2)] flex flex-col max-h-[90vh] z-10"
                >
                  <button
                    onClick={closeEvent}
                    className="absolute top-4 right-4 z-20 w-10 h-10 bg-black/40 backdrop-blur-md border border-white/10 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-cyan-500 hover:border-cyan-500 transition-all shadow-lg"
                  >
                    <X size={18} />
                  </button>

                  <div className="overflow-y-auto flex-1 flex flex-col md:flex-row">
                    {/* Left: Imagery */}
                    <div className="w-full md:w-1/2 flex flex-col bg-[#050b14]">
                      <div className="relative h-64 md:h-80 w-full shrink-0">
                        <img
                          src={selectedImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80'}
                          alt={selectedEvent.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] md:from-[#050b14] via-transparent to-transparent"></div>
                        <div className="absolute bottom-4 left-6 flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded border text-[9px] font-mono font-bold tracking-widest uppercase backdrop-blur-md ${TYPE_COLORS[selectedEvent.type] || TYPE_COLORS.other}`}>
                            {selectedEvent.type}
                          </span>
                          <span className="bg-cyan-500/20 border border-cyan-400/30 backdrop-blur-md text-cyan-300 px-2.5 py-1 rounded text-[9px] font-mono font-bold">
                            {selectedEvent.year}
                          </span>
                        </div>
                      </div>

                      {/* Image Gallery Thumbnails */}
                      {selectedEvent.images && selectedEvent.images.length > 1 && (
                        <div className="p-6 grid grid-cols-3 sm:grid-cols-4 gap-2">
                          {selectedEvent.images.map((img, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedImage(img)}
                              className={`relative aspect-square rounded-lg overflow-hidden border transition-all ${selectedImage === img ? 'border-cyan-400 scale-105 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'border-white/10 opacity-60 hover:opacity-100'}`}
                            >
                              <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right: Details */}
                    <div className="w-full md:w-1/2 p-8 flex flex-col border-l border-white/5">
                      <div className="mb-6">
                        <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight mb-4">
                          {selectedEvent.title}
                        </h2>
                        <div className="flex flex-col gap-2 text-sm text-slate-400 font-mono">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-cyan-400" />
                            <span>{selectedEvent.date ? `${selectedEvent.date}, ${selectedEvent.year}` : `${selectedEvent.year}`}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-cyan-400" />
                            <span>{selectedEvent.venue || 'TBD'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {selectedEvent.mode === 'online' ? <Globe size={14} className="text-cyan-400" /> : <Building size={14} className="text-cyan-400" />}
                            <span className="capitalize">{selectedEvent.mode}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-cyan-400 font-bold">Price:</span>
                            <span className="text-white bg-white/10 px-2 py-0.5 rounded text-xs">{selectedEvent.price}</span>
                          </div>
                          {selectedEvent.maxCapacity && (
                            <div className="flex items-center gap-2">
                              <Users size={14} className="text-cyan-400" />
                              <span className="text-cyan-400 font-bold">Capacity:</span>
                              <span className="text-white">{selectedEvent.maxCapacity} Participants</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <hr className="border-white/5 mb-6" />

                      <div className="flex-1">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-3">About the Event</h4>
                        <p className="text-slate-300 text-sm leading-relaxed mb-6 whitespace-pre-line">
                          {selectedEvent.desc}
                        </p>

                        {selectedEvent.tags && selectedEvent.tags.length > 0 && (
                          <div className="mb-6">
                            <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-3">Tags</h4>
                            <div className="flex flex-wrap gap-2">
                              {selectedEvent.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-slate-300 text-xs font-mono">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-6 mt-auto">
                        {selectedEvent.status === 'upcoming' ? (
                          <button
                            onClick={() => alert(`Registration requested for: ${selectedEvent.title}`)}
                            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-black uppercase tracking-widest text-xs rounded-xl transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-[1.02] active:scale-[0.98]"
                          >
                            Register Now
                          </button>
                        ) : (
                          <button
                            disabled
                            className="w-full py-4 bg-white/5 text-slate-500 font-black uppercase tracking-widest text-xs rounded-xl border border-white/5 cursor-not-allowed"
                          >
                            Event Concluded
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      )}
    </>
  );
}
