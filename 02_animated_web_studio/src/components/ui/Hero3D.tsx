import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

export interface Hero3DProps {
  paused?: boolean;
  className?: string;
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const ParticleField: React.FC<{ count: number; paused: boolean }> = ({ count, paused }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const buffer = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Distribute in a soft flattened spherical shell for depth without visual clutter
      const radius = 2.4 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      buffer[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      buffer[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      buffer[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.6;
    }
    return buffer;
  }, [count]);

  useFrame((state, delta) => {
    if (paused || !pointsRef.current) return;
    const clampedDelta = Math.min(delta, 0.05);
    pointsRef.current.rotation.y += clampedDelta * 0.055;
    pointsRef.current.rotation.x = THREE.MathUtils.lerp(
      pointsRef.current.rotation.x,
      state.pointer.y * 0.14,
      0.04
    );
    pointsRef.current.rotation.z = THREE.MathUtils.lerp(
      pointsRef.current.rotation.z,
      -state.pointer.x * 0.08,
      0.04
    );
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#67e8f9"
        size={0.032}
        sizeAttenuation
        depthWrite={false}
        opacity={0.62}
      />
    </Points>
  );
};

const ArchitecturalMesh: React.FC<{ paused: boolean }> = ({ paused }) => {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (paused) return;
    const clampedDelta = Math.min(delta, 0.05);
    if (outerRef.current) {
      outerRef.current.rotation.y += clampedDelta * 0.14;
      outerRef.current.rotation.x += clampedDelta * 0.06;
      outerRef.current.position.x = THREE.MathUtils.lerp(
        outerRef.current.position.x,
        1.55 + state.pointer.x * 0.35,
        0.04
      );
      outerRef.current.position.y = THREE.MathUtils.lerp(
        outerRef.current.position.y,
        0.1 + state.pointer.y * 0.28,
        0.04
      );
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= clampedDelta * 0.18;
      innerRef.current.rotation.z += clampedDelta * 0.09;
    }
  });

  return (
    <group>
      <mesh ref={outerRef} position={[1.55, 0.1, -0.8]}>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshBasicMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.26}
        />
        <mesh ref={innerRef}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0f766e"
            emissiveIntensity={0.45}
            metalness={0.65}
            roughness={0.28}
            transparent
            opacity={0.42}
          />
        </mesh>
      </mesh>
    </group>
  );
};

const StaticFallback: React.FC = () => (
  <div
    aria-hidden="true"
    className="h-full w-full"
    style={{
      background:
        'radial-gradient(640px 420px at 74% 42%, rgba(56, 189, 248, 0.18), transparent 68%), radial-gradient(520px 360px at 26% 72%, rgba(52, 211, 153, 0.12), transparent 66%)',
    }}
  />
);

export const Hero3D: React.FC<Hero3DProps> = ({ paused = false, className = '' }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      setIsMobile(mobileQuery.matches);
      setReducedMotion(motionQuery.matches);
    };
    sync();

    mobileQuery.addEventListener('change', sync);
    motionQuery.addEventListener('change', sync);
    return () => {
      mobileQuery.removeEventListener('change', sync);
      motionQuery.removeEventListener('change', sync);
    };
  }, []);

  const effectivelyPaused = paused || reducedMotion;
  const particleCount = isMobile ? 380 : 840;

  return (
    <div className={`pointer-events-none relative h-full w-full ${className}`} aria-hidden="true">
      <CanvasErrorBoundary fallback={<StaticFallback />}>
        <Canvas
          camera={{ position: [0, 0, 6.2], fov: 46 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 5, 4]} intensity={1.1} color="#bae6fd" />
          <pointLight position={[-4, -2, 2]} intensity={0.75} color="#34d399" />
          <ParticleField count={particleCount} paused={effectivelyPaused} />
          <ArchitecturalMesh paused={effectivelyPaused} />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
