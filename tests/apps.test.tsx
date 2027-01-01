import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConfirmHost from '../src/components/ConfirmHost';
import { SocketContext } from '../src/hooks/useSocket';
import { setLocale } from '../src/stores/locale';
import type { App } from '../src/types/protocol';
import { isHttpUrl, isIcon, moveApp } from '../src/utils/apps';
import { createSocketClient } from '../src/utils/socketClient';
import Apps from '../src/views/Apps';
import { FakeSocket } from './fakeSocket';

const app = (id: string, position: number): App => ({
	id,
	name: `App ${id}`,
	url: `https://${id}.example.com`,
	position,
	status: 'healthy',
	uptimePercent: 99.5,
});

let traefikConnected = true;
let items: App[] = [];
let close: () => void = () => undefined;

beforeEach(() => {
	traefikConnected = true;
	items = [app('a', 0), app('b', 1)];
	FakeSocket.reset();
	vi.stubGlobal('WebSocket', FakeSocket);
	// No test reaches the network; the icon tests are in selfhst.test.tsx.
	localStorage.setItem('patrolon.remoteIcons', 'off');
	setLocale('en');
	Object.assign(FakeSocket.replies, {
		'apps.list': () => ({ items, traefikConnected }),
		'apps.save': (payload: unknown) => payload,
		'apps.remove': () => ({}),
		'apps.suggestions': () => ({
			items: [
				{
					resourceId: 'r1',
					name: 'Grafana',
					url: 'https://grafana.example.com',
					status: 'healthy',
				},
			],
		}),
		'resources.list': () => ({ items: [] }),
	});
});

afterEach(() => {
	cleanup();
	close();
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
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
				<ConfirmHost />
			</SocketContext>,
		);
	});
};

const click = (name: string) =>
	act(async () => {
		fireEvent.click(screen.getByRole('button', { name }));
	});

const sent = (type: string) =>
	FakeSocket.last.sent.filter((message) => message.type === type);

const submit = () =>
	act(async () => {
		fireEvent.click(
			within(screen.getByRole('dialog')).getByRole('button', {
				name: 'Add app',
			}),
		);
	});

const names = () =>
	screen.getAllByRole('listitem').flatMap((item) => {
		const title = item.querySelector('p[title]');
		return title ? [title.getAttribute('title')] : [];
	});

// jsdom has no layout: every list item gets a row of its own.
const layout = () =>
	vi
		.spyOn(Element.prototype, 'getBoundingClientRect')
		.mockImplementation(function rect(this: Element) {
			const item = this.closest('li');
			const row = item
				? Array.from(item.parentElement?.children ?? []).indexOf(item)
				: 0;
			return new DOMRect(0, row * 100, 100, 100);
		});

const press = (target: Element | Document, code: string) =>
	act(async () => {
		fireEvent.keyDown(target, { code, key: code });
		await new Promise((resolve) => setTimeout(resolve, 20));
	});

const keyboardMove = async (name: string) => {
	layout();
	const handle = screen.getByRole('button', {
		name: `Drag "${name}" to reorder`,
	});
	handle.focus();
	await press(handle, 'Space');
	await press(document, 'ArrowUp');
	await press(document, 'Space');
};

const positions = () =>
	sent('apps.save').map((message) => {
		const { id, position } = message.payload as App;
		return [id, position];
	});

const fill = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe('uygulama yardımcıları', () => {
	it('yalnız http ve https adresini kabul eder', () => {
		expect(isHttpUrl('https://a.example.com')).toBe(true);
		expect(isHttpUrl('javascript:alert(1)')).toBe(false);
		expect(isHttpUrl('ftp://a')).toBe(false);
	});

	it('yalnız gömülü raster ikonu kabul eder', () => {
		expect(isIcon('data:image/png;base64,AA')).toBe(true);
		expect(isIcon('data:image/svg+xml;base64,AA')).toBe(false);
		expect(isIcon('https://example.com/a.png')).toBe(false);
	});

	it('eşit pozisyonları da düzelterek sıralar', () => {
		const moved = moveApp([app('a', 0), app('b', 0)], 1, 0);
		expect(moved.map((item) => [item.id, item.position])).toEqual([['a', 1]]);
		expect(moved[0]).not.toHaveProperty('status');
		expect(moveApp([app('a', 0)], 0, 1)).toEqual([]);
	});
});

describe('uygulamalar sayfası', () => {
	it('Traefik önerisini forma aktarıp kaydeder', async () => {
		await open();
		await click('Add "Grafana"');
		await submit();

		expect(sent('apps.save')[0]?.payload).toEqual({
			name: 'Grafana',
			url: 'https://grafana.example.com',
			resourceId: 'r1',
			position: 2,
		});
	});

	it('http olmayan adresi göndermez', async () => {
		await open();
		await click('Add app');
		fill('Name', 'Kötü');
		fill('Address (URL)', 'javascript:alert(1)');
		await submit();

		expect(screen.getByText(/starts with http/)).toBeDefined();
		expect(sent('apps.save')).toHaveLength(0);
	});

	it('modal yalnız istenince açılır ve kaydedince kapanır', async () => {
		await open();
		expect(screen.queryByRole('dialog')).toBeNull();

		await click('Add app');
		fill('Name', 'Yeni');
		fill('Address (URL)', 'https://yeni.example.com');
		await submit();

		expect(screen.queryByRole('dialog')).toBeNull();
		expect(sent('apps.save')).toHaveLength(1);
	});

	it('düzenleme aynı modalı dolu açar', async () => {
		await open();
		await act(async () => {
			fireEvent.click(
				screen.getAllByRole('button', { name: 'Edit' })[0] as HTMLElement,
			);
		});

		expect(screen.getByRole('dialog', { name: 'Edit "App a"' })).toBeDefined();
		await click('Cancel');
		expect(screen.queryByRole('dialog')).toBeNull();
	});

	it('klavyeyle sıralar ve yalnız değişenleri kaydeder', async () => {
		items = [app('a', 0), app('b', 1), app('c', 2)];
		await open();
		await keyboardMove('App b');

		expect(positions()).toEqual([
			['b', 0],
			['a', 1],
		]);
	});

	it('kayıt başarısızsa eski sırayı geri getirir', async () => {
		await open();
		delete FakeSocket.replies['apps.save'];
		await keyboardMove('App b');
		expect(names()).toEqual(['App b', 'App a']);

		await act(async () => {
			const request = sent('apps.save')[0];
			FakeSocket.last.push({
				...request,
				error: { code: 'internal', message: 'boom' },
			});
		});

		expect(names()).toEqual(['App a', 'App b']);
		expect(screen.getByText(/boom/)).toBeDefined();
	});

	it('silmeden önce onay ister', async () => {
		await open();
		const remove = () =>
			act(async () => {
				fireEvent.click(
					screen.getAllByRole('button', { name: 'Remove' })[0] as HTMLElement,
				);
			});
		const answer = (name: string) =>
			act(async () => {
				fireEvent.click(
					within(screen.getByRole('dialog')).getByRole('button', { name }),
				);
			});

		await remove();
		await answer('Cancel');
		expect(sent('apps.remove')).toHaveLength(0);

		await remove();
		await answer('Remove');
		expect(sent('apps.remove')[0]?.payload).toEqual({ id: 'a' });
	});

	it('Traefik bağlı değilken bağlantıyı anlatır, elle ekleme açıktır', async () => {
		traefikConnected = false;
		await open();

		expect(screen.getByText(/Traefik is not connected/)).toBeDefined();
		expect(screen.getByRole('button', { name: 'Add app' })).toBeDefined();
		expect(sent('apps.suggestions')).toHaveLength(0);
	});
});
