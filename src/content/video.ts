import type { Url } from '../lib/types';

import { logError } from '../lib/logger';
import { downloadFile } from './download';
import { BTN_CLASS_NAME, makeDownloadButton } from './helpers/buttons';
import { fetchItem, findBestVideoUrl, getDatetime } from './item';
import { findFirstRelativeAncestor } from './utils/dom';

export const PLAYER_WRAPPER_SELECTOR = '[id^="xgwrapper-"]';

const BTN_OFFSET = 16;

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

	const username = item.author.uniqueId;
	const datetime = getDatetime(item);

	if (item.video.cover) {
		await downloadFile(item.video.cover as Url, username, datetime, { isPoster: true });
	}

	return downloadFile(url, username, datetime);
}

// BUTTONS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

export function addVideoDownloadButton(wrapper: HTMLElement) {
	const root = findFirstRelativeAncestor(wrapper);
	if (!root) {
		return;
	}

	const existingButton = root.querySelector<HTMLButtonElement>(`:scope > .${BTN_CLASS_NAME}`);
	if (existingButton) {
		return alignButtonWithVideo(existingButton, root);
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
	alignButtonWithVideo(downloadButton, root);
}

// Profile thumbnails get a player while previewing, which TikTok removes again.
export function removeOrphanedButtons() {
	document.querySelectorAll(`.${BTN_CLASS_NAME}`).forEach(button => {
		if (!button.parentElement?.querySelector(PLAYER_WRAPPER_SELECTOR)) {
			button.remove();
		}
	});
}

// HELPERS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

// TikTok reuses the player while scrolling, so the id is read at click time.
function findVideoId(root: HTMLElement) {
	return root.querySelector(PLAYER_WRAPPER_SELECTOR)?.id.match(/^xgwrapper-\d+-(\d+)$/)?.at(1);
}

// In the browse modal the video element spans the whole screen and the picture is
// centered with `object-fit: contain`, so the button is moved onto the picture.
function alignButtonWithVideo(button: HTMLButtonElement, root: HTMLElement) {
	const video = root.querySelector('video');
	if (!video?.videoWidth) {
		return;
	}

	const videoRect = video.getBoundingClientRect();
	const scale = Math.min(videoRect.width / video.videoWidth, videoRect.height / video.videoHeight);
	const offset = videoRect.left - root.getBoundingClientRect().left + (videoRect.width - video.videoWidth * scale) / 2;

	button.style.left = `${Math.round(offset) + BTN_OFFSET}px`;
}
