export function findFirstRelativeAncestor(from: HTMLElement) {
	let current = from.parentElement;
	while (current) {
		if (getComputedStyle(current).position === 'relative') {
			return current;
		}

		current = current.parentElement;
	}

	return null;
}
