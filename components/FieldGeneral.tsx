
import React, { useState, useEffect } from 'react';

interface FieldGeneralProps {
  onSuccess: (reward: number) => void;
}

const FieldGeneral: React.FC<FieldGeneralProps> = ({ onSuccess }) => {
  const [gameState, setGameState] = useState<'idle' | 'showing' | 'playing' | 'result' | 'fail'>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [activeButton, setActiveButton] = useState<number | null>(null);

  const startSequence = () => {
    const newSeq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 4));
    setSequence(newSeq);
    setPlayerSequence([]);
    setGameState('showing');
    playSequence(newSeq);
  };

  const playSequence = (seq: number[]) => {
    let i = 0;
    const interval = setInterval(() => {
      setActiveButton(seq[i]);
      setTimeout(() => setActiveButton(null), 400);
      i++;
      if (i >= seq.length) {
        clearInterval(interval);
        setTimeout(() => setGameState('playing'), 500);
      }
    }, 800);
  };

  const handleInput = (idx: number) => {
    if (gameState !== 'playing') return;
    const nextPlayerSeq = [...playerSequence, idx];
    setPlayerSequence(nextPlayerSeq);

    if (idx !== sequence[playerSequence.length]) {
      setGameState('fail');
      setTimeout(() => setGameState('idle'), 2000);
      return;
    }

    if (nextPlayerSeq.length === sequence.length) {
      setGameState('result');
      onSuccess(45);
      setTimeout(() => setGameState('idle'), 2500);
    }
  };

  return (
    <div className="bg-slate-900 border border-white/5 rounded-3xl aspect-[4/5] relative overflow-hidden flex flex-col items-center justify-center p-6 shadow-2xl group">
      {gameState === 'idle' && (
        <div className="relative z-10 text-center space-y-6">
          <div className="text-6xl">🧠</div>
          <h3 className="text-2xl font-sports italic font-black text-white tracking-tighter uppercase">FIELD_GENERAL</h3>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed">
            MEMORIZE THE PLAY<br/>REPEAT THE SEQUENCE
          </p>
          <button onClick={startSequence} className="px-8 py-3 bg-white text-black font-black text-[10px] uppercase tracking-widest rounded-xl hover:bg-purple-500 transition-all">START DRILL</button>
        </div>
      )}

      {(gameState === 'showing' || gameState === 'playing') && (
        <div className="grid grid-cols-2 gap-4 w-full h-full p-4">
           {[0, 1, 2, 3].map(i => (
             <button
               key={i}
               onClick={() => handleInput(i)}
               className={`rounded-2xl border-2 transition-all ${
                 activeButton === i ? 'bg-purple-500 border-white scale-105 shadow-[0_0_30px_#a855f7]' : 'bg-slate-950 border-white/10'
               } ${gameState === 'playing' ? 'hover:border-purple-500 active:scale-95' : 'cursor-default'}`}
             />
           ))}
        </div>
      )}

      {gameState === 'fail' && (
        <div className="text-red-500 font-sports italic text-3xl uppercase animate-pulse">MISCOMMUNICATION!</div>
      )}

      {gameState === 'result' && (
        <div className="text-purple-400 font-sports italic text-3xl uppercase animate-bounce">PERFECT_PLAY! +45</div>
      )}
    </div>
  );
};

export default FieldGeneral;
