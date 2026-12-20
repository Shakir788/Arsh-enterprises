"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type PointerRef = MutableRefObject<{ x: number; y: number }>;

type LayerProps = {
  z: number;
  spacing: number;
  opacity: number;
  speed: number;
  phase: number;
  span: number;
  radius: number;
};

const WIRE_HEIGHT = 16;

/* Small deterministic random so particle positions are stable. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* One plane of tensioned steel wires, drawn as a single instanced mesh. */
function WireLayer({
  z,
  spacing,
  opacity,
  speed,
  phase,
  span,
  radius,
}: LayerProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const count = Math.ceil(span / spacing);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime * speed + phase;
    for (let i = 0; i < count; i++) {
      dummy.position.set(
        (i - (count - 1) / 2) * spacing + Math.sin(t + i * 0.9) * 0.006,
        0,
        z
      );
      dummy.rotation.set(0, 0, Math.sin(t * 1.2 + i * 1.7) * 0.0012);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <cylinderGeometry args={[radius, radius, WIRE_HEIGHT, 6]} />
      <meshStandardMaterial
        color="#dfe6ea"
        metalness={1}
        roughness={0.28}
        emissive="#243038"
        emissiveIntensity={1}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

/* Floating gold dust for depth. */
function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);

  const { positions, texture } = useMemo(() => {
    const rand = mulberry32(7);
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (rand() - 0.5) * 16;
      p[i * 3 + 1] = (rand() - 0.5) * 9;
      p[i * 3 + 2] = -3 + rand() * 6;
    }
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,226,160,1)");
      g.addColorStop(1, "rgba(255,226,160,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    return { positions: p, texture: new THREE.CanvasTexture(c) };
  }, [count]);

  useFrame(({ clock }) => {
    const pts = ref.current;
    if (!pts) return;
    const t = clock.elapsedTime;
    pts.rotation.y = t * 0.02;
    pts.position.y = Math.sin(t * 0.2) * 0.12;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* A warm gold light sweeps across the wires, a cool one answers from the other side. */
function Lights() {
  const gold = useRef<THREE.PointLight>(null);
  const cool = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (gold.current) gold.current.position.x = Math.sin(t * 0.4) * 6.5;
    if (cool.current)
      cool.current.position.x = Math.sin(t * 0.4 + Math.PI) * 6.5;
  });

  return (
    <>
      <ambientLight intensity={0.25} />
      <pointLight
        ref={gold}
        position={[0, 0.8, 2.6]}
        color="#e0b968"
        intensity={55}
        distance={10}
        decay={1.6}
      />
      <pointLight
        ref={cool}
        position={[0, -0.6, 2.4]}
        color="#9bb8d3"
        intensity={22}
        distance={10}
        decay={1.6}
      />
    </>
  );
}

/* Slow dolly-in on load, then gentle drift plus mouse parallax. */
function Rig({ pointer }: { pointer: PointerRef }) {
  useFrame(({ camera, clock }, dt) => {
    const t = clock.elapsedTime;
    const intro = Math.min(t / 2.4, 1);
    const eased = 1 - Math.pow(1 - intro, 3);
    const k = 1 - Math.exp(-dt * 2.5);
    const tx = pointer.current.x * 0.55 + Math.sin(t * 0.18) * 0.35;
    const ty = pointer.current.y * 0.3 + Math.cos(t * 0.14) * 0.12;
    camera.position.x += (tx - camera.position.x) * k;
    camera.position.y += (ty - camera.position.y) * k;
    camera.position.z = 7.6 - 1.6 * eased;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Scene({ mobile, pointer }: { mobile: boolean; pointer: PointerRef }) {
  const m = mobile ? 1.25 : 1;
  const span = mobile ? 9 : 16;
  return (
    <>
      <Lights />
      <Rig pointer={pointer} />
      <WireLayer z={-3.2} spacing={0.62 * m} opacity={0.22} speed={0.6} phase={0} span={span} radius={0.011} />
      <WireLayer z={-1.4} spacing={0.5 * m} opacity={0.4} speed={0.8} phase={2} span={span} radius={0.008} />
      <WireLayer z={0.6} spacing={0.42 * m} opacity={0.7} speed={1} phase={4} span={span} radius={0.0055} />
      <Dust count={mobile ? 60 : 130} />
    </>
  );
}

export default function HeroScene({ onReady }: { onReady?: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(true);
  const [mobile] = useState(
    () => window.matchMedia("(max-width: 767px)").matches
  );
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [supported] = useState(() => {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  /* Stop rendering when the hero is scrolled out of view. */
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) =>
      setActive(entry.isIntersecting)
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!supported) return null;

  return (
    <div ref={wrapRef} className="h-full w-full">
      <Canvas
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        camera={{ position: [0, 0, 7.6], fov: 40, near: 0.1, far: 40 }}
        gl={{
          antialias: !mobile,
          alpha: true,
          powerPreference: "high-performance",
        }}
        frameloop={reduced ? "demand" : active ? "always" : "never"}
        onCreated={() => onReady?.()}
      >
        <Scene mobile={mobile} pointer={pointer} />
      </Canvas>
    </div>
  );
}