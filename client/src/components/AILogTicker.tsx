import React, { useState, useEffect } from 'react';

interface AILogTickerProps {
  logs: string[];
}

const AILogTicker: React.FC<AILogTickerProps> = ({ logs }) => {
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (logs.length <= 1) return;

    const cycleLog = setInterval(() => {
      setFade(false); // trigger fade out
      setTimeout(() => {
        setCurrentLogIndex((prev) => (prev + 1) % logs.length);
        setFade(true); // trigger fade in
      }, 300); // 300ms transition
    }, 4000); // change log every 4 seconds

    return () => clearInterval(cycleLog);
  }, [logs.length]);

  if (logs.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white py-2 px-4 shadow-inner border-b border-gray-700">
      <div className="max-w-7xl mx-auto flex items-center space-x-3 text-sm">
        <div className="flex items-center justify-center w-6 h-6 bg-primary/20 text-primary rounded-full animate-pulse flex-shrink-0">
          <span className="text-[10px]">AI</span>
        </div>
        <div className="font-semibold text-primary/90 flex-shrink-0 border-r border-gray-600 pr-3">
          Sistem Subsidi Otomatis
        </div>
        <div className="flex-1 overflow-hidden">
          <p
            className={`text-gray-300 truncate transition-opacity duration-300 ${
              fade ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {logs[currentLogIndex]}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AILogTicker;
