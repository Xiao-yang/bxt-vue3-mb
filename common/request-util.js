import {platformMercCode, agentCode} from "@/config/index.js";

export const reuqestBodyData = (nonce, reqData) => {
	if (platformMercCode) {
		// 平台商户模式
		return {
			charset: 'utf-8',
			encType: '01',
			nonce,
			reqData,
			platformMercCode: platformMercCode,
			signType: '01',
			version: '1.0.0'
		}
	} else {
		// 代理商模式
		return {
			charset: 'utf-8',
			encType: '01',
			nonce,
			reqData,
			agentCode: agentCode,
			signType: '01',
			version: '1.0.0'
		}
	}
}
