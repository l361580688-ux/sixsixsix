/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { useCrazyEights } from './hooks/useCrazyEights';
import { Card } from './components/Card';
import { Suit, Rank } from './types';
import { SUIT_SYMBOLS, SUIT_COLORS, SUITS } from './constants';
import { Trophy, RotateCcw, Info, X, User, Cpu } from 'lucide-react';
import { useState } from 'react';

export default function App() {
  const { state, startNewGame, playCard, drawCard, selectSuit, isValidMove } = useCrazyEights();
  const [showRules, setShowRules] = useState(false);

  const topDiscard = state.discardPile[state.discardPile.length - 1];

  const handlePlayerCardClick = (card: any) => {
    if (state.turn !== 'player' || state.status !== 'playing') return;
    if (isValidMove(card, topDiscard, state.currentSuit)) {
      playCard(card, 'player');
    }
  };

  return (
    <div className="relative w-full h-screen flex flex-col items-center justify-between p-4 felt-texture select-none overflow-hidden">
      {/* Background Watermark - Cartoon Pig */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.07] select-none">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="relative"
        >
          <img 
            src="https://picsum.photos/seed/cute-pig-illustration/800/800" 
            alt="Cartoon Pig Background" 
            className="w-[500px] h-[500px] object-contain rounded-full"
            referrerPolicy="no-referrer"
          />
          {/* Decorative ring around the pig */}
          <div className="absolute inset-0 border-[12px] border-white/20 rounded-full scale-110" />
        </motion.div>
      </div>

      {/* Header */}
      <div className="w-full flex justify-between items-center z-10">
        <h1 className="text-2xl font-display font-bold text-yellow-400 drop-shadow-md">
          666
        </h1>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRules(true)}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <Info className="w-6 h-6" />
          </button>
          <button
            onClick={startNewGame}
            className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* AI Section */}
      <div className="w-full flex flex-col items-center gap-2 -mt-4">
        <div className="flex items-center gap-3 bg-black/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/10">
          <div className={`p-1.5 rounded-full ${state.turn === 'ai' ? 'bg-yellow-400 text-emerald-900 animate-pulse' : 'bg-white/10 text-white/60'}`}>
            <Cpu className="w-4 h-4" />
          </div>
          <span className="text-sm font-artistic tracking-wider text-white/90 uppercase">AI 对手</span>
          <div className="w-px h-3 bg-white/20 mx-1" />
          <span className="text-xs font-mono text-yellow-400">{state.aiHand.length} 张牌</span>
        </div>
        
        <div className="flex -space-x-12 sm:-space-x-16">
          {state.aiHand.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ y: -100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card card={card} isFaceUp={false} disabled />
            </motion.div>
          ))}
          {state.status === 'waiting' && <p className="text-white/50 italic">AI 正在等待...</p>}
        </div>
      </div>

      {/* Center Table */}
      <div className="flex-1 w-full flex flex-col items-center justify-center gap-8">
        <div className="flex items-center gap-8 sm:gap-16">
          {/* Draw Pile */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-yellow-400 rounded-lg blur opacity-0 group-hover:opacity-30 transition duration-500"></div>
            <div 
              className={`relative cursor-pointer ${state.turn === 'player' && state.status === 'playing' ? 'hover:scale-105' : 'opacity-50 cursor-not-allowed'} transition-transform`}
              onClick={() => state.turn === 'player' && state.status === 'playing' && drawCard('player')}
            >
              <Card card={{} as any} isFaceUp={false} className="shadow-2xl" />
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-white/70 uppercase tracking-widest">
                摸牌 ({state.deck.length})
              </div>
            </div>
          </div>

          {/* Discard Pile */}
          <div className="relative">
            <AnimatePresence mode="popLayout">
              {topDiscard && (
                <motion.div
                  key={topDiscard.id}
                  initial={{ scale: 1.5, rotate: 45, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: 'spring', damping: 15 }}
                >
                  <Card card={topDiscard} disabled className="shadow-2xl" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-white/70 uppercase tracking-widest whitespace-nowrap">
              弃牌堆
            </div>
            
            {/* Current Suit Indicator */}
            {state.currentSuit && (
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20 flex items-center gap-2"
              >
                <span className="text-[10px] uppercase font-bold text-white/60">当前花色:</span>
                <span className={`text-xl ${SUIT_COLORS[state.currentSuit]}`}>
                  {SUIT_SYMBOLS[state.currentSuit]}
                </span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Turn Indicator */}
        <div className="h-12 flex flex-col items-center gap-1">
          {state.status === 'playing' && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`px-6 py-1 rounded-full text-sm font-bold uppercase tracking-widest ${
                  state.turn === 'player' ? 'bg-yellow-400 text-emerald-900' : 'bg-white/20 text-white'
                }`}
              >
                {state.turn === 'player' ? "你的回合" : "AI 正在思考..."}
              </motion.div>
              
              {/* Game Message */}
              <AnimatePresence mode="wait">
                {state.lastMessage && (
                  <motion.div
                    key={state.lastMessage}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    className="text-xs text-yellow-200 font-medium italic"
                  >
                    {state.lastMessage}
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Last Card Warning */}
              <AnimatePresence>
                {state.playerHand.length === 1 && (
                  <motion.div
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    className="text-[10px] font-black text-red-500 bg-white/90 px-2 py-0.5 rounded shadow-sm animate-bounce uppercase"
                  >
                    玩家最后一张牌!
                  </motion.div>
                )}
                {state.aiHand.length === 1 && (
                  <motion.div
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    className="text-[10px] font-black text-red-500 bg-white/90 px-2 py-0.5 rounded shadow-sm animate-bounce uppercase"
                  >
                    AI 最后一张牌!
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>

      {/* Player Section */}
      <div className="w-full flex flex-col items-center gap-4 mb-4">
        <div className="flex items-center gap-3 bg-black/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/10">
          <div className={`p-1.5 rounded-full ${state.turn === 'player' ? 'bg-yellow-400 text-emerald-900 shadow-[0_0_15px_rgba(250,204,21,0.5)]' : 'bg-white/10 text-white/60'}`}>
            <User className="w-4 h-4" />
          </div>
          <span className="text-sm font-artistic tracking-wider text-white/90 uppercase">你 (玩家)</span>
          <div className="w-px h-3 bg-white/20 mx-1" />
          <span className="text-xs font-mono text-yellow-400">{state.playerHand.length} 张牌</span>
        </div>

        <div className="flex flex-wrap justify-center -space-x-6 sm:-space-x-10 max-w-5xl px-4 pb-4">
          {state.playerHand.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.03 }}
              className="hover:-translate-y-4 transition-transform duration-200"
              style={{ zIndex: index }}
            >
              <Card
                card={card}
                isPlayable={state.turn === 'player' && state.status === 'playing' && isValidMove(card, topDiscard, state.currentSuit)}
                onClick={() => handlePlayerCardClick(card)}
                disabled={state.turn !== 'player' || state.status !== 'playing'}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {/* Start Screen */}
        {state.status === 'waiting' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-emerald-800 p-8 rounded-3xl border-2 border-yellow-400/30 shadow-2xl text-center max-w-sm w-full mx-4"
            >
              <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-4xl font-bold text-emerald-900">8</span>
              </div>
              <h2 className="text-3xl font-display font-bold mb-2">666</h2>
              <p className="text-white/70 mb-8">匹配花色或点数。8 是万能牌。最先清空手牌的人获胜！</p>
              <button
                onClick={startNewGame}
                className="w-full py-4 bg-yellow-400 hover:bg-yellow-300 text-emerald-900 font-bold rounded-xl transition-all shadow-lg active:scale-95"
              >
                开始游戏
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Suit Selection Modal */}
        {state.status === 'suit_selection' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="bg-white p-8 rounded-3xl shadow-2xl text-center"
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">选择新花色</h2>
              <div className="grid grid-cols-2 gap-4">
                {SUITS.map((suit) => (
                  <button
                    key={suit}
                    onClick={() => selectSuit(suit)}
                    className={`p-6 rounded-2xl border-2 border-gray-100 hover:border-yellow-400 hover:bg-yellow-50 transition-all group`}
                  >
                    <span className={`text-5xl ${SUIT_COLORS[suit]} group-hover:scale-110 transition-transform inline-block`}>
                      {SUIT_SYMBOLS[suit]}
                    </span>
                    <div className="text-xs font-bold text-gray-400 uppercase mt-2">{suit === 'hearts' ? '红心' : suit === 'diamonds' ? '方块' : suit === 'clubs' ? '梅花' : '黑桃'}</div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Game Over Modal */}
        {state.status === 'game_over' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-lg"
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              className="bg-emerald-800 p-12 rounded-[3rem] border-4 border-yellow-400 shadow-[0_0_50px_rgba(250,204,21,0.3)] text-center max-w-md w-full mx-4"
            >
              <div className="mb-6 flex justify-center">
                {state.winner === 'player' ? (
                  <div className="relative">
                    <Trophy className="w-24 h-24 text-yellow-400" />
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 bg-yellow-400 blur-2xl -z-10"
                    />
                  </div>
                ) : (
                  <RotateCcw className="w-24 h-24 text-white/20" />
                )}
              </div>
              <h2 className="text-5xl font-display font-black mb-4 uppercase tracking-tighter">
                {state.winner === 'player' ? '大获全胜！' : '遗憾落败'}
              </h2>
              <p className="text-xl text-white/70 mb-10">
                {state.winner === 'player' 
                  ? "你已经清空了所有手牌，干得漂亮！" 
                  : "AI 这次更快一步，要再来一局吗？"}
              </p>
              <button
                onClick={startNewGame}
                className="w-full py-5 bg-yellow-400 hover:bg-yellow-300 text-emerald-900 text-xl font-black rounded-2xl transition-all shadow-[0_8px_0_rgb(202,138,4)] active:translate-y-1 active:shadow-none"
              >
                再玩一局
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Rules Modal */}
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="bg-white text-gray-800 p-8 rounded-3xl max-w-lg w-full relative shadow-2xl"
            >
              <button 
                onClick={() => setShowRules(false)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-3xl font-display font-bold mb-6 text-emerald-900">游戏规则</h2>
              <div className="space-y-4 text-sm leading-relaxed">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">1</div>
                  <p>打出与弃牌堆顶部<b>花色</b>或<b>点数</b>相同的牌。</p>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">2</div>
                  <p><b>8 是万能牌！</b> 随时可以打出并改变当前花色。</p>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">3</div>
                  <p><b>2 (罚抽 2 张)</b> 和 <b>Q (跳过)</b> 是功能牌，可以干扰对手。</p>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">4</div>
                  <p>如果你无牌可出，必须从牌堆<b>摸一张牌</b>。</p>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 font-bold">5</div>
                  <p>最先清空手牌的玩家获胜！</p>
                </div>
              </div>
              <button
                onClick={() => setShowRules(false)}
                className="w-full mt-8 py-4 bg-emerald-900 text-white font-bold rounded-xl"
              >
                我知道了
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Stats */}
      <div className="w-full flex justify-between items-center text-white/40 text-[10px] uppercase tracking-widest font-bold z-10">
        <div>AI 手牌: {state.aiHand.length}</div>
        <div>标准 52 张扑克牌</div>
        <div>你的手牌: {state.playerHand.length}</div>
      </div>
    </div>
  );
}
