import { defineConfig } from 'vite';
import usePHP from '../../../dist/index.mjs';

export default defineConfig({
	plugins: [usePHP()],
	server: { port: 3927, strictPort: true },
});
