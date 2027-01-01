import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/components/App';
import InsecureWarning from '../src/components/InsecureWarning';
import { setLocale } from '../src/stores/locale';
import { endSession } from '../src/stores/session';
import { FakeSocket } from './fakeSocket';

const INFO = { version: '1.2.3', apiVersion: 1 };
let loginStatus = 200;
let admin = { passwordSet: true, recovery: false };
let passwordStatus = 204;

beforeEach(() => {
	loginStatus = 200;
	passwordStatus = 204;
	admin = { passwordSet: true, recovery: false };
	FakeSocket.reset();
	vi.stubGlobal('WebSocket', FakeSocket);
	vi.stubGlobal(
		'fetch',
		vi.fn(async (url: string) => {
			if (url === '/api/v1/info') {
				return Response.json(INFO);
			}
			if (url === '/api/v1/auth/admin/status') {
				return Response.json(admin);
			}
			if (url === '/api/v1/auth/admin/password') {
				return new Response(null, { status: passwordStatus });
			}
			return Response.json(
				{
					accessToken: 'access',
					expiresAt: new Date(Date.now() + 600_000).toISOString(),
				},
				{ status: loginStatus },
			);
		}),
	);
	setLocale('en');
});

afterEach(() => {
	cleanup();
	endSession();
	window.location.hash = '';
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

const signIn = async (label = 'Password', secret = 'secret-password') => {
	fireEvent.change(await screen.findByLabelText(label), {
		target: { value: secret },
	});
	await act(async () => {
		fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
	});
};

const open = async (hash: string) => {
	window.location.hash = hash;
	render(<App />);
	await signIn();
	await vi.waitFor(() => FakeSocket.last);
	await act(async () => FakeSocket.last.open());
};

const click = (name: string) =>
	act(async () => {
		fireEvent.click(screen.getByRole('button', { name }));
	});

const answer = (name: string) =>
	act(async () => {
		const dialog = screen.getByRole('dialog');
		fireEvent.click(within(dialog).getByRole('button', { name }));
	});

const sentTypes = () => FakeSocket.last.sent.map((message) => message.type);

describe('giriş', () => {
	it("yalnız erişim token'ını saklar, parolayı saklamaz", async () => {
		await open('');

		expect(sessionStorage.getItem('patrolon.session')).toContain('access');
		expect(
			JSON.stringify({ ...sessionStorage, ...localStorage }),
		).not.toContain('secret-password');
	});

	it('yanlış parolayı ve sınırı bildirir', async () => {
		loginStatus = 401;
		render(<App />);
		await signIn();
		expect(screen.getByText('Wrong password.')).toBeDefined();

		loginStatus = 429;
		await signIn();
		expect(screen.getByText(/Too many attempts/)).toBeDefined();
	});

	it('Core sürümünü gösterir ve dil değişir', async () => {
		render(<App />);
		expect(await screen.findByText(/version 1\.2\.3/)).toBeDefined();

		act(() => setLocale('tr'));
		expect(screen.getByText('Yönetici girişi')).toBeDefined();
	});
});

const fill = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } });

const passwordBody = () => {
	const call = vi
		.mocked(fetch)
		.mock.calls.find(([url]) => url === '/api/v1/auth/admin/password');
	return call ? JSON.parse(String((call[1] as RequestInit).body)) : null;
};

const save = (name: string) =>
	act(async () => {
		fireEvent.submit(screen.getByRole('form', { name }));
	});

describe('parola', () => {
	it('parola yokken token ile girilir ve belirleme ekranı atlanamaz', async () => {
		admin = { passwordSet: false, recovery: false };
		window.location.hash = 'devices';
		render(<App />);
		await signIn('Admin token', 'the-admin-token');
		await screen.findByText('Set a password');
		expect(screen.queryByRole('navigation')).toBeNull();
		expect(FakeSocket.instances).toHaveLength(0);
		expect(screen.queryByLabelText('Current password')).toBeNull();

		fill('New password', 'a-long-password');
		fill('Repeat new password', 'a-long-passwore');
		await save('Set password');
		expect(screen.getByText('The two passwords do not match.')).toBeDefined();
		expect(passwordBody()).toBeNull();

		fill('Repeat new password', 'a-long-password');
		await save('Set password');
		expect(passwordBody()).toEqual({ password: 'a-long-password' });
		await vi.waitFor(() => FakeSocket.last);
		expect(screen.getByRole('navigation')).toBeDefined();
	});

	it('kurtarma modunda token ile girince mevcut parola istenmez', async () => {
		admin = { passwordSet: true, recovery: true };
		window.location.hash = 'settings';
		render(<App />);
		expect(await screen.findByText(/Recovery mode is on/)).toBeDefined();
		await click('Use the admin token instead');
		await signIn('Admin token', 'the-admin-token');

		await screen.findByRole('form', { name: 'Change password' });
		expect(screen.queryByLabelText('Current password')).toBeNull();
		expect(screen.getByText(/Recovery mode is on/)).toBeDefined();
	});

	it('yanlış mevcut parola çıkış yaptırmaz', async () => {
		passwordStatus = 403;
		await open('settings');
		fill('Current password', 'wrong-password');
		fill('New password', 'a-long-password');
		fill('Repeat new password', 'a-long-password');
		await save('Change password');

		expect(screen.getByText('The current password is wrong.')).toBeDefined();
		expect(passwordBody()).toEqual({
			password: 'a-long-password',
			currentPassword: 'wrong-password',
		});
		expect(sessionStorage.getItem('patrolon.session')).not.toBeNull();
	});

	it('1008 ile kapanan bağlantıyı aynı token ile yeniden açar', async () => {
		await open('settings');
		const first = FakeSocket.last;
		await act(async () => first.close());

		await vi.waitFor(() => expect(FakeSocket.last).not.toBe(first), {
			timeout: 3000,
		});
		expect(FakeSocket.last.protocols).toEqual(first.protocols);
		expect(sessionStorage.getItem('patrolon.session')).not.toBeNull();
	});
});

describe('çıkış', () => {
	it.each([
		'başarılı',
		'başarısız',
	])('sunucu çağrısı %s olsa da oturumu siler', async (result) => {
		await open('');
		const fetchMock = vi.mocked(fetch);
		if (result === 'başarısız') {
			fetchMock.mockRejectedValueOnce(new TypeError('offline'));
		}

		await click('Sign out');

		expect(fetchMock).toHaveBeenCalledWith(
			'/api/v1/auth/logout',
			expect.objectContaining({
				method: 'POST',
				headers: { Authorization: 'Bearer access' },
			}),
		);
		expect(sessionStorage.getItem('patrolon.session')).toBeNull();
		expect(await screen.findByLabelText('Password')).toBeDefined();
	});
});

describe('eşleştirme', () => {
	it('QR, kod ve sayacı gösterir; iptal eder', async () => {
		FakeSocket.replies['pairing.create'] = () => ({
			id: 'p1',
			code: 'ABCD1234',
			expiresAt: new Date(Date.now() + 300_000).toISOString(),
			qr: JSON.stringify({ addresses: ['http://10.0.0.2:8080'] }),
		});
		FakeSocket.replies['pairing.cancel'] = () => ({});
		await open('pairing');
		await click('Pair a phone');

		expect(screen.getByTitle('Pairing QR code')).toBeDefined();
		expect(screen.getByText('ABCD1234')).toBeDefined();
		expect(screen.getByText('http://10.0.0.2:8080')).toBeDefined();
		expect(screen.getByText(/Expires in (5:00|4:59)/)).toBeDefined();

		await click('Cancel code');
		expect(sentTypes()).toContain('pairing.cancel');
		expect(screen.queryByText('ABCD1234')).toBeNull();
	});
});

describe('cihazlar', () => {
	it('onay olmadan iptal etmez', async () => {
		const item = { id: 'd1', name: 'Phone', platform: 'ios', online: true };
		FakeSocket.replies['devices.list'] = () => ({ items: [item] });
		FakeSocket.replies['devices.revoke'] = () => ({});
		await open('devices');

		await click('Revoke');
		await answer('Cancel');
		expect(sentTypes()).not.toContain('devices.revoke');
		expect(screen.queryByRole('dialog')).toBeNull();

		await click('Revoke');
		await answer('Revoke');
		expect(sentTypes()).toContain('devices.revoke');
	});

	it('presence.changed gelince bağlantıları yeniler', async () => {
		FakeSocket.replies['presence.list'] = () => ({ items: [] });
		await open('devices');
		const count = () =>
			sentTypes().filter((type) => type === 'presence.list').length;
		const before = count();

		await act(async () =>
			FakeSocket.last.push({ type: 'presence.changed', id: 'b1' }),
		);

		expect(count()).toBe(before + 1);
	});
});

describe('kanallar', () => {
	it('boş sırrı göndermez ve ntfy.sh için uyarır', async () => {
		FakeSocket.replies['channels.list'] = () => ({
			items: [
				{
					type: 'ntfy',
					enabled: true,
					settings: { url: 'https://ntfy.sh', topic: 't', token: 'set' },
				},
			],
		});
		FakeSocket.replies['channels.set'] = () => ({});
		await open('channels');

		expect(screen.getByText(/content is sent there unencrypted/)).toBeDefined();
		const form = screen.getByRole('form', { name: 'ntfy' });
		await act(async () => {
			fireEvent.submit(form);
		});

		const saved = FakeSocket.last.sent.find(
			(message) => message.type === 'channels.set',
		);
		expect(saved?.payload).toEqual({
			type: 'ntfy',
			enabled: true,
			settings: { url: 'https://ntfy.sh', topic: 't' },
		});
	});
});

describe('sır temizleme', () => {
	it('Clear boş string gönderir, Undo vazgeçer', async () => {
		FakeSocket.replies['channels.list'] = () => ({
			items: [
				{
					type: 'webhook',
					enabled: true,
					settings: { url: 'https://hook.test', secret: 'set' },
				},
			],
		});
		FakeSocket.replies['channels.set'] = () => ({});
		await open('channels');

		await click('Clear');
		await click('Undo');
		await click('Clear');
		await act(async () => {
			fireEvent.submit(screen.getByRole('form', { name: 'Webhook' }));
		});

		const saved = FakeSocket.last.sent.find(
			(message) => message.type === 'channels.set',
		);
		expect(saved?.payload).toMatchObject({
			settings: { url: 'https://hook.test', secret: '' },
		});
	});
});

describe('API anahtarları', () => {
	it('anahtarı bir kez gösterir', async () => {
		FakeSocket.replies['apikeys.list'] = () => ({ items: [] });
		FakeSocket.replies['apikeys.create'] = () => ({
			id: 'k1',
			name: 'script',
			key: 'plain-key',
			createdAt: new Date().toISOString(),
		});
		await open('apikeys');
		fireEvent.change(screen.getByLabelText('Name'), {
			target: { value: 'script' },
		});
		await click('Create key');
		expect(screen.getByText('plain-key')).toBeDefined();

		await click('I have copied it');
		expect(screen.queryByText('plain-key')).toBeNull();
	});
});

describe('NUT sunucuları', () => {
	it('varsayılan portla ekler ve durumu gösterir', async () => {
		FakeSocket.replies['integrations.list'] = () => ({
			items: [
				{
					id: 'n1',
					type: 'nut',
					name: 'Rack',
					host: '10.0.0.3',
					port: 3493,
					status: 'error',
					error: 'connection refused',
					devices: ['ups1', 'ups2'],
				},
			],
		});
		FakeSocket.replies['integrations.create'] = () => ({});
		await open('integrations');

		expect(screen.getByText('connection refused')).toBeDefined();
		expect(screen.getByText('ups2')).toBeDefined();
		await click('Add server');
		fireEvent.change(screen.getByLabelText('Name'), {
			target: { value: 'Home' },
		});
		fireEvent.change(screen.getByLabelText('Address'), {
			target: { value: 'nut.local' },
		});
		await click('Add');

		const sent = FakeSocket.last.sent.find(
			(message) => message.type === 'integrations.create',
		);
		expect(sent?.payload).toEqual({
			type: 'nut',
			name: 'Home',
			host: 'nut.local',
			port: 3493,
		});
	});

	it('onay olmadan silmez', async () => {
		FakeSocket.replies['integrations.list'] = () => ({
			items: [{ id: 'n1', type: 'nut', name: 'Rack', host: 'h', port: 3493 }],
		});
		FakeSocket.replies['integrations.remove'] = () => ({});
		await open('integrations');

		await click('Remove');
		await answer('Cancel');
		expect(sentTypes()).not.toContain('integrations.remove');
		expect(screen.queryByRole('dialog')).toBeNull();

		await click('Remove');
		await answer('Remove');
		expect(sentTypes()).toContain('integrations.remove');
	});
});

describe("agent'lar", () => {
	it("Entegrasyonlar'da türüyle listeler, onayla siler", async () => {
		const agent = (id: string, os?: string) => ({
			id,
			name: `agent-${id}`,
			version: '0.1.0',
			online: true,
			os,
		});
		FakeSocket.replies['agents.list'] = () => ({
			items: [
				agent('a', 'traefik'),
				agent('b', 'speedtest'),
				agent('c', 'truenas'),
				agent('d', 'debian'),
				agent('e'),
			],
		});
		FakeSocket.replies['agents.remove'] = () => ({});
		await open('integrations');

		for (const type of [
			'Traefik',
			'Speedtest Tracker',
			'TrueNAS',
			'Linux',
			'unknown',
		]) {
			expect(screen.getByRole('cell', { name: type })).toBeDefined();
		}
		const [first] = screen.getAllByRole('button', { name: 'Remove' });
		await act(async () => {
			fireEvent.click(first as HTMLElement);
		});
		expect(sentTypes()).not.toContain('agents.remove');
		await answer('Remove');
		expect(sentTypes()).toContain('agents.remove');
	});

	it('Add agent eşleştirmeyi agent koduyla açar', async () => {
		FakeSocket.replies['agents.list'] = () => ({ items: [] });
		FakeSocket.replies['pairing.create'] = () => ({
			id: 'p1',
			code: 'AGENT123',
			expiresAt: new Date(Date.now() + 300_000).toISOString(),
		});
		await open('integrations');

		await click('Add agent');

		expect(await screen.findByText('AGENT123')).toBeDefined();
		const created = FakeSocket.last.sent.filter(
			(message) => message.type === 'pairing.create',
		);
		expect(created.map((message) => message.payload)).toEqual([
			{ kind: 'agent' },
		]);
		expect(window.location.hash).toBe('#pairing');
	});
});

describe('görünüm', () => {
	it('tema seçimini uygular ve saklar', () => {
		render(<App />);
		fireEvent.click(screen.getByRole('button', { name: 'Dark theme' }));
		expect(document.documentElement.dataset.theme).toBe('dark');
		expect(localStorage.getItem('patrolon.theme')).toBe('dark');

		fireEvent.click(screen.getByRole('button', { name: 'System theme' }));
		expect(document.documentElement.dataset.theme).toBeUndefined();
	});

	it('menü çekmecesini açar ve gezinince kapatır', async () => {
		await open('');
		await click('Open menu');
		const drawer = screen.getByRole('dialog', { name: 'Menu' });

		await act(async () => {
			fireEvent.click(within(drawer).getByRole('link', { name: 'Devices' }));
		});

		expect(screen.queryByRole('dialog')).toBeNull();
	});
});

describe('InsecureWarning', () => {
	it('yalnız düz HTTP üzerinde uyarır', () => {
		const { rerender } = render(<InsecureWarning protocol="http:" />);
		expect(screen.getByRole('alert')).toBeDefined();

		rerender(<InsecureWarning protocol="https:" />);
		expect(screen.queryByRole('alert')).toBeNull();
	});
});
