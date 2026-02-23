import { useBox, useCylinder } from '@react-three/cannon';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

export const Ground = () => {
  const [ref] = useBox(() => ({
    type: 'Static',
    args: [100, 1, 100],
    position: [0, -0.5, 0],
  }));

  return (
    <mesh ref={ref as any} receiveShadow>
      <boxGeometry args={[100, 1, 100]} />
      <meshStandardMaterial color="#44aa44" />
    </mesh>
  );
};

export const Hammer = ({ position = [0, 2, -10] as [number, number, number] }) => {
  const [ref, api] = useCylinder(() => ({
    type: 'Kinematic',
    args: [0.5, 0.5, 4, 16],
    position,
    rotation: [Math.PI / 2, 0, 0],
  }));

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const angle = Math.sin(t * 1.2) * Math.PI / 3;
    api.rotation.set(Math.PI / 2, 0, angle);
  });

  return (
    <group>
        {/* Support */}
        <mesh position={[position[0], position[1] + 4, position[2]]}>
            <boxGeometry args={[0.5, 8, 0.5]} />
            <meshStandardMaterial color="gray" />
        </mesh>
        <mesh ref={ref as any} castShadow>
            <cylinderGeometry args={[0.5, 0.5, 4, 16]} />
            <meshStandardMaterial color="red" />
        </mesh>
    </group>
  );
};

export const Spinner = ({ position = [0, 0.1, -20] as [number, number, number] }) => {
    const [ref, api] = useBox(() => ({
        type: 'Kinematic',
        args: [10, 0.5, 1],
        position,
    }));

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        api.rotation.set(0, t * 1.2, 0);
    });

    return (
        <mesh ref={ref as any} castShadow>
            <boxGeometry args={[10, 0.5, 1]} />
            <meshStandardMaterial color="orange" />
        </mesh>
    );
};

export const FinishLine = ({ position = [0, 0.5, -50] as [number, number, number] }) => {
    return (
        <group position={position}>
            {/* Ground marker */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[20, 5]} />
                <meshStandardMaterial color="white" />
            </mesh>
            {/* Checkered pattern (simplified) */}
            <gridHelper args={[20, 10, 0x000000, 0x000000]} position={[0, 0.01, 0]} rotation={[0, 0, 0]} />
            
            <mesh position={[0, 2, 0]}>
                <boxGeometry args={[20, 4, 0.1]} />
                <meshStandardMaterial color="gold" />
            </mesh>
            <mesh position={[0, 4.5, 0]}>
                <boxGeometry args={[2, 1, 0.1]} />
                <meshStandardMaterial color="white" />
            </mesh>
        </group>
    );
};
