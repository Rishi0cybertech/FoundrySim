"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { ThemeName } from "@/lib/types";

export type CompanionState = "idle" | "thinking" | "presenting" | "alert";

function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} scale={1.15} position={[0, -0.5, 0]} />;
}

function ProceduralCompanion({
  state,
  theme,
  pointerRef,
}: {
  state: CompanionState;
  theme: ThemeName;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const statusDotRef = useRef<THREE.Mesh>(null);

  const isSky = theme === "sky-night";
  const bodyColor = isSky ? "#1E293B" : "#F5F0E6";
  const headColor = isSky ? "#EEF2F7" : "#FCF9F3";
  const visorColor = isSky ? "#0B1324" : "#231F1A";
  const collarColor = isSky ? "#D6B25E" : "#B4532A";
  const alertColor = state === "alert" ? "#B45309" : collarColor;

  useFrame((clockState, delta) => {
    const t = clockState.clock.elapsedTime;
    if (rootRef.current) {
      // Gentle breathing bob
      const targetY = Math.sin(t * 1.8) * 0.045;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetY,
        Math.min(1, delta * 5)
      );

      // Presenting lean forward
      const targetRotX = state === "presenting" ? 0.12 : 0;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 4)
      );
    }

    if (headRef.current) {
      // Cursor-tracking look + thinking head tilt
      const lookY = pointerRef.current.x * 0.28;
      const lookX = -pointerRef.current.y * 0.16;
      const tiltZ = state === "thinking" ? 0.14 : 0;

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        lookY,
        Math.min(1, delta * 4.5)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        lookX,
        Math.min(1, delta * 4.5)
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        tiltZ,
        Math.min(1, delta * 4.5)
      );
    }

    if (statusDotRef.current) {
      const pulse =
        state === "thinking"
          ? 0.85 + Math.sin(t * 4.5) * 0.25
          : 1.0;
      statusDotRef.current.scale.setScalar(pulse);
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* Sculpted Matte Torso Silhouette */}
      <mesh castShadow receiveShadow position={[0, -0.28, 0]}>
        <capsuleGeometry args={[0.42, 0.36, 16, 32]} />
        <meshStandardMaterial
          color={bodyColor}
          roughness={0.52}
          metalness={0.12}
        />
      </mesh>

      {/* Tailored Executive Collar / Accent Ring */}
      <mesh
        castShadow
        position={[0, 0.12, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.36, 0.045, 16, 48]} />
        <meshStandardMaterial
          color={collarColor}
          roughness={0.35}
          metalness={0.35}
        />
      </mesh>

      {/* Head Group with Cursor Tracking */}
      <group ref={headRef} position={[0, 0.56, 0]}>
        {/* Ceramic Matte Head */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshStandardMaterial
            color={headColor}
            roughness={0.42}
            metalness={0.08}
          />
        </mesh>

        {/* Minimalist Expressive Visor */}
        <mesh position={[0, 0.02, 0.26]} scale={[1.15, 0.58, 0.45]}>
          <sphereGeometry args={[0.22, 24, 24]} />
          <meshStandardMaterial
            color={visorColor}
            roughness={0.25}
            metalness={0.25}
          />
        </mesh>

        {/* Calm Expressive Eyes */}
        <mesh position={[-0.085, 0.03, 0.355]}>
          <sphereGeometry args={[0.028, 16, 16]} />
          <meshStandardMaterial color={collarColor} roughness={0.3} />
        </mesh>
        <mesh position={[0.085, 0.03, 0.355]}>
          <sphereGeometry args={[0.028, 16, 16]} />
          <meshStandardMaterial color={collarColor} roughness={0.3} />
        </mesh>

        {/* Calm Status Dot */}
        <mesh ref={statusDotRef} position={[0.26, 0.22, 0.15]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshStandardMaterial
            color={state === "alert" ? "#8F1D24" : collarColor}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Subtle Alert Halo Ring (only when RISK or BLOCK is flagged) */}
      {state === "alert" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.78, 0]}>
          <ringGeometry args={[0.62, 0.7, 48]} />
          <meshBasicMaterial color={alertColor} transparent opacity={0.45} />
        </mesh>
      )}
    </group>
  );
}

const STATE_LABELS: Record<CompanionState, string> = {
  idle: "Ready · Standing By",
  thinking: "Thinking · Auditing",
  presenting: "Presenting Brief",
  alert: "Alert · Risk / Block",
};

export function CeoCompanion3D({
  state,
  theme,
}: {
  state: CompanionState;
  theme: ThemeName;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [hasCustomGlb, setHasCustomGlb] = useState(false);

  useEffect(() => {
    fetch("/models/ceo-companion.glb", { method: "HEAD" })
      .then((res) => {
        if (res.ok) setHasCustomGlb(true);
      })
      .catch(() => {});
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative w-full h-[220px] sm:h-[240px] rounded-2xl border overflow-hidden"
      style={{
        backgroundColor: "var(--bg-card)",
        borderColor: "var(--border-hairline)",
      }}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 2.75], fov: 36 }}
      >
        <ambientLight intensity={0.75} />
        {/* Soft Warm Key Light */}
        <directionalLight
          position={[2.5, 4, 3]}
          intensity={1.25}
          color="#FFF7ED"
          castShadow
        />
        {/* Subtle Rim Light */}
        <directionalLight
          position={[-3, 2, -2]}
          intensity={0.55}
          color={theme === "sky-night" ? "#D6B25E" : "#C59B37"}
        />

        <Suspense fallback={null}>
          {hasCustomGlb ? (
            <GlbModel url="/models/ceo-companion.glb" />
          ) : (
            <ProceduralCompanion
              state={state}
              theme={theme}
              pointerRef={pointerRef}
            />
          )}
        </Suspense>

        <ContactShadows
          position={[0, -0.86, 0]}
          opacity={0.28}
          scale={4}
          blur={2.2}
          far={2}
        />
      </Canvas>

      {/* Subtle Tactile State Pill */}
      <div
        className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5"
        style={{
          backgroundColor: "var(--bg-canvas)",
          borderColor: "var(--border-hairline)",
          color: "var(--text-muted)",
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{
            backgroundColor:
              state === "alert" ? "#8F1D24" : "var(--accent-primary)",
          }}
        />
        {STATE_LABELS[state]}
      </div>
    </div>
  );
}
