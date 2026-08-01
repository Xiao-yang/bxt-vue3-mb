export function navigate(url, data) { // 封装路由 避免参数中出现 = ? #等情况
	let query = '';
	if (data && Object.keys(data).length > 0) {
		query = Object.keys(data).map((item) => {
			return item + '=' + encodeURIComponent(data[item])
		}).join('&');
	}
	uni.navigateTo({
		url: (url + (query ? '?' + query : ''))
	});
}

export function redirectTo(url, data) { // 封装路由 避免参数中出现 = ? #等情况
	let query = '';
	if (data && Object.keys(data).length > 0) {
		query = Object.keys(data).map((item) => {
			return item + '=' + encodeURIComponent(data[item])
		}).join('&');
	}
	uni.redirectTo({
		url: (url + (query ? '?' + query : ''))
	});
}

export function decodeURIComponentQuery(data) { // 将参数被encodeURIComponent的参数转换回正常
	Object.keys(data).forEach((item) => {
		data[item] = decodeURIComponent(data[item])
	})
	return data
}

export function navigateBack(delta = 1) {
	uni.navigateBack({
		delta
	})
}