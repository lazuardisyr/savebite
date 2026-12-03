'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const INTRO_KEY = 'savebite_intro_seen';

export function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {
      seen = false;
    }

    if (seen) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        // sessionStorage can be unavailable in privacy-restricted browsers
      }
      setVisible(false);
    }, 1800);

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

  const skip = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      // ignore storage failures, skip should always dismiss the intro
    }
    setVisible(false);
  };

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
            y: -24,
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          <div className="flex flex-col items-center px-6 pb-16">
            <motion.svg
              viewBox="0 0 128 128"
              className="h-32 w-32 sm:h-36 sm:w-36"
              fill="none"
              aria-hidden="true"
            >
              <g transform="translate(6 4)">
                <motion.path
                  d="M20 88H116"
                  stroke="#231F20"
                  strokeWidth="7"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M29 91C41 109 95 109 107 91"
                  stroke="#231F20"
                  strokeWidth="10"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M26 88C28 52 44 25 64 25C84 25 100 52 102 88"
                  stroke="#C85A32"
                  strokeWidth="8"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />
                <motion.path
                  d="M48 54C48 40 60 36 68 44C76 52 72 62 61 63"
                  stroke="#231F20"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.25 }}
                />
                <motion.circle
                  cx="55"
                  cy="59"
                  r="13"
                  fill="#C85A32"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.6, type: 'spring', stiffness: 320, damping: 18 }}
                  style={{ transformOrigin: '55px 59px' }}
                />
                <motion.circle
                  cx="74"
                  cy="55"
                  r="13"
                  fill="#231F20"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.68, type: 'spring', stiffness: 320, damping: 18 }}
                  style={{ transformOrigin: '74px 55px' }}
                />
              </g>
            </motion.svg>

            <motion.div
              className="mt-6 flex items-baseline font-serif text-5xl font-semibold tracking-tight sm:text-6xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.25 }}
            >
              <motion.span
                className="text-[#C85A32]"
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                transition={{ delay: 0.9, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                Save
              </motion.span>
              <motion.span
                className="text-[#231F20]"
                initial={{ y: 10 }}
                animate={{ y: 0 }}
                transition={{ delay: 1.02, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                Bite
              </motion.span>
            </motion.div>

            <motion.p
              className="mt-4 text-center font-mono text-[9px] font-medium tracking-[0.16em] text-[#231F20]/55 sm:text-[10px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.15, duration: 0.35 }}
            >
              Surplus Food Rescue &amp; DSA Distribution Network
            </motion.p>
          </div>

          <button
            type="button"
            onClick={skip}
            className="absolute bottom-6 right-6 rounded-md border border-[#E7E2D8] bg-[#FAF7F2]/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.08em] text-[#231F20]/55 transition-colors hover:border-[#C85A32] hover:text-[#C85A32] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#C85A32]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
