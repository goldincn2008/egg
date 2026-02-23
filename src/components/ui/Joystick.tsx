import { useEffect, useRef } from 'react';
import nipplejs from 'nipplejs';

interface JoystickProps {
    onMove: (data: { vector: { x: number; y: number }; degree: number }) => void;
    onEnd: () => void;
}

export const Joystick = ({ onMove, onEnd }: JoystickProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        const manager = nipplejs.create({
            zone: containerRef.current,
            mode: 'static',
            position: { left: '50%', top: '50%' },
            color: 'white',
            size: 120,
        });

        manager.on('move', (evt, data) => {
            if (data.vector) {
                onMove({
                    vector: data.vector,
                    degree: data.angle.degree,
                });
            }
        });

        manager.on('end', () => {
            onEnd();
        });

        return () => manager.destroy();
    }, [onMove, onEnd]);

    return (
        <div 
            ref={containerRef} 
            className="w-40 h-40 relative flex items-center justify-center"
            style={{ touchAction: 'none' }}
        />
    );
};
