export const Toast = (title = '服务器错误') => {
	uni.showToast({
		title,
		icon: 'none'
	})
}
