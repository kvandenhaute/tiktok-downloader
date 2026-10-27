export const BTN_CLASS_NAME = 'tt-dl-btn';

const BTN_OFFSET = 16;

export function makeDownloadButton() {
	const button = document.createElement('button');
	button.classList.add(BTN_CLASS_NAME);
	button.appendChild(makeDownloadIcon());

	return button;
}

// Profile thumbnails get a player while previewing, which TikTok removes again.
export function removeOrphanedButtons(mediaSelector: string) {
	document.querySelectorAll(`.${BTN_CLASS_NAME}`).forEach(button => {
		if (!button.parentElement?.querySelector(mediaSelector)) {
			button.remove();
		}
	});
}

// In the browse modal the media spans the whole screen and the picture is centered
// with `object-fit: contain`, so the button is moved onto the picture.
export function alignButtonWithMedia(button: HTMLButtonElement, root: HTMLElement, media: HTMLImageElement | HTMLVideoElement | null) {
	const [ width, height ] = media instanceof HTMLVideoElement ? [ media.videoWidth, media.videoHeight ] : [ media?.naturalWidth, media?.naturalHeight ];
	if (!media || !width || !height) {
		return;
	}

	const mediaRect = media.getBoundingClientRect();
	const scale = Math.min(mediaRect.width / width, mediaRect.height / height);
	const offset = mediaRect.left - root.getBoundingClientRect().left + (mediaRect.width - width * scale) / 2;

	button.style.left = `${Math.round(offset) + BTN_OFFSET}px`;
}

function makeDownloadIcon(): SVGSVGElement {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	svg.setAttribute('fill', 'none');
	svg.setAttribute('viewBox', '0 0 24 24');
	svg.setAttribute('width', '24');
	svg.setAttribute('height', '24');
	svg.innerHTML = '<path d="M19.5 17V19.5H5.5V17M17.5 11L12.5 16L7.5 11M12.5 16V4.99998" stroke="#fff" stroke-width="1.2"/>';

	return svg;
}
