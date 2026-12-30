"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  CubicBezierLine,
  Html,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import type { DebateLink, SpecialistVerdict, VerdictType } from "@/lib/types";

const VERDICT_COLORS: Record<VerdictType, string> = {
  PASS: "#1E4D3B",
  RISK: "#B45309",
  BLOCK: "#991B1B",
};

interface NodePosition {
  agent: SpecialistVerdict;
  pos: [number, number, number];
}

function CameraRig({
  focusPos,
}: {
  focusPos: [number, number, number] | null;
}) {
  const { camera } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (focusPos) {
      targetVec.set(focusPos[0] * 1.45 + 2.8, 3.8, focusPos[2] * 1.45 + 3.8);
    } else {
      targetVec.set(4.8, 4.4, 5.2);
    }
    camera.position.lerp(targetVec, Math.min(1, delta * 3.2));
  });

  return null;
}

function SpecialistNode({
  agent,
  position,
  isSelected,
  isDebating,
  onSelect,
}: {
  agent: SpecialistVerdict;
  position: [number, number, number];
  isSelected: boolean;
  isDebating: boolean;
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const color = VERDICT_COLORS[agent.verdict];

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const baseHover = isSelected ? 0.28 : isDebating ? 0.14 + Math.sin(state.clock.elapsedTime * 2.2) * 0.04 : 0.0;
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1] + baseHover,
      Math.min(1, delta * 6)
    );
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(agent.id);
      }}
    >
      {/* Matte Ceramic Pedestal */}
      <mesh castShadow receiveShadow position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.34, 0.4, 0.44, 32]} />
        <meshStandardMaterial
          color={isSelected ? "#0F2942" : "#FFFFFF"}
          roughness={0.45}
          metalness={0.08}
        />
      </mesh>

      {/* Brushed Status Crown */}
      <mesh castShadow position={[0, 0.47, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 32]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.2} />
      </mesh>

      {/* Subtle Selection Halo Ring (matte) */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.46, 0.52, 36]} />
          <meshBasicMaterial color="#0F2942" transparent opacity={0.45} />
        </mesh>
      )}

      {/* Minimalist Architectural Label */}
      <Html
        position={[0, 0.72, 0]}
        center
        distanceFactor={8}
        style={{ pointerEvents: "none" }}
      >
        <div
          className={`px-2 py-0.5 rounded-[5px] border text-[10px] font-medium whitespace-nowrap shadow-xs ${
            isSelected
              ? "bg-[#0F2942] text-white border-[#0F2942]"
              : "bg-white/95 text-[#0F172A] border-[#E2E8F0]"
          }`}
        >
          {agent.role}
        </div>
      </Html>
    </group>
  );
}

function DebateArc({
  start,
  end,
  severity,
}: {
  start: [number, number, number];
  end: [number, number, number];
  severity: "amber" | "navy";
}) {
  const midX = (start[0] + end[0]) / 2;
  const midZ = (start[2] + end[2]) / 2;
  const peakY = severity === "amber" ? 1.65 : 1.25;

  return (
    <CubicBezierLine
      start={[start[0], 0.48, start[2]]}
      end={[end[0], 0.48, end[2]]}
      midA={[midX * 0.7, peakY, midZ * 0.7]}
      midB={[midX * 0.7, peakY, midZ * 0.7]}
      color={severity === "amber" ? "#B45309" : "#0F2942"}
      lineWidth={severity === "amber" ? 2.2 : 1.4}
      dashed={severity === "amber"}
      dashScale={6}
      gapSize={2}
    />
  );
}

function BoardroomScene({
  agents,
  debates,
  selectedAgentId,
  onSelectAgent,
}: {
  agents: SpecialistVerdict[];
  debates: DebateLink[];
  selectedAgentId: string | null;
  onSelectAgent: (id: string) => void;
}) {
  const radius = 2.6;
  const nodePositions: NodePosition[] = useMemo(() => {
    return agents.map((agent, idx) => {
      const angle = (idx / Math.max(1, agents.length)) * Math.PI * 2 - Math.PI / 2;
      return {
        agent,
        pos: [
          Math.cos(angle) * radius,
          0.12,
          Math.sin(angle) * radius,
        ] as [number, number, number],
      };
    });
  }, [agents]);

  const posById = useMemo(() => {
    const map: Record<string, [number, number, number]> = {};
    for (const np of nodePositions) map[np.agent.id] = np.pos;
    return map;
  }, [nodePositions]);

  const debatingIds = useMemo(() => {
    const set = new Set<string>();
    for (const d of debates) {
      set.add(d.source_id);
      set.add(d.target_id);
    }
    return set;
  }, [debates]);

  const focusPos = selectedAgentId ? posById[selectedAgentId] ?? null : null;

  return (
    <>
      <color attach="background" args={["#F6F7F9"]} />
      <ambientLight intensity={0.85} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 6, -4]} intensity={0.4} />

      <CameraRig focusPos={focusPos} />

      {/* Floating Executive Simulation Table */}
      <group position={[0, 0, 0]}>
        <mesh receiveShadow position={[0, 0, 0]}>
          <cylinderGeometry args={[3.45, 3.55, 0.16, 64]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.55} metalness={0.05} />
        </mesh>
        {/* Subtle Architectural Rim */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.085, 0]}>
          <ringGeometry args={[3.38, 3.43, 64]} />
          <meshBasicMaterial color="#E2E8F0" />
        </mesh>

        {/* Centerpiece Head Agent (CEO / Chief of Staff) Monolith */}
        <group
          position={[0, 0.1, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectAgent("");
          }}
        >
          <mesh castShadow receiveShadow position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.48, 0.56, 0.9, 40]} />
            <meshStandardMaterial
              color="#0F2942"
              roughness={0.35}
              metalness={0.22}
            />
          </mesh>
          <mesh position={[0, 0.93, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 0.05, 40]} />
            <meshStandardMaterial
              color="#CBD5E1"
              roughness={0.25}
              metalness={0.55}
            />
          </mesh>
          <Html
            position={[0, 1.18, 0]}
            center
            distanceFactor={8}
            style={{ pointerEvents: "none" }}
          >
            <div className="px-2.5 py-0.5 rounded-[5px] bg-[#0F2942] text-white text-[10px] font-mono uppercase tracking-wider whitespace-nowrap shadow-xs">
              CEO · Chief of Staff
            </div>
          </Html>
        </group>

        {/* Signal Arcs from Head Agent to Specialists */}
        {nodePositions.map(({ agent, pos }) => (
          <CubicBezierLine
            key={`sig-${agent.id}`}
            start={[0, 0.72, 0]}
            end={[pos[0], 0.45, pos[2]]}
            midA={[pos[0] * 0.35, 1.1, pos[2] * 0.35]}
            midB={[pos[0] * 0.75, 0.85, pos[2] * 0.75]}
            color="#CBD5E1"
            lineWidth={1.1}
          />
        ))}

        {/* Adversarial Debate Arcs */}
        {debates.map((d, idx) => {
          const s = posById[d.source_id];
          const t = posById[d.target_id];
          if (!s || !t) return null;
          return (
            <DebateArc
              key={`debate-${idx}`}
              start={s}
              end={t}
              severity={d.severity}
            />
          );
        })}

        {/* 7 Specialist Nodes */}
        {nodePositions.map(({ agent, pos }) => (
          <SpecialistNode
            key={agent.id}
            agent={agent}
            position={pos}
            isSelected={selectedAgentId === agent.id}
            isDebating={debatingIds.has(agent.id)}
            onSelect={onSelectAgent}
          />
        ))}
      </group>

      <ContactShadows
        position={[0, -0.25, 0]}
        opacity={0.22}
        scale={10}
        blur={2.4}
        far={4}
        color="#0F172A"
      />

      <OrbitControls
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={4.2}
        maxDistance={9.5}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2.25}
      />
    </>
  );
}

export function ExecutiveBoardroom3D({
  agents,
  debates = [],
  selectedAgentId = null,
  onSelectAgent,
  className = "h-[420px]",
}: {
  agents: SpecialistVerdict[];
  debates?: DebateLink[];
  selectedAgentId?: string | null;
  onSelectAgent?: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full rounded-[8px] border border-[#E2E8F0] bg-[#F6F7F9] overflow-hidden ${className}`}
    >
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [4.8, 4.4, 5.2], fov: 38 }}
      >
        <BoardroomScene
          agents={agents}
          debates={debates}
          selectedAgentId={selectedAgentId}
          onSelectAgent={(id) => onSelectAgent?.(id)}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 px-2.5 py-1 rounded-[6px] bg-white/90 border border-[#E2E8F0] text-[10px] font-mono text-[#475569]">
        <span>Drag to orbit · Click node to inspect</span>
      </div>
    </div>
  );
}
