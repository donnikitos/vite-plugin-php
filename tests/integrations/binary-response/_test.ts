import { describe, it, expect, beforeAll, afterAll } from 'bun:test';
import { resolve } from 'node:path';
import { ensurePluginBuilt } from '../utils';

const fixtureDir = resolve(import.meta.dir);
const port = 3927;
let server: ReturnType<typeof Bun.spawn> | undefined;

async function waitForServer(url: string) {
	for (let i = 0; i < 100; i++) {
		try {
			await fetch(url);
			return;
		} catch {
			await Bun.sleep(100);
		}
	}
	throw new Error('dev server did not start');
}

describe('binary response forwarding', () => {
	beforeAll(async () => {
		await ensurePluginBuilt();
		server = Bun.spawn(
			['bun', 'vite', '--port', String(port), '--strictPort'],
			{
				detached: false,
				cwd: fixtureDir,
				stdout: 'ignore',
				stderr: 'ignore',
			},
		);
		await waitForServer(`http://localhost:${port}/index.php?type=html`);
	}, 30000);

	afterAll(async () => {
		server?.kill();
		await server?.exited;
		// vite and the PHP server it starts can outlive the spawned process
		Bun.spawnSync(['pkill', '-f', `vite --port ${port}`]);
		Bun.spawnSync(['pkill', '-f', `php -S localhost:.* ${fixtureDir}`]);
	});

	it('forwards binary PHP responses byte for byte', async () => {
		const response = await fetch(
			`http://localhost:${port}/index.php?type=png`,
		);
		const body = new Uint8Array(await response.arrayBuffer());
		const expected = Uint8Array.from({ length: 256 }, (_, i) => i);

		expect(response.headers.get('content-type')).toBe('image/png');
		expect(body.length).toBe(expected.length);
		expect(body).toEqual(expected);
		const length = response.headers.get('content-length');
		if (length !== null) {
			expect(Number(length)).toBe(expected.length);
		}
	});

	it('still injects the Vite client into HTML responses', async () => {
		const response = await fetch(
			`http://localhost:${port}/index.php?type=html`,
		);
		const html = await response.text();

		expect(html).toContain('/@vite/client');
		expect(html).toContain('Grüße');
	});
});
