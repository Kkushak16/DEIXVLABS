import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// No manualChunks: the 3D scene (three + @react-three/fiber) is reached only
// through a lazy import, so Vite keeps it in its own async chunk that only
// capable desktops ever download.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
});
