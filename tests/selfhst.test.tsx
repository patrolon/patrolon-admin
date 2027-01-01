import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SocketContext } from '../src/hooks/useSocket';
import { setLocale } from '../src/stores/locale';
import { setRemoteIcons } from '../src/stores/remoteIcons';
import type { App } from '../src/types/protocol';
import {
	ICON_BASE,
	iconUrl,
	matchIcon,
	parseIndex,
	resetIndex,
	searchIcons,
} from '../src/utils/selfhst';
import { createSocketClient } from '../src/utils/socketClient';
import Apps from '../src/views/Apps';
import { FakeSocket } from './fakeSocket';

// jsdom has no canvas.
vi.mock('../src/utils/icon', () => ({
	ICON_TYPES: ['image/png'],
	resizeIcon: vi.fn(async () => 'data:image/png;base64,AAAA'),
}));

const INDEX = [
	{ Name: 'Grafana', Reference: 'grafana', PNG: 'Yes' },
	{ Name: 'Pi-hole', Reference: 'pi-hole', PNG: 'Yes' },
	{ Name: 'Kötü', Reference: '../evil', PNG: 'Yes' },
	{ Name: 'No PNG', Reference: 'no-png', PNG: 'No' },
];
const entries = parseIndex(INDEX);

const fetcher = vi.fn(async (url: string) =>
	url.endsWith('index.json')
		? Response.json(INDEX)
		: ({
				ok: true,
				blob: async () => new Blob(['x'], { type: 'image/png' }),
			} as Response),
);
let items: App[] = [];
let close: () => void = () => undefined;

beforeEach(() => {
	items = [];
	resetIndex();
	fetcher.mockClear();
	vi.stubGlobal('fetch', fetcher);
	FakeSocket.reset();
	vi.stubGlobal('WebSocket', FakeSocket);
	setLocale('en');
	setRemoteIcons(true);
	Object.assign(FakeSocket.replies, {
		'apps.list': () => ({ items, traefikConnected: false }),
		'apps.save': (payload: unknown) => payload,
		'resources.list': () => ({ items: [] }),
	});
});

afterEach(() => {
	cleanup();
	close();
	vi.unstubAllGlobals();
});

const open = async () => {
	const client = createSocketClient({
		url: 'ws://test',
		token: 't',
		onStatus: () => undefined,
	});
	close = client.close;
	await act(async () => FakeSocket.last.open());
	await act(async () => {
		render(
			<SocketContext value={{ client, status: 'open' }}>
				<Apps />
			</SocketContext>,
		);
	});
};

const click = (name: string) =>
	act(async () => {
		fireEvent.click(screen.getByRole('button', { name }));
	});

const submit = () =>
	act(async () => {
		fireEvent.click(
			within(screen.getByRole('dialog')).getByRole('button', {
				name: 'Add app',
			}),
		);
	});

const fill = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });

const create = async () => {
	await open();
	await click('Add app');
	fill('Name', 'Grafana');
	fill('Address (URL)', 'https://g.example.com');
};

const saved = () =>
	FakeSocket.last.sent
		.filter((message) => message.type === 'apps.save')
		.map((message) => message.payload as App);

const preview = () => screen.findByRole('button', { name: 'Remove icon' });

describe('selfh.st eşleştirme', () => {
	it('geçersiz slug ve PNG olmayanı atar, adresi yalnız izinli yere kurar', () => {
		expect(entries.map((entry) => entry.slug)).toEqual(['grafana', 'pi-hole']);
		expect(iconUrl('grafana')).toBe(`${ICON_BASE}png/grafana.png`);
		expect(() => iconUrl('../evil')).toThrow();
	});

	it('ad ya da alt alan adıyla eşleştirir', () => {
		expect(matchIcon(entries, 'Pi hole', '')).toBe('pi-hole');
		expect(matchIcon(entries, 'Panel', 'https://grafana.example.com')).toBe(
			'grafana',
		);
		expect(matchIcon(entries, 'Panel', 'https://grafana.com')).toBeNull();
		expect(searchIcons(entries, 'graf').map((e) => e.slug)).toEqual([
			'grafana',
		]);
	});
});

describe('ikon seçimi', () => {
	it('ada göre ikonu forma getirir ve kaydeder', async () => {
		await create();
		await preview();
		await submit();

		expect(saved()[0]?.icon).toBe('data:image/png;base64,AAAA');
	});

	it('kaldırılan ikon geri gelmez', async () => {
		await create();
		await preview();
		await click('Remove icon');
		await submit();

		expect(saved()[0]).not.toHaveProperty('icon');
	});

	it('kapalıyken hiç istek yapmaz', async () => {
		setRemoteIcons(false);
		items = [{ id: 'a', name: 'Grafana', url: 'https://a.test', position: 0 }];
		await create();
		await act(() => new Promise((resolve) => setTimeout(resolve, 500)));

		expect(fetcher).not.toHaveBeenCalled();
		expect(screen.queryByRole('button', { name: 'Find icons' })).toBeNull();
		expect(screen.queryByRole('button', { name: 'Search icons' })).toBeNull();
	});

	it('eşleşenleri gösterip onayla kaydeder, mevcut ikona dokunmaz', async () => {
		const own = 'data:image/png;base64,OWN';
		items = [
			{ id: 'a', name: 'Grafana', url: 'https://a.test', position: 0 },
			{
				id: 'b',
				name: 'Pi-hole',
				url: 'https://b.test',
				position: 1,
				icon: own,
			},
		];
		await open();
		await click('Find icons');
		const dialog = await screen.findByRole('dialog');
		expect(saved()).toHaveLength(0);
		await act(async () => {
			fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
		});

		expect(saved().map((app) => app.id)).toEqual(['a']);
	});
});
