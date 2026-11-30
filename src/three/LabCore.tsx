import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { scrollState } from '../lib/motion';

const PEARL = '#fbf4e6';
const AMBER = '#f6c27a';
const CREAM = '#f3ecd9';

/**
 * The "lab core": a light, glass-like orb with a soft glowing heart, lit by a
 * small procedural studio environment so it picks up real reflections.
 *
 * It lives on the screen edges only: as you scroll it docks against the left
 * or right edge (half off-screen) and, when it changes sides, it shrinks away
 * and grows back on the other side instead of crossing behind the text.
 */
export function LabCore() {
  const gl = useThree((s) => s.gl);
  const get = useThree((s) => s.get);
  const viewport = useThree((s) => s.viewport);
  const group = useRef<THREE.Group>(null);
  const orb = useRef<THREE.Mesh>(null);
  const heart = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const motes = useRef<THREE.Points>(null);

  // Procedural environment map (no download): soft studio light for reflections.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const { scene } = get();
    scene.environment = env;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, get]);

  const moteGeo = useMemo(() => {
    const count = 160;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.5 + ((i * 7919) % 1000) / 1000 * 1.6;
      const theta = ((i * 104729) % 1000) / 1000 * Math.PI * 2;
      const phi = Math.acos(2 * (((i * 15485863) % 1000) / 1000) - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => moteGeo.dispose(), [moteGeo]);

  useFrame((state, delta) => {
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    // side in [-1, 1]; tanh makes it dwell at the edges and switch quickly.
    const wave = Math.sin(p * Math.PI * 3 + 0.6);
    const side = Math.tanh(wave * 4);
    const edge = viewport.width / 2 + 0.25; // centre just past the edge: only the inner half shows
    const targetX = side * edge;
    const targetY = Math.cos(p * Math.PI * 2) * 0.9 + Math.sin(t * 0.5) * 0.08;
    // Shrink to nothing while switching sides, so it never sits behind text.
    const targetS = 0.8 * Math.min(1, Math.abs(wave) * 2.2);
    const k = 1 - Math.pow(0.03, delta);
    g.position.x += (targetX - g.position.x) * k;
    g.position.y += (targetY - g.position.y) * k;
    const s = g.scale.x + (targetS - g.scale.x) * k;
    g.scale.setScalar(Math.max(s, 0.0001));
    g.visible = s > 0.02;

    const kick = Math.min(Math.abs(scrollState.velocity) * 0.002, 0.12);
    if (orb.current) {
      orb.current.rotation.y = t * 0.15 + p * Math.PI * 2;
      orb.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    if (heart.current) {
      const pulse = 1 + Math.sin(t * 1.4) * 0.06 + kick;
      heart.current.scale.setScalar(pulse);
      heart.current.rotation.y = -t * 0.4;
      heart.current.rotation.x = t * 0.25;
    }
    if (ring.current) {
      ring.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.35) * 0.12;
      ring.current.rotation.z = t * 0.25;
    }
    if (motes.current) motes.current.rotation.y = -t * 0.05 - p * 1.5;
  });

  return (
    <>
      <ambientLight intensity={0.6} color={CREAM} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#fff3dc" />
      <pointLight position={[-4, -2, 3]} intensity={12} color={AMBER} />
      <group ref={group} scale={0.0001}>
        {/* Outer glass: refractive, clear-coated, with a faint iridescent sheen. */}
        <mesh ref={orb}>
          <sphereGeometry args={[1.15, 64, 64]} />
          <meshPhysicalMaterial
            color={PEARL}
            transmission={1}
            thickness={1.4}
            ior={1.45}
            roughness={0.06}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.05}
            iridescence={0.55}
            iridescenceIOR={1.3}
            attenuationColor="#ffe2b0"
            attenuationDistance={2.4}
            envMapIntensity={1.3}
          />
        </mesh>
        {/* Soft glowing heart seen through the glass. */}
        <mesh ref={heart}>
          <icosahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#fff6e6" emissive={AMBER} emissiveIntensity={0.9} roughness={0.35} metalness={0.1} flatShading />
        </mesh>
        <mesh ref={ring}>
          <torusGeometry args={[1.7, 0.008, 8, 180]} />
          <meshBasicMaterial color={CREAM} transparent opacity={0.45} />
        </mesh>
        <points ref={motes} geometry={moteGeo}>
          <pointsMaterial color={CREAM} size={0.025} transparent opacity={0.6} sizeAttenuation depthWrite={false} />
        </points>
      </group>
    </>
  );
}
