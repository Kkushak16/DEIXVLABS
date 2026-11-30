import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { LabCore } from './LabCore';

/**
 * The site's single WebGL canvas (fixed, behind the content, click-through).
 * Rendering stops while it is off-screen or the tab is hidden.
 * Loaded lazily by MainSubpage only on capable desktop browsers.
 */
export default function ExperienceCanvas({ active }: { active: boolean }) {
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  return (
    <div className={`xp-canvas ${active ? 'is-active' : ''}`} aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        // 'demand' still draws one frame on mount, so shaders compile now rather than mid-scroll.
        frameloop={active && tabVisible ? 'always' : 'demand'}
      >
        <LabCore />
      </Canvas>
    </div>
  );
}
