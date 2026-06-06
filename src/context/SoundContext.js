import React, { createContext, useState, useContext } from 'react';

const SoundContext = createContext();

export const SoundProvider = ({ children }) => {
  const [isGlobalMuted, setIsGlobalMuted] = useState(true);
  
  const toggleMute = () => setIsGlobalMuted(prev => !prev);

  return (
    <SoundContext.Provider value={{ isGlobalMuted, toggleMute, setIsGlobalMuted }}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => useContext(SoundContext);
