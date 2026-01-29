import React, { useEffect, useRef } from 'react';
import { motion, useAnimation, useMotionValue } from 'framer-motion';
import { useCursor } from '../context/CursorContext';
import { PrankState } from '../types';

const CustomCursor: React.FC = () => {
  const { prankState, setPrankState, isInsideWindow, prankTriggerCoords } = useCursor();
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const controls = useAnimation();
  const handControls = useAnimation();
  
  // Track real mouse to calculate offset
  const realMouse = useRef({ x: -100, y: -100 });
  // Offset to keep the cursor "hijacked" at the new position relative to real mouse
  const mouseOffset = useRef({ x: 0, y: 0 });
  // Ref to the blocking overlay so we can skip it during collision detection
  const blockingOverlayRef = useRef<HTMLDivElement>(null);

  // Hide system cursor when prank is active or after being pranked
  useEffect(() => {
    if (prankState !== PrankState.IDLE) {
      document.documentElement.style.cursor = 'none';
    } else if (mouseOffset.current.x !== 0 || mouseOffset.current.y !== 0) {
      // Keep system cursor hidden after prank (offset is still active)
      document.documentElement.style.cursor = 'none';
    } else {
      document.documentElement.style.cursor = 'auto';
    }

    return () => {
      document.documentElement.style.cursor = 'auto';
    };
  }, [prankState]);

  // Reset offset when mouse enters window
  useEffect(() => {
    if (isInsideWindow) {
      mouseOffset.current = { x: 0, y: 0 };
    }
  }, [isInsideWindow]);

  // Handle manual trigger (e.g. click on mobile)
  useEffect(() => {
    if (prankTriggerCoords && prankState === PrankState.GRABBING) {
      cursorX.set(prankTriggerCoords.x);
      cursorY.set(prankTriggerCoords.y);
      realMouse.current = { x: prankTriggerCoords.x, y: prankTriggerCoords.y };
      mouseOffset.current = { x: 0, y: 0 };
    }
  }, [prankTriggerCoords, prankState, cursorX, cursorY]);

  useEffect(() => {
    const hasActiveOffset = mouseOffset.current.x !== 0 || mouseOffset.current.y !== 0;

    const moveCursor = (e: MouseEvent) => {
      realMouse.current = { x: e.clientX, y: e.clientY };
      
      // Calculate visual position (with offset applied)
      const visualX = e.clientX + mouseOffset.current.x;
      const visualY = e.clientY + mouseOffset.current.y;

      // Only update position from mouse event if not currently hijacked
      if (prankState === PrankState.IDLE) {
        cursorX.set(visualX);
        cursorY.set(visualY);
      }

      // Check for collision with No button using visual coordinates
      // This should work both when there's no offset and when there's an active offset
      let element = document.elementFromPoint(visualX, visualY);
      
      // Skip the blocking overlay if it's in the way
      if (blockingOverlayRef.current && element === blockingOverlayRef.current) {
        // Temporarily hide the overlay to find what's underneath
        blockingOverlayRef.current.style.display = 'none';
        element = document.elementFromPoint(visualX, visualY);
        blockingOverlayRef.current.style.display = '';
      }
      
      if (element) {
          const btn = element.closest('button');
          if (btn && btn.getAttribute('data-id') === 'no-button' && prankState === PrankState.IDLE) {
              setPrankState(PrankState.GRABBING);
          }
      }
    };

    window.addEventListener('mousemove', moveCursor);
    return () => window.removeEventListener('mousemove', moveCursor);
  }, [cursorX, cursorY, prankState, setPrankState]);

  // The Hijack Sequence
  useEffect(() => {
    const runSequence = async () => {
      if (prankState === PrankState.GRABBING) {
        // 1. Hand appears
        await handControls.start({ 
          scale: [0, 1.2, 1],
          opacity: 1,
          transition: { duration: 0.3 } 
        });
        
        // Brief pause to register the "grab"
        await new Promise(resolve => setTimeout(resolve, 200));
        
        setPrankState(PrankState.MOVING);
      }
      
      if (prankState === PrankState.MOVING) {
        // 2. Move cursor to far right
        const targetX = window.innerWidth - 100; // Keep it visible on the right edge
        const targetY = window.innerHeight / 2;
        
        // Animate the cursor to the destination
        await controls.start({
            x: targetX,
            y: targetY,
            transition: { duration: 1, type: "spring", bounce: 0.2 }
        });
        
        // Sync motion values to the new position
        cursorX.set(targetX);
        cursorY.set(targetY);

        setPrankState(PrankState.PATTING);
      }

      if (prankState === PrankState.PATTING) {
        // 3. Pat pat pat (hand moves up and down)
        await handControls.start({
          y: [-10, 10, -10, 10, -10, 0],
          transition: { duration: 1.5, ease: "easeInOut", times: [0, 0.2, 0.4, 0.6, 0.8, 1] }
        });

        setPrankState(PrankState.RELEASED);
      }
      
      if (prankState === PrankState.RELEASED) {
        // 4. Calculate the offset so the cursor stays where it is
        // Current Visual Position - Current Physical Position = Offset
        mouseOffset.current = {
            x: cursorX.get() - realMouse.current.x,
            y: cursorY.get() - realMouse.current.y
        };

        // Fade out hand
        await handControls.start({ opacity: 0, scale: 0.5, transition: { duration: 0.3 } });
        
        // Return to IDLE state so mouse movement resumes (with the new offset)
        setPrankState(PrankState.IDLE);
      }
    };

    runSequence();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prankState, controls, handControls]);

  // Sync controls with motion values when IDLE to prevent fighting
  useEffect(() => {
    if (prankState === PrankState.IDLE) {
      const unsubscribeX = cursorX.on("change", (latest) => {
        controls.set({ x: latest });
      });
      const unsubscribeY = cursorY.on("change", (latest) => {
        controls.set({ y: latest });
      });
      return () => {
        unsubscribeX();
        unsubscribeY();
      };
    }
  }, [prankState, cursorX, cursorY, controls]);

  // Check if offset is active (prank was triggered and we're in offset mode)
  const hasActiveOffset = mouseOffset.current.x !== 0 || mouseOffset.current.y !== 0;

  if (!isInsideWindow && prankState === PrankState.IDLE) return null;

  return (
    <>
      {/* Block pointer events when offset is active to prevent interaction with real cursor position */}
      {hasActiveOffset && (
        <div ref={blockingOverlayRef} className="fixed inset-0 z-40 pointer-events-auto" />
      )}
      
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-50 flex flex-col items-center justify-center"
        animate={controls}
        initial={{ x: -100, y: -100 }}
        style={{
          width: 32,
          height: 32
        }}
      >
      {/* The Hand Emoji */}
      <motion.div
        className="absolute -top-8 -left-2 text-4xl"
        initial={{ opacity: 0, scale: 0 }}
        animate={handControls}
      >
        {prankState === PrankState.PATTING ? '🫳' : '🤏'}
      </motion.div>

      {/* The Fake Cursor (Pointer) */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-lg"
      >
        <path
          d="M5.65376 2.56965C5.07328 1.95763 4 2.36881 4 3.21406V26.2736C4 27.2415 5.25367 27.6322 5.82397 26.8423L11.5282 18.9419C11.6668 18.7499 11.8906 18.6362 12.1274 18.6362H24.3164C25.2638 18.6362 25.6601 17.4168 24.8967 16.9634L5.65376 2.56965Z"
          fill="black"
          stroke="white"
          strokeWidth="2"
        />
      </svg>
    </motion.div>
    </>
  );
};

export default CustomCursor;