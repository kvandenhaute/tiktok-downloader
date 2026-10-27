import type { Url } from '../lib/types';

import { logError } from '../lib/logger';
import { downloadFile } from './download';
import { alignButtonWithMedia, BTN_CLASS_NAME, makeDownloadButton } from './helpers/buttons';
import { fetchItem, getDatetime } from './item';
import { findFirstRelativeAncestor } from './utils/dom';

export const PHOTO_SWIPER_SELECTOR = '.swiper:has([class*="ImgPhotoSlide"])';

// DOWNLOAD \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

async function downloadPhotos(root: HTMLElement) {
	const postId = findPostId(root);
	if (!postId) {
		return logError('Could not find photo post id');
	}

	const item = await fetchItem(postId);
	const images = item.imagePost?.images;
	if (!images?.length) {
		return logError(`Could not find images for photo post ${postId}`);
	}

	const username = item.author.uniqueId;
	const datetime = getDatetime(item);

	for (const [ index, image ] of images.entries()) {
		const url = image.imageURL.urlList.at(0);
		if (url) {
			await downloadFile(url as Url, username, datetime, { index });
		}
	}
}

// BUTTONS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

export function addPhotoDownloadButton(swiper: HTMLElement) {
	const root = findFirstRelativeAncestor(swiper);
	if (!root) {
		return;
	}

	const existingButton = root.querySelector<HTMLButtonElement>(`:scope > .${BTN_CLASS_NAME}`);
	if (existingButton) {
		return alignButtonWithActiveSlide(existingButton, root);
	}

	const downloadButton = makeDownloadButton();
	downloadButton.addEventListener('click', evt => {
		evt.preventDefault();
		evt.stopPropagation();

		downloadButton.disabled = true;

		void downloadPhotos(root)
			.catch(logError)
			.finally(() => (downloadButton.disabled = false));
	});

	root.appendChild(downloadButton);
	alignButtonWithActiveSlide(downloadButton, root);

	// Slides can have different aspect ratios, and sliding doesn't add or remove nodes.
	swiper.addEventListener('transitionend', () => alignButtonWithActiveSlide(downloadButton, root));
}

// HELPERS \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

// The more menu of the card carries the post id; the modal only has it in the URL.
function findPostId(root: HTMLElement) {
	const menuItemId = root.querySelector('[data-more-menu-item-id]')?.getAttribute('data-more-menu-item-id');

	return menuItemId ?? window.location.pathname.match(/\/photo\/(\d+)/)?.at(1);
}

function alignButtonWithActiveSlide(button: HTMLButtonElement, root: HTMLElement) {
	alignButtonWithMedia(button, root, root.querySelector<HTMLImageElement>('.swiper-slide-active img'));
}
