import React from 'react';
import { CursorProvider } from './context/CursorContext';
import CustomCursor from './components/CustomCursor';
import ValentineQuestion from './components/ValentineQuestion';

const App: React.FC = () => {
  return (
    <CursorProvider>
        <div className="min-h-screen w-full relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-10 left-10 text-4xl opacity-20 animate-bounce">💖</div>
                <div className="absolute bottom-20 right-20 text-6xl opacity-20 animate-pulse">💕</div>
                <div className="absolute top-1/2 left-20 text-3xl opacity-10">🌹</div>
                <div className="absolute top-20 right-1/4 text-5xl opacity-10">💘</div>
            </div>

            <ValentineQuestion />
            
            <div className="absolute bottom-4 w-full text-center z-20 text-gray-500 font-medium">
                Made with ❤️ by <a href="https://ivanthedev.pro" target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:text-pink-800 hover:underline transition-colors cursor-none">Ivan the Dev</a>
            </div>

            <CustomCursor />
        </div>
    </CursorProvider>
  );
};

export default App;