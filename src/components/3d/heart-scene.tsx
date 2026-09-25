'use client';

import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Create a particle sphere that resembles a heart shape
function HeartParticles() {
  const points = useRef<THREE.Points>(null);
  
  // Generate deterministic points in a sphere, then shape it slightly
  const particles = React.useMemo(() => {
    const temp: number[] = [];
    let seed = 42;
    const lcg = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 2000; i++) {
      const r = 2.5;
      const theta = 2 * Math.PI * lcg();
      const phi = Math.acos(2 * lcg() - 1);
      
      const x = r * Math.sin(phi) * Math.cos(theta);
      let y = r * Math.sin(phi) * Math.sin(theta);
      let z = r * Math.cos(phi);
      
      // Basic heart shape modifier
      y = y + Math.abs(x) * 0.5;
      z = z * 0.5;

      temp.push(x, y, z);
    }
    return new Float32Array(temp);
  }, []);

  useFrame((state, delta) => {
    if (points.current) {
      points.current.rotation.y += delta * 0.1;
      points.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
      
      // Heartbeat pulse effect
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      points.current.scale.set(pulse, pulse, pulse);
    }
  });

  return (
    <Points ref={points} positions={particles} stride={3}>
      <PointMaterial
        transparent
        color="#E53935"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

export function HeartScene() {
  return (
    <div className="w-full h-full min-h-[400px] relative">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#E53935" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#1565C0" />
        <Float
          speed={2} // Animation speed, defaults to 1
          rotationIntensity={0.5} // XYZ rotation intensity, defaults to 1
          floatIntensity={1} // Up/down float intensity, works like a multiplier with floatingRange,defaults to 1
          floatingRange={[-0.1, 0.1]} // Range of y-axis values the object will float within, defaults to [-0.1,0.1]
        >
          <HeartParticles />
        </Float>
      </Canvas>
      {/* Overlay glowing effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
    </div>
  );
}
