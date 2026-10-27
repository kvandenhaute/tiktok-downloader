import type { Url } from '../lib/types';

import { logDebug } from '../lib/logger';

export type FilenameOptions = {
	index?: number
	isPoster?: boolean
};

// TikTok's video CDN only serves files with the tiktok.com cookies, while its image
// CDN rejects credentialed requests (CORS), so videos pass `include`. The content
// script fetches the file itself and saves it from a blob URL.
export async function downloadFile(url: Url, username: string, datetime: string, filenameOptions: FilenameOptions = {}, credentials: RequestCredentials = 'omit') {
	const response = await fetch(url, { credentials });
	if (!response.ok) {
		throw new Error(`Fetch for ${url} failed: ${response.status}`);
	}

	const blob = await response.blob();
	const filename = makeFilename(blob, username, datetime, filenameOptions);

	logDebug(filename);

	const objectUrl = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = objectUrl;
	anchor.download = filename;
	anchor.click();

	setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

function makeFilename(blob: Blob, username: string, datetime: string, options: FilenameOptions = {}) {
	const basenameParts: Array<string> = [ 'tiktok', username, formatDatetimeToBasenamePart(datetime) ];

	if (typeof options.index === 'number') {
		basenameParts.push((options.index + 1).toString().padStart(3, '0'));
	}

	options.isPoster && basenameParts.push('poster');

	return `${basenameParts.join('__')}.${getFileExtension(blob)}`;
}

function formatDatetimeToBasenamePart(datetime: string): string {
	return datetime
		.replace('T', '_')
		.replace(/([:-])/g, '')
		.replace(/\.\d+Z?$/, '');
}

// Image CDN paths end in `~tplv-…:image`, so the extension comes from the MIME type.
function getFileExtension(blob: Blob) {
	const subtype = blob.type.split('/').pop();

	return subtype === 'jpeg' ? 'jpg' : subtype || 'mp4';
}
