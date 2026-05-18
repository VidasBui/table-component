import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { readFileSync } from 'fs';

const EXTERNALS = ['react', 'react-dom', 'react/jsx-runtime'];

function emitStylesheet() {
  return {
    name: 'rtl-emit-stylesheet',
    generateBundle() {
      const vars = readFileSync(
        resolve(__dirname, 'src/styles/vars.css'),
        'utf-8',
      );
      const components = readFileSync(
        resolve(__dirname, 'src/styles/components.css'),
        'utf-8',
      );
      (this as { emitFile: (o: object) => void }).emitFile({
        type: 'asset',
        fileName: 'index.css',
        source: `${vars}\n${components}`,
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),

    dts({
      rollupTypes: true,
      insertTypesEntry: true,
      include: ['src'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/styles/**',
      ],
    }),

    emitStylesheet(),
  ],

  build: {

    target: 'es2019',

    emptyOutDir: true,

    sourcemap: true,

    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'ReactTableLib',
      formats: ['es', 'cjs'],

      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },

    rollupOptions: {
      external: EXTERNALS,

      output: {

        interop: 'auto',

        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'ReactJsxRuntime',
        },
      },
    },
  },
});

