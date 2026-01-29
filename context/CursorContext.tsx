import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PrankState } from '../types';

interface CursorContextProps {
  prankState: PrankState;
  setPrankState: (state: PrankState) => void;
  isInsideWindow: boolean;
  triggerPrank: (x: number, y: number) => void;
  prankTriggerCoords: { x: number; y: number } | null;
}

const CursorContext = createContext<CursorContextProps | undefined>(undefined);

export const CursorProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prankState, setPrankState] = useState<PrankState>(PrankState.IDLE);
  const [isInsideWindow, setIsInsideWindow] = useState(true);
  const [prankTriggerCoords, setPrankTriggerCoords] = useState<{ x: number; y: number } | null>(null);

  const triggerPrank = useCallback((x: number, y: number) => {
    setPrankTriggerCoords({ x, y });
    setPrankState(PrankState.GRABBING);
  }, []);

  useEffect(() => {
    const handleMouseEnter = () => setIsInsideWindow(true);
    const handleMouseLeave = () => setIsInsideWindow(false);

    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <CursorContext.Provider value={{ prankState, setPrankState, isInsideWindow, triggerPrank, prankTriggerCoords }}>
      {children}
    </CursorContext.Provider>
  );
};

export const useCursor = () => {
  const context = useContext(CursorContext);
  if (!context) {
    throw new Error('useCursor must be used within a CursorProvider');
  }
  return context;
};