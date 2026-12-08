/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

function CourtyardMesh({ interactiveTilt = false }: { interactiveTilt?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const parcelRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // 28 soft light points (documents & questions) orbiting STRICTLY inside the courtyard walls
  const particleSeeds = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * Math.PI * 2,
        radius: 0.72 + (i % 4) * 0.22,
        height: 0.35 + (i % 5) * 0.16,
        speed: 0.22 + (i % 3) * 0.08,
      })),
    []
  );

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const targetY = interactiveTilt ? pointer.x * 0.1 + 0.55 : 0.55 + Math.sin(t * 0.25) * 0.08;
      const targetX = interactiveTilt ? -pointer.y * 0.08 + 0.12 : 0.12;
      groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.05;
    }

    if (particlesRef.current) {
      particleSeeds.forEach((p, idx) => {
        const a = p.angle + t * p.speed;
        const x = Math.cos(a) * p.radius;
        const z = Math.sin(a) * p.radius;
        const y = p.height + Math.sin(t * 1.4 + idx) * 0.06;
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(0.055);
        dummy.updateMatrix();
        particlesRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }

    // Sealed signed update parcel gently entering through the gate slot
    if (parcelRef.current) {
      const cycle = (t * 0.22) % 1;
      const zPos = 2.1 - cycle * 1.55;
      parcelRef.current.position.set(0, 0.32, Math.max(0.55, zPos));
      const scale = cycle > 0.85 ? Math.max(0.01, (1 - cycle) * 6.5) : 1;
      parcelRef.current.scale.setScalar(scale);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.4, 0]}>
      {/* Stone courtyard floor */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[3.6, 0.16, 3.6]} />
        <meshStandardMaterial color="#EFECE5" roughness={0.9} />
      </mesh>

      {/* Four cutaway perimeter walls (data stays inside) */}
      <mesh castShadow receiveShadow position={[0, 0.65, -1.7]}>
        <boxGeometry args={[3.6, 1.3, 0.2]} />
        <meshStandardMaterial color="#DDD8CE" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[-1.7, 0.65, 0]}>
        <boxGeometry args={[0.2, 1.3, 3.2]} />
        <meshStandardMaterial color="#E5E0D6" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[1.7, 0.45, 0]}>
        <boxGeometry args={[0.2, 0.9, 3.2]} />
        <meshStandardMaterial color="#E5E0D6" roughness={0.85} />
      </mesh>
      {/* Front wall split for the signed-update gate slot */}
      <mesh castShadow receiveShadow position={[-1.05, 0.42, 1.7]}>
        <boxGeometry args={[1.5, 0.84, 0.2]} />
        <meshStandardMaterial color="#DDD8CE" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[1.05, 0.42, 1.7]}>
        <boxGeometry args={[1.5, 0.84, 0.2]} />
        <meshStandardMaterial color="#DDD8CE" roughness={0.85} />
      </mesh>

      {/* Central Gudu Private AI Server Box inside the courtyard */}
      <mesh castShadow receiveShadow position={[0, 0.56, 0]}>
        <boxGeometry args={[0.72, 0.96, 0.72]} />
        <meshStandardMaterial color="#2B4C9B" roughness={0.45} metalness={0.15} />
      </mesh>
      {/* Warm jute verification indicator strip on the box */}
      <mesh position={[0, 0.86, 0.37]}>
        <boxGeometry args={[0.42, 0.06, 0.02]} />
        <meshStandardMaterial color="#D9A866" emissive="#8A5A1F" emissiveIntensity={0.6} />
      </mesh>
      {/* Healthy LED dot */}
      <mesh position={[0.22, 0.72, 0.37]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#1E7A4C" emissive="#1E7A4C" emissiveIntensity={0.8} />
      </mesh>

      {/* Sealed signed update parcel passing through the gate slot */}
      <mesh ref={parcelRef} castShadow position={[0, 0.32, 1.6]}>
        <boxGeometry args={[0.24, 0.16, 0.24]} />
        <meshStandardMaterial color="#8A5A1F" roughness={0.5} />
      </mesh>

      {/* Instanced inner document/question particles circling strictly inside the walls */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, 28]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial color="#8A5A1F" emissive="#D9A866" emissiveIntensity={0.55} />
      </instancedMesh>
    </group>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticCourtyardFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-[16px] border border-[var(--line)] bg-[var(--surface-2)] p-6 text-center">
      <svg width="240" height="180" viewBox="0 0 240 180" fill="none" aria-label="Walled courtyard diagram">
        <rect x="24" y="24" width="192" height="132" rx="12" stroke="var(--ink-2)" strokeWidth="2" strokeDasharray="6 4" fill="var(--surface)" />
        <rect x="92" y="62" width="56" height="56" rx="8" fill="var(--primary)" />
        <rect x="108" y="78" width="24" height="24" rx="4" fill="#FFFFFF" />
        <circle cx="64" cy="70" r="5" fill="var(--cite)" />
        <circle cx="176" cy="108" r="5" fill="var(--cite)" />
        <circle cx="78" cy="122" r="4" fill="var(--cite)" />
        <circle cx="164" cy="58" r="4" fill="var(--cite)" />
      </svg>
      <p className="type-body-sm mt-2 text-[var(--ink-2)]">
        Documents and questions stay inside your perimeter walls.
      </p>
    </div>
  );
}

export function WalledCourtyard3D({
  interactiveTilt = false,
  className = "h-[340px] w-full",
}: {
  interactiveTilt?: boolean;
  className?: string;
}) {
  const [canRender3D, setCanRender3D] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setCanRender3D(false);
      return;
    }
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setCanRender3D(Boolean(gl));
    } catch {
      setCanRender3D(false);
    }
  }, []);

  if (!canRender3D) {
    return (
      <div className={className}>
        <StaticCourtyardFallback />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)] shadow-nest-1 ${className}`}
      aria-label="Interactive 3D diagram of a walled courtyard holding a private Gudu AI server box"
    >
      <WebGLErrorBoundary fallback={<StaticCourtyardFallback />}>
        <Canvas dpr={[1, 1.5]} shadows camera={{ position: [3.6, 2.8, 3.9], fov: 36 }}>
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 8, 5]} intensity={1.15} castShadow color="#FFF7E8" />
          <CourtyardMesh interactiveTilt={interactiveTilt} />
          <ContactShadows position={[0, -0.48, 0]} opacity={0.28} scale={7} blur={2.4} far={3} />
        </Canvas>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]/95 px-2.5 py-1 type-label text-[var(--ink-2)]">
        Walled courtyard · Documents stay inside · Signed updates only
      </div>
    </div>
  );
}
