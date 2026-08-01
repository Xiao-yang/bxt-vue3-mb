<template>
</template>

<script>
	import {
		Toast
	} from '@/common/toast';
	import {
		handleRequestCodeToUsrId,
		cashierPreOrder
	} from "@/api/inedx.js";
	export default {
		data() {
			return {

			}
		},
		async onLoad(options) {
			console.log('options', options);
			const {
				orderNo
			} = options;
			if (!orderNo) {
				Toast('请传入订单号');
				return
			}
			if (!uni.getStorageSync('openId')) {
				let data = await this.getCodeResponseData();
				console.log(data);
				let codeInfo = await handleRequestCodeToUsrId(data);
				console.log('data', codeInfo);
				uni.setStorageSync('openId', codeInfo.usrId)
			}
			this.goPay(orderNo);
		},
		methods: {
			goPay(orderNo) {
				uni.redirectTo({
					url: '/pages/index/index?source=app&orderNo=' + orderNo
				})
			},
			getCodeResponseData() {
				return new Promise((reslove) => {
					// #ifdef MP-WEIXIN
					uni.login({
						success: (res) => {
							reslove({
								appId: uni.getAccountInfoSync().miniProgram.appId,
								clientType: 'WECHAT',
								thirdCode: res.code
							});
						}
					})
					// #endif
					// #ifdef MP-ALIPAY
					my.getAuthCode({
						scopes: ['auth_base'],
						success: (res) => {
							reslove({
								appId: uni.getAccountInfoSync().miniProgram.appId,
								clientType: 'ALIPAY',
								thirdCode: res.authCode
							})
						}
					})
					// #endif
				});
			}
		},
	}
</script>

<style>
</style>