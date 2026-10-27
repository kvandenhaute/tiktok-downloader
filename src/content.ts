import { removeOrphanedButtons } from './content/helpers/buttons';
import { addPhotoDownloadButton, PHOTO_SWIPER_SELECTOR } from './content/photo';
import { addVideoDownloadButton, PLAYER_WRAPPER_SELECTOR } from './content/video';

function scanPage() {
	removeOrphanedButtons(`${PLAYER_WRAPPER_SELECTOR}, ${PHOTO_SWIPER_SELECTOR}`);

	document.querySelectorAll<HTMLElement>(PLAYER_WRAPPER_SELECTOR)
		.forEach(addVideoDownloadButton);
	document.querySelectorAll<HTMLElement>(PHOTO_SWIPER_SELECTOR)
		.forEach(addPhotoDownloadButton);
}

// INIT \\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\\

let debounceTimer: ReturnType<typeof setTimeout> | undefined;

function init() {
	scanPage();

	const observer = new MutationObserver(() => {
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(scanPage, 300);
	});

	observer.observe(document.body, { childList: true, subtree: true });
	window.addEventListener('resize', scanPage);
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init);
} else {
	init();
}
