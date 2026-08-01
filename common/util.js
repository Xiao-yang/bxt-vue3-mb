export function clone(data) { // 修改变量内存地址
	return JSON.parse(JSON.stringify(data))
}

export function returnPrame(data) { // 对象解析为字符串 路由跳转或get请求拼接
	return Object.keys(data).map((item) => {
		return item + '=' + encodeURIComponent(data[item])
	}).join('&')
}

export function returnDncodeURIComponent(data) { // 将带有encodeURIComponent的字符码转换回来
	Object.keys(data).forEach((item) => {
		data[item] = decodeURIComponent(data[item])
	})
	return data
}

export const setTitle = (title) => {
	uni.setNavigationBarTitle({
		title
	});
}
