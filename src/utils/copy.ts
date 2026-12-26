/** The Clipboard API is missing over plain HTTP, so fall back to a selection. */
export const copyText = async (text: string): Promise<void> => {
	if (window.isSecureContext && navigator.clipboard) {
		await navigator.clipboard.writeText(text);
		return;
	}
	const area = document.createElement('textarea');
	area.value = text;
	area.readOnly = true;
	area.className = 'sr-only';
	document.body.append(area);
	area.select();
	const copied = document.execCommand('copy');
	area.remove();
	if (!copied) {
		throw new Error('copy failed');
	}
};
