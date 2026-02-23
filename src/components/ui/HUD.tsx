import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Timer, Users, Zap, RotateCcw, Home, Smartphone } from 'lucide-react';
import { useGameStore } from '../../store';
import { useInputStore } from '../../inputStore';
import { useEffect, useState, useRef } from 'react';
import { Joystick } from './Joystick';

export const HUD = () => {
    const { timeLeft, players, gameState, tick, resetGame, setGameState } = useGameStore();
    const { setMoveVector, setJumping, setRolling, rotateCamera } = useInputStore();
    const [isMobile, setIsMobile] = useState(false);
    const [isPortrait, setIsPortrait] = useState(false);
    
    const touchRef = useRef<{ x: number } | null>(null);

    useEffect(() => {
        const checkLayout = () => {
            setIsMobile(window.innerWidth < 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
            setIsPortrait(window.innerHeight > window.innerWidth);
        };
        checkLayout();
        window.addEventListener('resize', checkLayout);
        return () => window.removeEventListener('resize', checkLayout);
    }, []);

    useEffect(() => {
        if (gameState !== 'PLAYING') return;
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [gameState, tick]);

    const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
        const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
        touchRef.current = { x };
    };

    const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
        if (!touchRef.current) return;
        const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const deltaX = x - touchRef.current.x;
        rotateCamera(-deltaX * 0.005);
        touchRef.current = { x };
    };

    const handleTouchEnd = () => {
        touchRef.current = null;
    };

    if (gameState === 'LOBBY') return null;

    return (
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {/* Camera Rotation Area (Full screen background) */}
            {gameState === 'PLAYING' && (
                <div 
                    className="absolute inset-0 pointer-events-auto"
                    onMouseDown={handleTouchStart}
                    onMouseMove={handleTouchMove}
                    onMouseUp={handleTouchEnd}
                    onMouseLeave={handleTouchEnd}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    style={{ zIndex: 0 }}
                />
            )}

            {/* Orientation Warning */}
            <AnimatePresence>
                {isMobile && isPortrait && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-10 text-center pointer-events-auto"
                    >
                        <motion.div
                            animate={{ rotate: 90 }}
                            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                            className="mb-8"
                        >
                            <Smartphone className="w-20 h-20 text-yellow-400" />
                        </motion.div>
                        <h2 className="text-2xl font-black text-white mb-4">请横屏游玩</h2>
                        <p className="text-slate-400">为了获得最佳的游戏体验，请将手机横过来</p>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Top Bar */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-4">
                <div className="bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 flex items-center gap-3">
                    <Timer className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-mono text-xl font-bold">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                </div>
            </div>

            {/* Stats */}
            <div className="absolute top-6 left-6 space-y-2">
                <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-3">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-white font-bold">剩余: {players.filter(p => !p.isEliminated).length} / {players.length}</span>
                </div>
                <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10 flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-bold">目标: 晋级前 12</span>
                </div>
            </div>

            {/* Mobile Controls */}
            {isMobile && gameState === 'PLAYING' && (
                <>
                    <div className="absolute bottom-10 left-10 pointer-events-auto z-10">
                        <Joystick 
                            onMove={(data) => setMoveVector(data.vector)}
                            onEnd={() => setMoveVector({ x: 0, y: 0 })}
                        />
                    </div>
                    <div className="absolute bottom-10 right-10 flex flex-col gap-4 pointer-events-auto z-10">
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); setJumping(true); }}
                            onPointerUp={(e) => { e.stopPropagation(); setJumping(false); }}
                            className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-full border-2 border-white/40 flex items-center justify-center active:scale-90 transition-transform"
                        >
                            <span className="text-white font-black text-2xl">跳</span>
                        </button>
                        <button 
                            onPointerDown={(e) => { e.stopPropagation(); setRolling(true); }}
                            onPointerUp={(e) => { e.stopPropagation(); setRolling(false); }}
                            className="w-24 h-24 bg-yellow-400/80 backdrop-blur-xl rounded-full border-2 border-white/40 flex items-center justify-center active:scale-90 transition-transform"
                        >
                            <span className="text-slate-900 font-black text-2xl">滚</span>
                        </button>
                    </div>
                </>
            )}

            {/* PC Hints */}
            {!isMobile && gameState === 'PLAYING' && (
                <div className="absolute bottom-6 left-6 text-white/50 text-sm font-medium">
                    WASD 移动 | SPACE 跳跃 | SHIFT 翻滚 | E 使用道具
                </div>
            )}

            {/* Ending Screen */}
            <AnimatePresence>
                {gameState === 'ENDING' && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center pointer-events-auto"
                    >
                        <motion.div 
                            initial={{ scale: 0.8, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-white p-10 rounded-[40px] text-center max-w-md w-full shadow-2xl"
                        >
                            <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-yellow-400/20">
                                <Trophy className="w-12 h-12 text-slate-900" />
                            </div>
                            <h2 className="text-4xl font-black text-slate-900 mb-2 italic">恭喜晋级!</h2>
                            <p className="text-slate-500 mb-8 font-medium">你在本场比赛中表现出色</p>
                            
                            <div className="space-y-3">
                                <button 
                                    onClick={() => {
                                        resetGame();
                                        setGameState('PLAYING');
                                    }}
                                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors"
                                >
                                    <RotateCcw className="w-5 h-5" />
                                    再来一局
                                </button>
                                <button 
                                    onClick={() => setGameState('LOBBY')}
                                    className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
                                >
                                    <Home className="w-5 h-5" />
                                    返回大厅
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
