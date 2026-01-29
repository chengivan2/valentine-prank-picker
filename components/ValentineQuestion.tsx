import React, { useState } from 'react';
import { useCursor } from '../context/CursorContext';
import { PrankState } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import canvasConfetti from 'canvas-confetti';

const ValentineQuestion: React.FC = () => {
  const { prankState, triggerPrank } = useCursor();
  const [showModal, setShowModal] = useState(false);

  const handleYesClick = () => {
    setShowModal(true);
    triggerConfetti();
  };

  const handleNoClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // If the prank is already active, don't do anything
    if (prankState !== PrankState.IDLE) return;

    e.preventDefault();
    e.stopPropagation();

    let x = e.clientX;
    let y = e.clientY;

    // If clicked programmatically or somehow without coordinates, use button center
    if (x === 0 && y === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    triggerPrank(x, y);
  };

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 60 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      canvasConfetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      canvasConfetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 relative z-10">
      {/* Overlay to block clicks during prank */}
      {prankState !== PrankState.IDLE && (
        <div className="fixed inset-0 z-40 bg-transparent cursor-none" />
      )}

      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl p-8 md:p-12 shadow-2xl flex flex-col items-center max-w-lg w-full text-center border-4 border-pink-200"
      >
        <motion.div 
            animate={{ 
                rotate: [0, -5, 5, -5, 0],
                scale: [1, 1.05, 1] 
            }}
            transition={{ 
                duration: 2, 
                repeat: Infinity,
                repeatDelay: 1 
            }}
            className="text-6xl mb-6"
        >
            💌
        </motion.div>
        
        <h1 className="font-['Pacifico'] text-4xl md:text-5xl text-pink-500 mb-8">
          Will you be my Valentine?
        </h1>
        
        <div className="flex flex-col md:flex-row gap-6 w-full justify-center items-center mt-4">
          <button 
            onClick={handleYesClick}
            className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-3 px-12 rounded-full text-xl shadow-lg transform transition hover:scale-105 active:scale-95 w-full md:w-auto cursor-none"
            // Important: We use cursor-none even on buttons because we are using a custom cursor
          >
            Yes! 😊
          </button>
          
          <div className="relative">
            <button 
              data-id="no-button"
              onClick={handleNoClick}
              className="bg-gray-300 text-gray-600 font-bold py-3 px-12 rounded-full text-xl shadow-inner cursor-none"
            >
              No 😢
            </button>
          </div>
        </div>
      </motion.div>

      {/* Success Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 cursor-auto"
            onClick={() => setShowModal(false)}
          >
            <motion.div 
              initial={{ scale: 0.5, y: 100 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 100 }}
              className="bg-white rounded-3xl p-12 flex flex-col items-center text-center max-w-md w-full relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute inset-0 bg-pink-100 opacity-30"></div>
              
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="text-9xl mb-6 relative z-10"
              >
                ❤️
              </motion.div>
              
              <h2 className="font-['Pacifico'] text-4xl text-pink-600 mb-4 relative z-10">
                Yay! I love you!
              </h2>
              <p className="text-gray-600 text-lg relative z-10">
                You've made me the happiest person on earth!
              </p>
              
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="mt-8 text-pink-400 hover:text-pink-600 underline z-10 cursor-pointer"
                style={{ cursor: 'pointer' }}
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ValentineQuestion;