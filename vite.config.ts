import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // 相对路径，便于 dist 直接分发/静态托管到任意子目录
  base: './',
});