import { GameScene } from './components/game/GameScene';
import { HUD } from './components/ui/HUD';

export default function App() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950 relative">
      <GameScene />
      <HUD />
    </div>
  );
}
