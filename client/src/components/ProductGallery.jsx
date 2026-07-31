import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProductGallery({ images = [] }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : ['/placeholder.png'];

  return (
    <div className="grid gap-4 lg:grid-cols-[80px_1fr]">
      <div className="flex gap-3 overflow-x-auto lg:flex-col lg:overflow-visible">
        {list.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border transition ${
              active === i ? 'border-accent ring-2 ring-accent/30' : 'border-white/10 hover:border-white/25'
            }`}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div className="relative aspect-square overflow-hidden rounded-3xl border border-white/5 bg-ink-900 shadow-card">
        <AnimatePresence mode="wait">
          <motion.img
            key={active}
            src={list[active]}
            alt=""
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>
      </div>
    </div>
  );
}
