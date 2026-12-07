'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SaveBiteLogo } from '@/components/ui/SaveBiteLogo';

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 2600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="SaveBite introduction"
          className="savebite-splash fixed inset-0 z-50 flex items-center justify-center bg-[#FAF7F2]"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -32,
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <div className="flex flex-col items-center px-6 pb-16">
            <SaveBiteLogo
              className="h-32 w-32 text-[#2D1810] sm:h-36 sm:w-36"
              animated
            />

            <motion.div
              className="mt-6 flex items-baseline font-serif text-5xl font-semibold tracking-tight sm:text-6xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 0.3 }}
            >
              <motion.span
                className="text-[#C85A32]"
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                transition={{ delay: 1.5, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                Save
              </motion.span>
              <motion.span
                className="text-[#2D1810]"
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                transition={{ delay: 1.62, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                Bite
              </motion.span>
            </motion.div>

            <motion.p
              className="mt-4 text-center font-mono text-[9px] font-medium tracking-[0.16em] text-[#2D1810]/55 sm:text-[10px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.85, duration: 0.35 }}
            >
              Surplus Food Rescue &amp; DSA Distribution Network
            </motion.p>
          </div>

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-6 right-6 rounded-md border border-[#E7E2D8] bg-[#FAF7F2]/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#2D1810]/55 transition-colors hover:border-[#C85A32] hover:text-[#C85A32] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A32]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
