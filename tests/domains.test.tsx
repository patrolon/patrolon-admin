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
import type { Domain } from '../src/types/protocol';
import { daysUntil } from '../src/utils/format';
import { createSocketClient } from '../src/utils/socketClient';
import Domains from '../src/views/Domains';
import { FakeSocket } from './fakeSocket';

const domain: Domain = {
	id: 'd1',
	name: 'example.com',
	status: 'degraded',
	registrar: 'Registrar Inc',
	expiresAt: '2099-03-01T00:00:00Z',
	expirySource: 'manual',
	problem: '<b>lookup failed</b>',
	a: ['192.0.2.1'],
};

let items: Domain[] = [];
let close: () => void = () => undefined;

beforeEach(() => {
	items = [domain];
	FakeSocket.reset();
	vi.stubGlobal('WebSocket', FakeSocket);
	setLocale('en');
	Object.assign(FakeSocket.replies, {
		'domains.list': () => ({ items }),
		'domains.save': (payload: unknown) => payload,
		'domains.remove': () => ({}),
		'domains.refresh': () => domain,
		'domains.history': () => ({
			items: [
				{
					at: '2030-01-01T00:00:00Z',
					field: 'ns',
					before: ['ns1.example.net'],
					after: ['ns2.example.net'],
				},
			],
		}),
		'domains.suggestions': () => ({
			items: [{ name: 'one.test' }, { name: 'two.test' }],
		}),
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
				<Domains />
				<ConfirmHost />
			</SocketContext>,
		);
	});
};

const click = (name: string) =>
	act(async () => {
		fireEvent.click(screen.getByRole('button', { name }));
	});

const confirmWith = (name: string) =>
	act(async () => {
		fireEvent.click(
			within(screen.getByRole('dialog')).getByRole('button', { name }),
		);
	});

const sent = (type: string) =>
	FakeSocket.last.sent
		.filter((message) => message.type === type)
		.map((message) => message.payload);

describe('daysUntil', () => {
	it('counts whole days and goes negative after the moment', () => {
		const now = Date.parse('2030-01-01T00:00:00Z');
		expect(daysUntil('2030-01-03T12:00:00Z', now)).toBe(2);
		expect(daysUntil('2029-12-31T12:00:00Z', now)).toBe(-1);
	});
});

describe('Domains', () => {
	it('lists domains with external text left as text', async () => {
		await open();
		expect(screen.getByText('<b>lookup failed</b>')).toBeTruthy();
		expect(screen.getByText(/entered by hand/)).toBeTruthy();
	});

	it('draws only an embedded favicon and falls back when it breaks', async () => {
		const icon = 'data:image/png;base64,AAAA';
		items = [
			{ ...domain, icon },
			{ ...domain, id: 'd2', name: 'other.test', icon: 'https://x.test/i.png' },
		];
		await open();
		const images = () => [...document.querySelectorAll('tbody img')];
		expect(images().map((image) => image.getAttribute('src'))).toEqual([icon]);
		await act(async () => {
			fireEvent.error(images()[0] as Element);
		});
		expect(images()).toEqual([]);
	});

	it('saves a new domain with a manual expiry date', async () => {
		await open();
		await click('Add domain');
		const dialog = within(screen.getByRole('dialog'));
		fireEvent.change(dialog.getByLabelText('Domain name'), {
			target: { value: ' new.test ' },
		});
		fireEvent.change(dialog.getByLabelText('Expiry date (optional)'), {
			target: { value: '2031-05-06' },
		});
		await confirmWith('Add domain');
		expect(sent('domains.save')).toEqual([
			{ name: 'new.test', expiresOn: '2031-05-06' },
		]);
	});

	it('keeps the manual date when editing', async () => {
		await open();
		await click('Edit "example.com"');
		await confirmWith('Save');
		expect(sent('domains.save')).toEqual([
			{ id: 'd1', name: 'example.com', expiresOn: '2099-03-01' },
		]);
	});

	it('refreshes, removes after confirmation and follows broadcasts', async () => {
		await open();
		await click('Refresh "example.com" now');
		expect(sent('domains.refresh')).toEqual([{ id: 'd1' }]);
		await click('Remove "example.com"');
		expect(sent('domains.remove')).toEqual([]);
		await confirmWith('Remove');
		expect(sent('domains.remove')).toEqual([{ id: 'd1' }]);
		items = [];
		await act(async () => FakeSocket.last.push({ type: 'domains.changed' }));
		expect(screen.getByText('No domains yet')).toBeTruthy();
	});

	it('shows records and history', async () => {
		await open();
		await click('Details of "example.com"');
		expect(screen.getByText('192.0.2.1')).toBeTruthy();
		expect(screen.getByText(/ns2\.example\.net/)).toBeTruthy();
		expect(sent('domains.history')).toEqual([{ id: 'd1' }]);
	});

	it('adds all suggestions after confirmation', async () => {
		await open();
		await click('Add all');
		await confirmWith('Add all');
		expect(sent('domains.save')).toEqual([
			{ name: 'one.test' },
			{ name: 'two.test' },
		]);
	});
});
