import type { PendingRequest, SocketClient, SocketOptions } from '../types/app';
import type { Envelope } from '../types/protocol';

const MAX_DELAY_MS = 30_000;

export const createSocketClient = ({
	url,
	token,
	timeoutMs = 10_000,
	onStatus,
	onHandshakeFailure,
}: SocketOptions): SocketClient => {
	const pending = new Map<string, PendingRequest>();
	const listeners = new Set<(type: string, payload: unknown) => void>();
	let socket: WebSocket;
	let retry: ReturnType<typeof setTimeout> | undefined;
	let attempt = 0;
	let lastSeq: number | undefined;
	let nextId = 0;
	let stopped = false;

	const emit = (type: string, payload?: unknown) => {
		for (const listener of listeners) {
			listener(type, payload);
		}
	};

	const failPending = (code: string) => {
		for (const { reject, timer } of pending.values()) {
			clearTimeout(timer);
			reject(new Error(code));
		}
		pending.clear();
	};

	const receive = (data: unknown) => {
		let envelope: Envelope;
		try {
			envelope = JSON.parse(String(data)) as Envelope;
		} catch {
			return;
		}
		const request = pending.get(envelope.id);
		if (request) {
			pending.delete(envelope.id);
			clearTimeout(request.timer);
			if (envelope.error) {
				const { code, message } = envelope.error;
				request.reject(new Error(`${code}: ${message}`));
			} else {
				request.resolve(envelope.payload);
			}
			return;
		}
		if (envelope.seq !== undefined) {
			const gap = lastSeq !== undefined && envelope.seq !== lastSeq + 1;
			lastSeq = envelope.seq;
			if (gap) {
				emit('resync.required');
			}
		}
		emit(envelope.type, envelope.payload);
	};

	const connect = () => {
		let opened = false;
		onStatus('connecting');
		socket = new WebSocket(url, ['patrolon.v1', `bearer.${token}`]);
		socket.onopen = () => {
			opened = true;
			attempt = 0;
			lastSeq = undefined;
			onStatus('open');
		};
		socket.onmessage = (event) => receive(event.data);
		socket.onclose = () => {
			failPending('disconnected');
			if (stopped) {
				return;
			}
			onStatus('closed');
			attempt += 1;
			if (!opened) {
				onHandshakeFailure?.(attempt);
			}
			const delay = Math.min(1000 * 2 ** (attempt - 1), MAX_DELAY_MS);
			retry = setTimeout(connect, delay * (0.5 + Math.random() / 2));
		};
	};

	connect();

	return {
		request: <T>(type: string, payload?: unknown, waitMs = timeoutMs) =>
			new Promise<T>((resolve, reject) => {
				if (socket.readyState !== WebSocket.OPEN) {
					reject(new Error('disconnected'));
					return;
				}
				nextId += 1;
				const id = String(nextId);
				const timer = setTimeout(() => {
					pending.delete(id);
					reject(new Error('timeout'));
				}, waitMs);
				pending.set(id, {
					resolve: resolve as (value: unknown) => void,
					reject,
					timer,
				});
				const envelope: Envelope = {
					v: 1,
					type,
					id,
					sentAt: new Date().toISOString(),
					payload,
				};
				socket.send(JSON.stringify(envelope));
			}),
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		close: () => {
			stopped = true;
			clearTimeout(retry);
			failPending('disconnected');
			socket.close();
		},
	};
};
