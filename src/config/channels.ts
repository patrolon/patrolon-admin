import type { ChannelDefinition } from '../types/app';

export const CHANNELS: readonly ChannelDefinition[] = [
	{
		type: 'ntfy',
		title: 'ntfy',
		fields: [
			{
				key: 'url',
				label: 'field.ntfyUrl',
				required: true,
				placeholder: 'https://ntfy.example.com',
			},
			{ key: 'topic', label: 'field.topic', required: true },
			{
				key: 'token',
				label: 'field.accessToken',
				secret: true,
				clearable: true,
			},
		],
	},
	{
		type: 'webhook',
		title: 'Webhook',
		fields: [
			{ key: 'url', label: 'field.webhookUrl', required: true },
			{
				key: 'secret',
				label: 'field.webhookSecret',
				secret: true,
				clearable: true,
			},
		],
	},
	{
		type: 'telegram',
		title: 'Telegram',
		fields: [
			{
				key: 'botToken',
				label: 'field.botToken',
				secret: true,
				required: true,
			},
			{ key: 'chatId', label: 'field.chatId', required: true },
		],
	},
	{
		type: 'native',
		title: 'Native Push',
		fields: [
			{ key: 'relayUrl', label: 'field.relayUrl', required: true },
			{ key: 'invite', label: 'field.invite', secret: true },
		],
	},
];
