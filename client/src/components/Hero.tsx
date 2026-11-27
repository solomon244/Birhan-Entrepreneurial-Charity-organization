import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useLang } from '../i18n';
import { useSite } from '../site';

// Sample illustrations ship with the site. They are replaced by real photos set in Admin > Website settings.
const SAMPLES = ['/sample/hero-1.svg', '/sample/hero-2.svg', '/sample/hero-3.svg', '/sample/hero-4.svg', '/sample/hero-5.svg'];
const SLIDE_MS = 5500;

export default function Hero() {
  const { t } = useLang();
  const site = useSite();
  const reduce = useReducedMotion();
  const real = ['hero.image', 'hero.image2', 'hero.image3'].map((k) => site[k]).filter(Boolean);
  const images = real.length ? real : SAMPLES;
  const [i, setI] = useState(0);

  useEffect(() => { setI(0); images.forEach((src) => { const im = new Image(); im.src = src; }); }, [images.join('|')]); // preload so slides never flash blank
  useEffect(() => {
    if (images.length < 2) return;
    // The images are decorative backgrounds, so they simply advance on their own: no controls, no pausing.
    const id = setInterval(() => setI((n) => (n + 1) % images.length), SLIDE_MS);
    return () => clearInterval(id);
  }, [images.length]);

  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      {images.map((src, n) => (
        <img key={src} src={src} alt="" aria-hidden="true" decoding="async"
          className={`absolute inset-0 -z-20 h-full w-full object-cover ${reduce ? '' : 'transition-[opacity,transform] duration-[1400ms] ease-in-out'} ${n === i ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`} />
      ))}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/95 via-navy/60 to-navy/35" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-5 pt-20 pb-12 md:pt-28 md:pb-14 min-h-[380px] md:min-h-[440px] flex flex-col justify-end">
        <motion.h1 initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="max-w-4xl text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.15]">
          <span className="block text-amber">{t.heroLine1}</span>{t.heroLine2}
        </motion.h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/programs" className="bg-amber text-navy font-bold px-6 py-3 rounded-full hover:brightness-95">{t.ctaPrograms}</Link>
          <Link to="/membership" className="border-2 border-white text-white font-bold px-6 py-3 rounded-full hover:bg-white hover:text-navy">{t.ctaMember}</Link>
        </div>
      </div>
    </section>
  );
}
