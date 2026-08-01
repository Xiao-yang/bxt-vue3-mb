import {
	BASE_URL
} from "@/config/index.js";
import {
	dealParams,
	dealResult
} from "./request-encryption.js";
import {
	Toast
} from "@/common/toast.js";

export function request(url, data, method = 'POST', showLoading = true, errorStatus = true) {
	if (showLoading) {
		uni.showLoading({
			mask: true,
			title: '加载中...'
		})
	}
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + url,
			data: dealParams(data, url),
			method: method,
			header: {
				"content-type": "application/json;charset=UTF-8"
			},
			success: function(res) {
				if (showLoading) {
					uni.hideLoading();
				}
				if (res.data.respCode == '0000') {
					if (res.data.respData) {
						resolve(JSON.parse(dealResult(res.data, url)));
					} else {
						resolve(res.data)
					}
				} else {
					if (errorStatus) {
						Toast(res.data.respMsg);
					}
					reject(res.data);
				}
			},
			fail: function(e) {
				if (showLoading) {
					uni.hideLoading();
				}
				if (errorStatus) {
					Toast(e.data.respMsg);
				}
				reject(e)
			}
		})
	})
}
