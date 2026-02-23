import { useSphere } from '@react-three/cannon';
import { useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../../store';

interface AIProps {
    id: string;
    startPos: [number, number, number];
}

export const AI = ({ id, startPos }: AIProps) => {
    const { finishPlayer } = useGameStore();
    const [ref, api] = useSphere(() => ({
        mass: 1,
        position: startPos,
        args: [0.5],
        fixedRotation: true,
    }));

    const velocity = useRef([0, 0, 0]);
    useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api.velocity]);

    const pos = useRef([0, 0, 0]);
    useEffect(() => api.position.subscribe((p) => (pos.current = p)), [api.position]);

    const hasFinished = useRef(false);
    const speed = 2 + Math.random() * 2;
    const jitter = useRef(Math.random() * 10);

    useFrame((state, delta) => {
        if (hasFinished.current) {
            api.velocity.set(0, velocity.current[1], 0);
            return;
        }

        // Simple AI: Move towards target Z
        const dir = new THREE.Vector3(0, 0, -1);
        
        // Add some random jitter based on time
        dir.x += Math.sin(state.clock.getElapsedTime() + jitter.current) * 0.5;

        api.velocity.set(dir.x * speed, velocity.current[1], dir.z * speed);

        // Simple jump if stuck or random
        if (Math.random() < 0.005 && Math.abs(velocity.current[1]) < 0.1) {
            api.velocity.set(velocity.current[0], 4, velocity.current[2]);
        }

        // Respawn if fall
        if (pos.current[1] < -5) {
            api.position.set(startPos[0], 5, startPos[2]);
            api.velocity.set(0, 0, 0);
        }

        // Finish detection
        if (pos.current[2] < -58 && !hasFinished.current) {
            hasFinished.current = true;
            finishPlayer(id, Date.now());
        }
    });

    return (
        <group ref={ref as any}>
            <mesh castShadow>
                <sphereGeometry args={[0.5, 32, 32]} />
                <meshStandardMaterial color={`hsl(${(parseInt(id.split('-')[1]) * 40) % 360}, 70%, 60%)`} />
            </mesh>
            <group position={[0, 0, 0.4]}>
                <mesh position={[0.15, 0.1, 0]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="black" />
                </mesh>
                <mesh position={[-0.15, 0.1, 0]}>
                    <sphereGeometry args={[0.08, 16, 16]} />
                    <meshStandardMaterial color="black" />
                </mesh>
            </group>
        </group>
    );
};
