import type { TikTokItem, TikTokRehydrationData, TikTokVideo } from '../lib/tiktok/types';
import type { Url } from '../lib/types';

import { TIKTOK_ORIGIN } from '../lib/constants';
import { logDebug } from '../lib/logger';

// FETCH \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

// TikTok's item API needs signed query parameters, so we read the item from the
// rehydration JSON of the video page instead. Any username works in the URL, and
// the content script shares the page origin and cookies.
export async function fetchItem(videoId: string) {
	const response = await fetch(`${TIKTOK_ORIGIN}/@_/video/${encodeURIComponent(videoId)}`, {
		credentials: 'include',
	});
	if (!response.ok) {
		throw new Error(`Video page fetch for ${videoId} failed: ${response.status}`);
	}

	const html = await response.text();
	const script = new DOMParser()
		.parseFromString(html, 'text/html')
		.getElementById('__UNIVERSAL_DATA_FOR_REHYDRATION__');
	if (!script?.textContent) {
		throw new Error(`Could not find rehydration data for video ${videoId}`);
	}

	const data = JSON.parse(script.textContent) as TikTokRehydrationData;
	const item = data.__DEFAULT_SCOPE__[ 'webapp.video-detail' ]?.itemInfo?.itemStruct;
	if (!item) {
		throw new Error(`Could not find item for video ${videoId}`);
	}

	logDebug('Item', item);

	return item;
}

// HELPERS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

export function findBestVideoUrl(video: TikTokVideo) {
	const best = [ ...video.bitrateInfo ?? [] ]
		.sort((a, b) => b.PlayAddr.Width * b.PlayAddr.Height - a.PlayAddr.Width * a.PlayAddr.Height || b.Bitrate - a.Bitrate)
		.at(0);

	return (best?.PlayAddr.UrlList.at(0) ?? video.playAddr) as Url | undefined;
}

export function getDatetime(item: TikTokItem) {
	return new Date(Number(item.createTime) * 1000).toISOString();
}
