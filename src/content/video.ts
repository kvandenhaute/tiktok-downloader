import { logError } from '../lib/logger';
import { downloadFile } from './download';
import { BTN_CLASS_NAME, makeDownloadButton } from './helpers/buttons';
import { fetchItem, findBestVideoUrl, getDatetime } from './item';
import { findFirstRelativeAncestor } from './utils/dom';

export const PLAYER_WRAPPER_SELECTOR = '[id^="xgwrapper-"]';

// DOWNLOAD \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

async function downloadVideo(root: HTMLElement) {
	const videoId = findVideoId(root);
	if (!videoId) {
		return logError('Could not find video id');
	}

	const item = await fetchItem(videoId);
	const url = findBestVideoUrl(item.video);
	if (!url) {
		return logError(`Could not find video url for video ${videoId}`);
	}

	return downloadFile(url, item.author.uniqueId, getDatetime(item));
}

// BUTTONS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

export function addVideoDownloadButton(wrapper: HTMLElement) {
	const root = findFirstRelativeAncestor(wrapper);
	if (!root || root.querySelector(`:scope > .${BTN_CLASS_NAME}`)) {
		return;
	}

	const downloadButton = makeDownloadButton();
	downloadButton.addEventListener('click', evt => {
		evt.preventDefault();
		evt.stopPropagation();

		downloadButton.disabled = true;

		void downloadVideo(root)
			.catch(logError)
			.finally(() => (downloadButton.disabled = false));
	});

	root.appendChild(downloadButton);
}

// HELPERS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

// TikTok reuses the player while scrolling, so the id is read at click time.
function findVideoId(root: HTMLElement) {
	return root.querySelector(PLAYER_WRAPPER_SELECTOR)?.id.match(/^xgwrapper-\d+-(\d+)$/)?.at(1);
}
