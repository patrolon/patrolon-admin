import type {
	AdminStatus,
	App,
	AppSuggestion,
	Domain,
	Info,
	TokenResponse,
} from './protocol';

export type RouteId =
	| 'pairing'
	| 'apps'
	| 'domains'
	| 'devices'
	| 'channels'
	| 'apikeys'
	| 'integrations'
	| 'settings';

export interface Route {
	id: RouteId;
	label: MessageKey;
}

export type CoreInfoState =
	| { status: 'loading' }
	| { status: 'ready'; info: Info }
	| { status: 'error'; message: string };

export type Locale = 'en' | 'tr';
export type MessageKey = keyof typeof import('../config/en').en;
export type Translate = (
	key: MessageKey,
	params?: Record<string, string | number>,
) => string;

export interface SessionState {
	session: AdminSession | null;
	expired: boolean;
}

export type SocketStatus = 'connecting' | 'open' | 'closed';

export interface SocketOptions {
	url: string;
	token: string;
	timeoutMs?: number;
	onStatus: (status: SocketStatus) => void;
	/** Called when the handshake keeps failing. */
	onHandshakeFailure?: (failures: number) => void;
}

export interface SocketClient {
	request: <T>(
		type: string,
		payload?: unknown,
		timeoutMs?: number,
	) => Promise<T>;
	subscribe: (listener: (type: string, payload: unknown) => void) => () => void;
	close: () => void;
}

export interface SocketContextValue {
	client: SocketClient;
	status: SocketStatus;
}

export interface PendingRequest {
	resolve: (payload: unknown) => void;
	reject: (error: Error) => void;
	timer: ReturnType<typeof setTimeout>;
}

export interface ListState<T> {
	items: T[] | null;
	error: string | null;
	reload: () => void;
}

export interface LoadState<T> {
	data: T | null;
	error: string | null;
	reload: () => Promise<void>;
}

/** Form content. A new key gives the form fresh state. */
export interface AppDraft {
	key: number;
	app: Partial<App>;
}

/** Form content: an empty object adds a new domain. */
export type DomainDraft = Partial<Domain>;

export interface DomainGroup {
	/** Registrable domain, or '' for addresses that have none. */
	domain: string;
	items: AppSuggestion[];
}

export interface ActionState {
	busy: boolean;
	error: string | null;
	run: (action: () => Promise<void>) => void;
}

export type ChannelType = 'ntfy' | 'webhook' | 'telegram' | 'native';

export interface ChannelField {
	key: string;
	label: MessageKey;
	secret?: boolean;
	/** An optional secret that can be deleted by sending "". */
	clearable?: boolean;
	required?: boolean;
	placeholder?: string;
}

export interface ChannelDefinition {
	type: ChannelType;
	title: string;
	fields: readonly ChannelField[];
}

export type ButtonVariant =
	| 'default'
	| 'outline'
	| 'ghost'
	| 'danger'
	| 'destructive';
export type ButtonSize = 'default' | 'sm' | 'md' | 'lg' | 'icon';
export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type ThemeChoice = 'system' | 'light' | 'dark';

export interface ConfirmOptions {
	title: string;
	description: string;
	confirmLabel: string;
}

export interface ConfirmRequest extends ConfirmOptions {
	resolve: (answer: boolean) => void;
}

export interface Toast {
	id: number;
	message: string;
}

export interface AdminSession extends TokenResponse {
	/** Signed in with the admin token rather than the password. */
	viaToken: boolean;
}

export type AdminStatusState =
	| { phase: 'loading' }
	| { phase: 'ready'; status: AdminStatus }
	| { phase: 'error'; message: string };
