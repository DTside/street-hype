'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, ContactShadows, MeshDistortMaterial } from '@react-three/drei';
import { useRef } from 'react';
import * as THREE from 'three';

// Компонент Абстрактной Фигуры
function AbstractShape(props: any) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ref.current) {
        // Вращаем фигуру
        ref.current.rotation.x = t / 4;
        ref.current.rotation.y = t / 2;
    }
  });

  return (
    <mesh ref={ref} {...props}>
      {/* args: [radius, tube, tubularSegments, radialSegments] 
         Было: [0.8, 0.3, ...] -> Стало: [0.6, 0.2, ...] (Поменьше и потоньше)
      */}
      <torusKnotGeometry args={[0.6, 0.2, 100, 16]} />
      
      <MeshDistortMaterial 
        color="#2563eb" 
        envMapIntensity={1} 
        clearcoat={1} 
        clearcoatRoughness={0.1} 
        metalness={0.5} 
        distort={0.4} 
        speed={2} 
      />
    </mesh>
  );
}

export default function Hero3D() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none md:left-1/3">
      {/* fov: 45 -> 50 (чуть отдалим камеру) */}
      <Canvas shadows camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <Float speed={2} rotationIntensity={1} floatIntensity={1}>
           {/* scale={0.8} — уменьшаем общий размер до 80% */}
           <AbstractShape position={[0, 0, 0]} scale={0.8} />
        </Float>

        <ContactShadows resolution={1024} scale={5} blur={2} opacity={0.5} far={10} color="#000000" />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}