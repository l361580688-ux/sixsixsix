import { useState, useCallback, useEffect } from 'react';
import { Card, Suit, Rank, GameState, GameStatus } from '../types';
import { createDeck, shuffle } from '../constants';

export const useCrazyEights = () => {
  const [state, setState] = useState<GameState>({
    deck: [],
    playerHand: [],
    aiHand: [],
    discardPile: [],
    currentSuit: null,
    turn: 'player',
    status: 'waiting',
    winner: null,
    lastMessage: null,
  });

  const startNewGame = useCallback(() => {
    const fullDeck = shuffle(createDeck());
    const playerHand = fullDeck.splice(0, 8);
    const aiHand = fullDeck.splice(0, 8);
    
    let firstDiscard = fullDeck.pop()!;
    while (firstDiscard.rank === Rank.EIGHT || firstDiscard.rank === Rank.TWO || firstDiscard.rank === Rank.QUEEN) {
      fullDeck.unshift(firstDiscard);
      shuffle(fullDeck);
      firstDiscard = fullDeck.pop()!;
    }
    
    setState({
      deck: fullDeck,
      playerHand,
      aiHand,
      discardPile: [firstDiscard],
      currentSuit: firstDiscard.suit,
      turn: 'player',
      status: 'playing',
      winner: null,
      lastMessage: '游戏开始！你的回合。',
    });
  }, []);

  const isValidMove = useCallback((card: Card, topCard: Card, currentSuit: Suit | null) => {
    if (card.rank === Rank.EIGHT) return true;
    return card.suit === currentSuit || card.rank === topCard.rank;
  }, []);

  const drawCard = useCallback((target: 'player' | 'ai') => {
    setState((prev) => {
      let currentDeck = [...prev.deck];
      let currentDiscardPile = [...prev.discardPile];
      let message = '';

      if (currentDeck.length === 0) {
        if (currentDiscardPile.length <= 1) {
          return { ...prev, turn: prev.turn === 'player' ? 'ai' : 'player', lastMessage: `${target === 'player' ? '你' : 'AI'} 摸不到牌了，跳过回合。` };
        }
        
        const topDiscard = currentDiscardPile.pop()!;
        currentDeck = shuffle(currentDiscardPile);
        currentDiscardPile = [topDiscard];
        message = '牌堆已用尽，重新洗牌。';
      }

      const newDeck = [...currentDeck];
      const drawnCard = newDeck.pop()!;
      const newHand = target === 'player' 
        ? [...prev.playerHand, drawnCard] 
        : [...prev.aiHand, drawnCard];

      return {
        ...prev,
        deck: newDeck,
        discardPile: currentDiscardPile,
        [target === 'player' ? 'playerHand' : 'aiHand']: newHand,
        turn: prev.turn === 'player' ? 'ai' : 'player',
        lastMessage: message || `${target === 'player' ? '你' : 'AI'} 摸了一张牌。`,
      };
    });
  }, []);

  const playCard = useCallback((card: Card, target: 'player' | 'ai', nextSuit?: Suit) => {
    setState((prev) => {
      const handKey = target === 'player' ? 'playerHand' : 'aiHand';
      const opponentHandKey = target === 'player' ? 'aiHand' : 'playerHand';
      const newHand = prev[handKey].filter((c) => c.id !== card.id);
      const newDiscardPile = [...prev.discardPile, card];
      
      let newStatus: GameStatus = 'playing';
      let newCurrentSuit = card.suit;
      let nextTurn: 'player' | 'ai' = prev.turn === 'player' ? 'ai' : 'player';
      let newDeck = [...prev.deck];
      let newOpponentHand = [...prev[opponentHandKey]];
      let message = `${target === 'player' ? '你' : 'AI'} 打出了 ${card.rank}。`;

      // Handle Special Cards
      if (card.rank === Rank.EIGHT) {
        if (target === 'player' && !nextSuit) {
          newStatus = 'suit_selection';
          return {
            ...prev,
            [handKey]: newHand,
            discardPile: newDiscardPile,
            status: newStatus,
            lastMessage: '请选择一个花色。',
          };
        } else if (nextSuit) {
          newCurrentSuit = nextSuit;
          message = `${target === 'player' ? '你' : 'AI'} 打出了 8，并将花色改为 ${nextSuit === 'hearts' ? '红心' : nextSuit === 'diamonds' ? '方块' : nextSuit === 'clubs' ? '梅花' : '黑桃'}。`;
        }
      } else if (card.rank === Rank.TWO) {
        for (let i = 0; i < 2; i++) {
          if (newDeck.length === 0 && prev.discardPile.length > 1) {
            const topDiscard = newDiscardPile.pop()!;
            newDeck = shuffle(newDiscardPile.slice(0, -1));
            newDiscardPile.length = 0;
            newDiscardPile.push(topDiscard);
          }
          if (newDeck.length > 0) {
            newOpponentHand.push(newDeck.pop()!);
          }
        }
        nextTurn = target;
        message = `${target === 'player' ? '你' : 'AI'} 打出了 2！对手罚抽 2 张并跳过。`;
      } else if (card.rank === Rank.QUEEN) {
        nextTurn = target;
        message = `${target === 'player' ? '你' : 'AI'} 打出了 Q！对手被跳过。`;
      }

      if (newHand.length === 0) {
        return {
          ...prev,
          deck: newDeck,
          [handKey]: newHand,
          [opponentHandKey]: newOpponentHand,
          discardPile: newDiscardPile,
          currentSuit: newCurrentSuit,
          status: 'game_over',
          winner: target,
          lastMessage: `${target === 'player' ? '恭喜！你赢了！' : 'AI 赢了，再接再厉。'}`,
        };
      }

      return {
        ...prev,
        deck: newDeck,
        [handKey]: newHand,
        [opponentHandKey]: newOpponentHand,
        discardPile: newDiscardPile,
        currentSuit: newCurrentSuit,
        status: newStatus,
        turn: nextTurn,
        lastMessage: message,
      };
    });
  }, []);

  const selectSuit = useCallback((suit: Suit) => {
    setState((prev) => ({
      ...prev,
      currentSuit: suit,
      status: 'playing',
      turn: 'ai',
    }));
  }, []);

  // AI Logic
  useEffect(() => {
    if (state.status === 'playing' && state.turn === 'ai') {
      const timer = setTimeout(() => {
        const topCard = state.discardPile[state.discardPile.length - 1];
        const validCards = state.aiHand.filter((c) => isValidMove(c, topCard, state.currentSuit));

        if (validCards.length > 0) {
          // AI Strategy:
          // 1. Prioritize Special Cards (2, Q) to sabotage player
          // 2. Save 8s for emergencies
          // 3. Pick cards from suits it has the most of
          
          let cardToPlay: Card;
          
          const specials = validCards.filter(c => c.rank === Rank.TWO || c.rank === Rank.QUEEN);
          const normals = validCards.filter(c => c.rank !== Rank.EIGHT && c.rank !== Rank.TWO && c.rank !== Rank.QUEEN);
          const eights = validCards.filter(c => c.rank === Rank.EIGHT);

          if (specials.length > 0) {
            cardToPlay = specials[0];
          } else if (normals.length > 0) {
            // Pick normal card from the suit AI has most of
            const suitCounts: Record<Suit, number> = {
              [Suit.HEARTS]: 0, [Suit.DIAMONDS]: 0, [Suit.CLUBS]: 0, [Suit.SPADES]: 0
            };
            state.aiHand.forEach(c => suitCounts[c.suit]++);
            cardToPlay = normals.sort((a, b) => suitCounts[b.suit] - suitCounts[a.suit])[0];
          } else {
            cardToPlay = eights[0];
          }

          if (cardToPlay.rank === Rank.EIGHT) {
            // AI picks suit it has most of
            const suitCounts: Record<Suit, number> = {
              [Suit.HEARTS]: 0, [Suit.DIAMONDS]: 0, [Suit.CLUBS]: 0, [Suit.SPADES]: 0
            };
            state.aiHand.forEach(c => {
              if (c.rank !== Rank.EIGHT) suitCounts[c.suit]++;
            });
            let bestSuit = Suit.HEARTS;
            let maxCount = -1;
            (Object.keys(suitCounts) as Suit[]).forEach(s => {
              if (suitCounts[s] > maxCount) {
                maxCount = suitCounts[s];
                bestSuit = s;
              }
            });
            playCard(cardToPlay, 'ai', bestSuit);
          } else {
            playCard(cardToPlay, 'ai');
          }
        } else {
          drawCard('ai');
        }
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [state.status, state.turn, state.aiHand, state.discardPile, state.currentSuit, isValidMove, playCard, drawCard]);

  return {
    state,
    startNewGame,
    playCard,
    drawCard,
    selectSuit,
    isValidMove,
  };
};
