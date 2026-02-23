import { Physics } from '@react-three/cannon';
import { Sky, Stars, Float, Text } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect } from 'react';
import { Cloud, Sparkles, PartyPopper } from 'lucide-react';
import { useGameStore } from '../../store';
import { AI } from './AI';
import { FinishLine, Ground, Hammer, Spinner } from './Environment';
import { Player } from './Player';

export const GameScene = () => {
    const { gameState, players, resetGame } = useGameStore();

    useEffect(() => {
        resetGame();
    }, []);

    if (gameState === 'LOBBY') {
        return (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 z-50 overflow-hidden">
                {/* Decorative Clouds */}
                <div className="absolute top-10 left-10 opacity-20 animate-pulse">
                    <Cloud className="w-32 h-32 text-white" />
                </div>
                <div className="absolute bottom-20 right-20 opacity-20 animate-bounce">
                    <Cloud className="w-48 h-48 text-white" />
                </div>
                <div className="absolute top-1/4 right-1/4 opacity-10">
                    <Sparkles className="w-24 h-24 text-yellow-200" />
                </div>

                <div className="text-center space-y-8 p-12 bg-white/10 backdrop-blur-2xl rounded-[50px] border border-white/30 shadow-2xl relative z-10 max-w-lg w-full mx-4">
                    <div className="flex justify-center mb-2">
                        <div className="bg-yellow-400 p-4 rounded-full shadow-xl shadow-yellow-400/40">
                            <PartyPopper className="w-10 h-10 text-slate-900" />
                        </div>
                    </div>
                    
                    <div className="space-y-2">
                        <h1 className="text-7xl font-black text-white tracking-tighter italic drop-shadow-2xl">
                            蛋仔派对
                        </h1>
                        <div className="inline-block px-4 py-1 bg-yellow-400 text-slate-900 font-black text-sm rounded-lg transform -rotate-2">
                            云宝专属定制版
                        </div>
                    </div>

                    <p className="text-blue-50 font-medium text-lg opacity-90">
                        欢迎来到云宝的梦幻竞技场！<br/>
                        准备好开启这场超萌大冒险了吗？
                    </p>

                    <div className="pt-4">
                        <button 
                            onClick={() => useGameStore.getState().setGameState('PLAYING')}
                            className="group relative px-16 py-5 bg-white text-blue-600 font-black text-2xl rounded-full transition-all transform hover:scale-110 active:scale-95 shadow-2xl hover:shadow-white/40 overflow-hidden"
                        >
                            <span className="relative z-10">立即开派对</span>
                            <div className="absolute inset-0 bg-yellow-400 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <span className="absolute inset-0 flex items-center justify-center text-slate-900 opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-black z-20">
                                GO! GO! GO!
                            </span>
                        </button>
                    </div>

                    <div className="flex justify-center gap-6 pt-4">
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold">16</div>
                            <span className="text-xs text-blue-100 font-bold">玩家人数</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold">3D</div>
                            <span className="text-xs text-blue-100 font-bold">超清画质</span>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-white font-bold">∞</div>
                            <span className="text-xs text-blue-100 font-bold">无限欢乐</span>
                        </div>
                    </div>
                </div>
                
                {/* Background floating elements */}
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 20 }).map((_, i) => (
                        <div 
                            key={i}
                            className="absolute bg-white/10 rounded-full blur-xl"
                            style={{
                                width: Math.random() * 100 + 50 + 'px',
                                height: Math.random() * 100 + 50 + 'px',
                                left: Math.random() * 100 + '%',
                                top: Math.random() * 100 + '%',
                                animation: `float ${Math.random() * 10 + 10}s infinite ease-in-out`
                            }}
                        />
                    ))}
                </div>

                <style>{`
                    @keyframes float {
                        0%, 100% { transform: translateY(0) translateX(0); }
                        50% { transform: translateY(-20px) translateX(10px); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="w-full h-full bg-sky-300">
            <Canvas shadows camera={{ position: [0, 5, 10], fov: 50 }}>
                <Suspense fallback={null}>
                    <Sky sunPosition={[100, 20, 100]} />
                    <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                    <ambientLight intensity={0.5} />
                    <pointLight position={[10, 10, 10]} castShadow intensity={1} />
                    <directionalLight 
                        position={[-10, 20, 10]} 
                        castShadow 
                        intensity={1.5}
                        shadow-camera-left={-20}
                        shadow-camera-right={20}
                        shadow-camera-top={20}
                        shadow-camera-bottom={-20}
                    />

                    <Physics gravity={[0, -9.81, 0]}>
                        <Ground />
                        <Player />
                        
                        {players.filter(p => p.isAI).map((p, i) => (
                            <AI key={p.id} id={p.id} startPos={[(i % 4) * 2 - 3, 2, -2 - Math.floor(i / 4) * 2]} />
                        ))}

                        {/* Level Obstacles */}
                        <Hammer position={[0, 2, -15]} />
                        <Hammer position={[6, 2, -25]} />
                        <Hammer position={[-6, 2, -25]} />
                        <Spinner position={[0, 0.1, -35]} />
                        <Spinner position={[8, 0.1, -45]} />
                        <Spinner position={[-8, 0.1, -45]} />
                        <Hammer position={[0, 2, -52]} />
                        
                        <FinishLine position={[0, 0.1, -60]} />
                    </Physics>
                </Suspense>
            </Canvas>
        </div>
    );
};
