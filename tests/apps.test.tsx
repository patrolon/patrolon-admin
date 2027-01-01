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
import type { App, AppSuggestion } from '../src/types/protocol';
import { isHttpUrl, isIcon, moveApp } from '../src/utils/apps';
import { groupByDomain, mainDomain } from '../src/utils/domains';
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

const suggestion = (
	name: string,
	url: string,
	status: AppSuggestion['status'] = 'healthy',
): AppSuggestion => ({ resourceId: name, name, url, status });

const suggest = (...list: AppSuggestion[]) => {
	FakeSocket.replies['apps.suggestions'] = () => ({ items: list });
};

const answer = (name: string) =>
	act(async () => {
		fireEvent.click(
			within(screen.getByRole('dialog')).getByRole('button', { name }),
		);
	});

describe('domain gruplama', () => {
	it('ana domaini host adından çıkarır', () => {
		expect(mainDomain('https://a.b.example.com:8443/x')).toBe('example.com');
		expect(mainDomain('http://example.com.')).toBe('example.com');
		expect(mainDomain('https://git.firma.com.tr')).toBe('firma.com.tr');
		expect(mainDomain('https://www.shop.co.uk')).toBe('shop.co.uk');
		for (const url of [
			'http://10.0.0.2:8080',
			'http://[2001:db8::1]/',
			'http://grafana:3000',
			'geçersiz',
		]) {
			expect(mainDomain(url)).toBe('');
		}
	});

	it('diğerlerini sona, sorunluları öne alır', () => {
		const groups = groupByDomain([
			suggestion('ip', 'http://10.0.0.2'),
			suggestion('b', 'https://b.z.io'),
			suggestion('a', 'https://a.z.io'),
			suggestion('c', 'https://c.z.io', 'down'),
			suggestion('d', 'https://d.a.io'),
		]);
		expect(
			groups.map((group) => [group.domain, group.items.map((i) => i.name)]),
		).toEqual([
			['a.io', ['d']],
			['z.io', ['c', 'a', 'b']],
			['', ['ip']],
		]);
	});
});

describe('Traefik önerileri', () => {
	const many = [
		suggestion('Grafana', 'https://grafana.example.com'),
		suggestion('Gitea', 'https://git.firma.com.tr'),
		suggestion('Vault', 'https://vault.example.com'),
		suggestion('Router', 'http://10.0.0.1'),
	];

	it('domaine göre filtreler ve arar', async () => {
		suggest(...many);
		await open();
		const headings = () =>
			screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);
		expect(headings()).toEqual(['example.com', 'firma.com.tr', 'Other']);
		expect(screen.getByRole('button', { name: 'All (4)' })).toBeDefined();

		await click('example.com (2)');
		expect(headings()).toEqual(['example.com']);

		await click('All (4)');
		fill('Search by name or address', 'git.firma');
		expect(headings()).toEqual(['firma.com.tr']);
		fill('Search by name or address', 'yok');
		expect(screen.getByText('No suggestion matches.')).toBeDefined();
	});

	it('onaydan sonra gruptakileri sırayla ekler', async () => {
		suggest(...many);
		await open();
		await click('Add all from example.com');
		await answer('Cancel');
		expect(sent('apps.save')).toHaveLength(0);

		await click('Add all from example.com');
		await answer('Add all');
		expect(sent('apps.save').map((m) => m.payload)).toEqual([
			{
				resourceId: 'Grafana',
				name: 'Grafana',
				url: 'https://grafana.example.com',
				position: 2,
			},
			{
				resourceId: 'Vault',
				name: 'Vault',
				url: 'https://vault.example.com',
				position: 3,
			},
		]);
	});

	it('hata olursa durur ve kaçının eklendiğini gösterir', async () => {
		suggest(...many);
		let calls = 0;
		FakeSocket.replies['apps.save'] = () => {
			calls += 1;
			return {};
		};
		await open();
		const socket = FakeSocket.last;
		const send = socket.send.bind(socket);
		socket.send = (data: string) => {
			const message = JSON.parse(data);
			if (message.type === 'apps.save' && calls === 1) {
				socket.sent.push(message);
				queueMicrotask(() =>
					socket.push({
						...message,
						error: { code: 'internal', message: 'boom' },
					}),
				);
				return;
			}
			send(data);
		};
		await click('Add all from example.com');
		await answer('Add all');

		expect(screen.getByText(/1 of 2 apps were added. .*boom/)).toBeDefined();
	});

	it('200 sınırını aşmaz', async () => {
		items = Array.from({ length: 199 }, (_, i) => app(`x${i}`, i));
		suggest(...many);
		await open();
		await click('Add all from example.com');
		expect(screen.getByText(/Only 1 of 2 will be added/)).toBeDefined();
		await answer('Add all');
		expect(sent('apps.save')).toHaveLength(1);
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

	it('özel sağlık adresi yalnız switch açıkken istenir ve gönderilir', async () => {
		await open();
		await click('Add app');
		fill('Name', 'Yeni');
		fill('Address (URL)', 'https://yeni.example.com');
		expect(screen.queryByLabelText('Health address (URL)')).toBeNull();
		const toggle = screen.getByRole('switch', {
			name: 'Custom health address',
		});

		fireEvent.click(toggle);
		const field = screen.getByLabelText('Health address (URL)');
		expect((field as HTMLInputElement).required).toBe(true);
		fill('Health address (URL)', 'ftp://yeni.example.com/health');
		await submit();
		expect(sent('apps.save')).toHaveLength(0);

		fill('Health address (URL)', ' https://yeni.example.com/health ');
		await submit();
		expect(sent('apps.save')[0]?.payload).toMatchObject({
			healthUrl: 'https://yeni.example.com/health',
		});
	});

	it('kayıtlı sağlık adresiyle açılır, kapatılınca göndermez', async () => {
		items = [{ ...app('a', 0), healthUrl: 'https://a.example.com/health' }];
		await open();
		await click('Edit');
		const toggle = screen.getByRole('switch', {
			name: 'Custom health address',
		}) as HTMLInputElement;
		expect(toggle.checked).toBe(true);
		expect(
			(screen.getByLabelText('Health address (URL)') as HTMLInputElement).value,
		).toBe('https://a.example.com/health');

		fireEvent.click(toggle);
		await click('Save');
		expect(sent('apps.save')[0]?.payload).not.toHaveProperty('healthUrl');
	});

	it('sıralarken sağlık adresini korur', async () => {
		items = [
			app('a', 0),
			{ ...app('b', 1), healthUrl: 'https://b.example.com/health' },
		];
		await open();
		await keyboardMove('App b');
		expect(sent('apps.save')[0]?.payload).toMatchObject({
			healthUrl: 'https://b.example.com/health',
		});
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
