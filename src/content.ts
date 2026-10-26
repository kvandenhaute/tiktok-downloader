import { addVideoDownloadButton, PLAYER_WRAPPER_SELECTOR, removeOrphanedButtons } from './content/video';

function scanPage() {
	removeOrphanedButtons();

	document.querySelectorAll<HTMLElement>(PLAYER_WRAPPER_SELECTOR)
		.forEach(addVideoDownloadButton);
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
