import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSocketClient } from '../src/utils/socketClient';
import { FakeSocket } from './fakeSocket';

beforeEach(() => {
	vi.useFakeTimers();
	vi.stubGlobal('WebSocket', FakeSocket);
	FakeSocket.reset();
});

afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

const create = () => {
	const onStatus = vi.fn();
	const onHandshakeFailure = vi.fn();
	const client = createSocketClient({
		url: 'ws://core/api/v1/stream',
		token: 'abc',
		onStatus,
		onHandshakeFailure,
	});
	return { client, onStatus, onHandshakeFailure };
};

describe('createSocketClient', () => {
	it('token alt protokolde gider, yanıt id ile eşlenir', async () => {
		const { client } = create();
		FakeSocket.last.open();
		expect(FakeSocket.last.protocols).toEqual(['patrolon.v1', 'bearer.abc']);

		const reply = client.request('devices.list', {});
		const [sent] = FakeSocket.last.sent;
		FakeSocket.last.push({ ...sent, payload: { items: [] } });

		await expect(reply).resolves.toEqual({ items: [] });
		client.close();
	});

	it('hata kodu, zaman aşımı ve kapalı bağlantı reddedilir', async () => {
		const { client } = create();
		await expect(client.request('x')).rejects.toThrow('disconnected');
		FakeSocket.last.open();

		const failed = client.request('x');
		FakeSocket.last.push({
			...FakeSocket.last.sent[0],
			error: { code: 'not_found', message: 'yok' },
		});
		await expect(failed).rejects.toThrow('not_found: yok');

		const slow = expect(client.request('x')).rejects.toThrow('timeout');
		await vi.advanceTimersByTimeAsync(10_000);
		await slow;
		client.close();
	});

	it('kopunca yeniden bağlanır, close sonrası durur', async () => {
		const { client, onHandshakeFailure } = create();
		FakeSocket.last.close();
		expect(onHandshakeFailure).toHaveBeenCalledWith(1);
		await vi.advanceTimersByTimeAsync(1000);
		expect(FakeSocket.instances).toHaveLength(2);

		client.close();
		await vi.advanceTimersByTimeAsync(60_000);
		expect(FakeSocket.instances).toHaveLength(2);
	});

	it('seq boşluğunda resync.required yayar', () => {
		const { client } = create();
		FakeSocket.last.open();
		const events: string[] = [];
		client.subscribe((type) => events.push(type));
		FakeSocket.last.push({ type: 'presence.changed', id: 'a', seq: 1 });
		FakeSocket.last.push({ type: 'presence.changed', id: 'b', seq: 3 });

		expect(events).toEqual([
			'presence.changed',
			'resync.required',
			'presence.changed',
		]);
		client.close();
	});
});
