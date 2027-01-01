const SIZE = 128;
export const ICON_MAX_LENGTH = 64 * 1024;
export const ICON_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

const ENCODINGS = [
	['image/png', 1],
	['image/webp', 0.85],
	['image/jpeg', 0.85],
	['image/jpeg', 0.6],
] as const;

/** Scales an image into 128x128 and returns it as a data URI of at most 64KB. */
export const resizeIcon = async (source: Blob): Promise<string> => {
	const image = await createImageBitmap(source);
	const canvas = document.createElement('canvas');
	canvas.width = SIZE;
	canvas.height = SIZE;
	const context = canvas.getContext('2d');
	if (!context) {
		throw new Error('no canvas');
	}
	const scale = SIZE / Math.max(image.width, image.height);
	const width = image.width * scale;
	const height = image.height * scale;
	context.imageSmoothingQuality = 'high';
	context.drawImage(
		image,
		(SIZE - width) / 2,
		(SIZE - height) / 2,
		width,
		height,
	);
	image.close();

	for (const [type, quality] of ENCODINGS) {
		if (type === 'image/jpeg') {
			// JPEG has no transparency, so the background is filled first.
			context.globalCompositeOperation = 'destination-over';
			context.fillStyle = '#fff';
			context.fillRect(0, 0, SIZE, SIZE);
		}
		const url = canvas.toDataURL(type, quality);
		// A browser without the encoder answers with PNG.
		if (url.startsWith(`data:${type}`) && url.length <= ICON_MAX_LENGTH) {
			return url;
		}
	}
	throw new Error('too large');
};
