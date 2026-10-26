import type { Url } from '../lib/types';

import { logDebug } from '../lib/logger';

// TikTok's CDN only serves videos with the tiktok.com cookies, so the content
// script fetches the file itself and saves it from a blob URL.
export async function downloadFile(url: Url, username: string, datetime: string) {
	const filename = makeFilename(username, datetime);

	logDebug(filename);

	const response = await fetch(url, { credentials: 'include' });
	if (!response.ok) {
		throw new Error(`Video fetch for ${filename} failed: ${response.status}`);
	}

	const objectUrl = URL.createObjectURL(await response.blob());
	const anchor = document.createElement('a');
	anchor.href = objectUrl;
	anchor.download = filename;
	anchor.click();

	setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

function makeFilename(username: string, datetime: string) {
	return `${[ 'tiktok', username, formatDatetimeToBasenamePart(datetime) ].join('__')}.mp4`;
}

function formatDatetimeToBasenamePart(datetime: string): string {
	return datetime
		.replace('T', '_')
		.replace(/([:-])/g, '')
		.replace(/\.\d+Z?$/, '');
}
