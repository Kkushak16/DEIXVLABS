import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { scrollState } from '../lib/motion';

const AMBER = '#f2a541';
const EMBER = '#e0703a';
const CREAM = '#ece6d3';

/**
 * The "lab core": a faceted amber crystal inside a wireframe shell, with an
 * orbit ring and a cloud of motes. Scroll progress turns it and walks it from
 * side to side so it never sits behind the same column of text for long.
 */
export function LabCore() {
  const group = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.LineSegments>(null);
  const ring = useRef<THREE.Mesh>(null);
  const motes = useRef<THREE.Points>(null);

  const shellGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.75, 1)), []);
  const moteGeo = useMemo(() => {
    const count = 420;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Points on a thick spherical shell, generated once.
      const r = 3 + ((i * 7919) % 1000) / 1000 * 3.5;
      const theta = ((i * 104729) % 1000) / 1000 * Math.PI * 2;
      const phi = Math.acos(2 * (((i * 15485863) % 1000) / 1000) - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.6;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useEffect(() => () => { shellGeo.dispose(); moteGeo.dispose(); }, [shellGeo, moteGeo]);

  useFrame((state, delta) => {
    const p = scrollState.progress;
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;
    const targetX = Math.sin(p * Math.PI * 3 + 0.6) * 3.6; // stay towards the edges
    const targetY = Math.cos(p * Math.PI * 2) * 0.4;
    const k = 1 - Math.pow(0.04, delta); // smooth follow
    g.position.x += (targetX - g.position.x) * k;
    g.position.y += (targetY - g.position.y) * k;
    g.rotation.y += (p * Math.PI * 4 + t * 0.12 - g.rotation.y) * k;
    const kick = Math.min(Math.abs(scrollState.velocity) * 0.004, 0.25);
    if (crystal.current) {
      crystal.current.rotation.x = t * 0.35;
      crystal.current.rotation.z = t * 0.2;
      const s = 1 + Math.sin(t * 1.6) * 0.03 + kick;
      crystal.current.scale.setScalar(s);
    }
    if (shell.current) shell.current.rotation.x = -t * 0.08 + p * Math.PI;
    if (ring.current) { ring.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4) * 0.15; ring.current.rotation.z = t * 0.3; }
    if (motes.current) motes.current.rotation.y = -t * 0.03 - p * 1.2;
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 3, 5]} intensity={70} color={AMBER} />
      <pointLight position={[0, 4, 2]} intensity={25} color={CREAM} />
      <pointLight position={[-5, -2, -3]} intensity={18} color="#8fa3b8" />
      <group ref={group} scale={0.82}>
        <mesh ref={crystal}>
          <icosahedronGeometry args={[0.78, 0]} />
          <meshStandardMaterial color="#3b2612" emissive={EMBER} emissiveIntensity={0.12} metalness={0.92} roughness={0.22} flatShading />
        </mesh>
        <lineSegments ref={shell} geometry={shellGeo}>
          <lineBasicMaterial color={AMBER} transparent opacity={0.32} />
        </lineSegments>
        <mesh ref={ring}>
          <torusGeometry args={[2.45, 0.012, 8, 160]} />
          <meshBasicMaterial color={AMBER} transparent opacity={0.4} />
        </mesh>
      </group>
      <points ref={motes} geometry={moteGeo}>
        <pointsMaterial color={CREAM} size={0.03} transparent opacity={0.55} sizeAttenuation depthWrite={false} />
      </points>
    </>
  );
}
