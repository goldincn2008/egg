import { useSphere } from '@react-three/cannon';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useKeyboard } from '../../hooks/useKeyboard';
import { useInputStore } from '../../inputStore';
import { useGameStore } from '../../store';

import { sounds } from '../../services/soundService';

const SPEED = 7;
const JUMP_FORCE = 5.5;
const ROLL_SPEED = 16;

export const Player = () => {
  const { camera } = useThree();
  const keyboard = useKeyboard();
  const { moveVector, isJumping, isRolling: mobileRolling } = useInputStore();
  const { finishPlayer, setGameState } = useGameStore();
  
  const [ref, api] = useSphere(() => ({
    mass: 1,
    position: [0, 2, 0],
    args: [0.5],
    fixedRotation: true,
  }));

  const velocity = useRef([0, 0, 0]);
  useEffect(() => api.velocity.subscribe((v) => (velocity.current = v)), [api.velocity]);

  const pos = useRef([0, 0, 0]);
  useEffect(() => api.position.subscribe((p) => (pos.current = p)), [api.position]);

  const rollCooldown = useRef(0);
  const isRolling = useRef(false);
  const hasFinished = useRef(false);

  useFrame((state, delta) => {
    const { forward, backward, left, right, jump, roll } = keyboard;

    // Combine keyboard and joystick
    const combinedX = (Number(right) - Number(left)) || moveVector.x;
    const combinedZ = (Number(backward) - Number(forward)) || -moveVector.y;

    const direction = new THREE.Vector3(combinedX, 0, combinedZ);
    if (direction.length() > 0.1) {
        direction.normalize().applyEuler(camera.rotation);
        direction.y = 0; // Keep on ground plane
        direction.normalize();
    }

    // Roll logic
    if ((roll || mobileRolling) && rollCooldown.current <= 0) {
      isRolling.current = true;
      rollCooldown.current = 2.5;
      sounds.playRoll();
      setTimeout(() => (isRolling.current = false), 500);
    }
    if (rollCooldown.current > 0) rollCooldown.current -= delta;

    const currentSpeed = isRolling.current ? ROLL_SPEED : SPEED;
    
    if (direction.length() > 0.1) {
        api.velocity.set(direction.x * currentSpeed, velocity.current[1], direction.z * currentSpeed);
    } else {
        api.velocity.set(0, velocity.current[1], 0);
    }

    // Jump logic
    if ((jump || isJumping) && Math.abs(velocity.current[1]) < 0.1) {
      api.velocity.set(velocity.current[0], JUMP_FORCE, velocity.current[2]);
      sounds.playJump();
    }

    // Respawn if fall
    if (pos.current[1] < -5) {
        api.position.set(0, 5, 0);
        api.velocity.set(0, 0, 0);
    }

    // Finish detection
    if (pos.current[2] < -58 && !hasFinished.current) {
        hasFinished.current = true;
        finishPlayer('player', Date.now());
        sounds.playFinish();
        setGameState('ENDING');
    }

    // Camera follow with rotation
    const cameraRotationY = useInputStore.getState().cameraRotation;
    const cameraOffset = new THREE.Vector3(0, 6, 10);
    cameraOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), cameraRotationY);
    
    const targetPos = new THREE.Vector3(pos.current[0], pos.current[1], pos.current[2]);
    state.camera.position.lerp(targetPos.clone().add(cameraOffset), 0.1);
    state.camera.lookAt(targetPos);
  });

  return (
    <group ref={ref as any}>
      <mesh castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial color="#ffcc00" />
      </mesh>
      {/* Face */}
      <group position={[0, 0, 0.4]}>
          <mesh position={[0.15, 0.1, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="black" />
          </mesh>
          <mesh position={[-0.15, 0.1, 0]}>
            <sphereGeometry args={[0.08, 16, 16]} />
            <meshStandardMaterial color="black" />
          </mesh>
          <mesh position={[0, -0.1, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.1, 0.02, 16, 32, Math.PI]} />
            <meshStandardMaterial color="black" />
          </mesh>
      </group>
    </group>
  );
};
