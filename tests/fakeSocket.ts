export class FakeSocket {
	static readonly OPEN = 1;
	static instances: FakeSocket[] = [];
	static replies: Record<string, (payload: unknown) => unknown> = {};
	readyState = 0;
	sent: { id: string; type: string; payload?: unknown }[] = [];
	onopen: (() => void) | null = null;
	onclose: (() => void) | null = null;
	onmessage: ((event: { data: string }) => void) | null = null;

	constructor(
		readonly url: string,
		readonly protocols: string[],
	) {
		FakeSocket.instances.push(this);
	}

	static get last(): FakeSocket {
		const socket = FakeSocket.instances.at(-1);
		if (!socket) {
			throw new Error('no socket');
		}
		return socket;
	}

	static reset() {
		FakeSocket.instances = [];
		FakeSocket.replies = {};
	}

	open() {
		this.readyState = 1;
		this.onopen?.();
	}

	push(message: object) {
		this.onmessage?.({ data: JSON.stringify(message) });
	}

	send(data: string) {
		const message = JSON.parse(data);
		this.sent.push(message);
		const reply = FakeSocket.replies[message.type];
		if (reply) {
			queueMicrotask(() =>
				this.push({ ...message, payload: reply(message.payload) }),
			);
		}
	}

	close() {
		this.readyState = 3;
		this.onclose?.();
	}
}
