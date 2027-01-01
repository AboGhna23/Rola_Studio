import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


export default defineConfig({
  base: "./",
  plugins: [react()],
  base: '/Rola_Studio/',
  server: {
    port: 5173,
    open: false
    
  }
});
