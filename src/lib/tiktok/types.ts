export type TikTokRehydrationData = {
	__DEFAULT_SCOPE__: {
		'webapp.video-detail'?: {
			itemInfo?: {
				itemStruct?: TikTokItem
			}
			statusCode: number
		}
	}
};

export type TikTokItem = {
	author: {
		uniqueId: string
	}
	createTime: string
	id: string
	video: TikTokVideo
};

export type TikTokVideo = {
	bitrateInfo?: Array<TikTokBitrateInfo>
	cover?: string
	playAddr?: string
};

export type TikTokBitrateInfo = {
	Bitrate: number
	CodecType: string
	PlayAddr: {
		Height: number
		UrlList: Array<string>
		Width: number
	}
};
