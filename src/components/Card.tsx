import React from 'react';
import { motion } from 'motion/react';
import { Card as CardType, Suit } from '../types';
import { SUIT_COLORS, SUIT_SYMBOLS } from '../constants';

interface CardProps {
  card: CardType;
  isFaceUp?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  isPlayable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  card,
  isFaceUp = true,
  onClick,
  disabled = false,
  className = '',
  isPlayable = false,
}) => {
  const { suit, rank } = card;

  return (
    <motion.div
      layoutId={card.id}
      whileHover={isFaceUp && !disabled ? { y: -20, scale: 1.05 } : {}}
      whileTap={isFaceUp && !disabled ? { scale: 0.95 } : {}}
      onClick={!disabled ? onClick : undefined}
      className={`
        relative w-20 h-28 sm:w-24 sm:h-36 rounded-lg border-2 flex flex-col items-center justify-center cursor-pointer transition-colors duration-200
        ${isFaceUp ? 'bg-white border-gray-200' : 'bg-sky-600 border-sky-400'}
        ${isPlayable ? 'ring-4 ring-yellow-400 ring-opacity-50' : ''}
        ${disabled ? 'cursor-not-allowed opacity-80' : ''}
        ${className}
      `}
    >
      {isFaceUp ? (
        <div className="w-full h-full relative p-1 overflow-hidden">
          {/* Decorative Border */}
          <div className="absolute inset-1 border border-gray-100 rounded-md pointer-events-none" />
          
          {/* Corner Ornaments (European Style) */}
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-gray-200 rounded-tl-sm opacity-40" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-gray-200 rounded-tr-sm opacity-40" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-gray-200 rounded-bl-sm opacity-40" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-gray-200 rounded-br-sm opacity-40" />

          {/* Rank and Suit (Top Left) */}
          <div className="absolute top-1 left-1.5 flex flex-col items-center leading-none">
            <span className={`text-sm sm:text-lg font-bold ${SUIT_COLORS[suit]}`}>{rank}</span>
            <span className={`text-[10px] sm:text-xs ${SUIT_COLORS[suit]}`}>{SUIT_SYMBOLS[suit]}</span>
          </div>
          
          {/* Central Large Suit with Decorative Background */}
          <div className="w-full h-full flex items-center justify-center relative">
            {/* Subtle background ornament */}
            <div className={`absolute text-6xl sm:text-8xl opacity-[0.03] pointer-events-none select-none ${SUIT_COLORS[suit]}`}>
              {SUIT_SYMBOLS[suit]}
            </div>
            
            <div className={`text-4xl sm:text-6xl drop-shadow-sm ${SUIT_COLORS[suit]}`}>
              {SUIT_SYMBOLS[suit]}
            </div>
          </div>

          {/* Rank and Suit (Bottom Right - Inverted) */}
          <div className="absolute bottom-1 right-1.5 flex flex-col items-center leading-none rotate-180">
            <span className={`text-sm sm:text-lg font-bold ${SUIT_COLORS[suit]}`}>{rank}</span>
            <span className={`text-[10px] sm:text-xs ${SUIT_COLORS[suit]}`}>{SUIT_SYMBOLS[suit]}</span>
          </div>
        </div>
      ) : (
        <div className="w-full h-full bg-sky-500 rounded-lg p-1.5 relative overflow-hidden">
          {/* Classic European Pattern for Back */}
          <div className="w-full h-full border border-white/30 rounded flex items-center justify-center relative">
            {/* Geometric pattern overlay */}
            <div className="absolute inset-0 opacity-20" 
                 style={{ 
                   backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.8) 1px, transparent 0)',
                   backgroundSize: '8px 8px' 
                 }} 
            />
            
            {/* Central Ornament */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-white/40 rounded-full flex items-center justify-center rotate-45">
                <div className="w-6 h-6 sm:w-8 sm:h-8 border border-white/30 rounded-full flex items-center justify-center -rotate-45">
                  <span className="text-white font-bold text-[8px] sm:text-[10px] tracking-tighter">666</span>
                </div>
              </div>
            </div>

            {/* Corner Ornaments */}
            <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-white/40 rounded-tl-sm" />
            <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-white/40 rounded-tr-sm" />
            <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-white/40 rounded-bl-sm" />
            <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-white/40 rounded-br-sm" />
          </div>
        </div>
      )}
    </motion.div>
  );
};
