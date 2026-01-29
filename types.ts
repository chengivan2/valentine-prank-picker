export interface CursorPosition {
  x: number;
  y: number;
}

export interface CursorContextType {
  isHijacked: boolean;
  triggerHijack: () => void;
  cursorPosition: CursorPosition;
  isHoveringInteractive: boolean;
  setIsHoveringInteractive: (isHovering: boolean) => void;
}

export enum PrankState {
  IDLE,
  GRABBING,
  MOVING,
  PATTING,
  RELEASED
}