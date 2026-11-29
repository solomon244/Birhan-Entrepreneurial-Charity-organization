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
          className={`absolute inset-0 -z-20 h-full w-full object-cover object-[center_35%] ${reduce ? '' : 'transition-[opacity,transform] duration-[1400ms] ease-in-out'} ${n === i ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]'}`} />
      ))}
      {/* Overlays are light on purpose: the photo stays clear and only the area behind the text is darkened. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/90 via-navy/45 to-transparent md:hidden" aria-hidden="true" />
      <div className="absolute inset-y-0 left-0 -z-10 hidden w-[62%] bg-gradient-to-r from-navy/90 via-navy/65 to-transparent md:block" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 -z-10 hidden h-24 bg-gradient-to-t from-navy/40 to-transparent md:block" aria-hidden="true" />
      <div className="mx-auto flex min-h-[440px] max-w-6xl flex-col justify-end px-5 pb-12 pt-24 md:min-h-[540px] md:justify-center md:pb-14 md:pt-28">
        <motion.h1 initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="max-w-xl text-3xl font-extrabold leading-[1.15] [text-shadow:0_2px_14px_rgba(0,0,0,0.45)] sm:text-4xl lg:text-[2.6rem]">
          <span className="block text-amber">{t.heroLine1}</span>{t.heroLine2}
        </motion.h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/programs" className="rounded-full bg-amber px-6 py-3 font-bold text-navy hover:brightness-95">{t.ctaPrograms}</Link>
          <Link to="/membership" className="rounded-full border-2 border-white px-6 py-3 font-bold text-white hover:bg-white hover:text-navy">{t.ctaMember}</Link>
        </div>
      </div>
    </section>
  );
}
