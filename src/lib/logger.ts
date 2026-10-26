const DEBUG = true;

export function logDebug(...data: Array<unknown>) {
	DEBUG && console.debug('[tt-dl]', ...data);
}

export function logError(...data: Array<unknown>) {
	console.error('[tt-dl]', ...data);
}
