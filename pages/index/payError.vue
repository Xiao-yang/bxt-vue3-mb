<template>
	<view class="fail-page">
		<image src="https://static.suzi.com.cn/files/7a45e1d1c4fa456daa3391f201e22af1.png"></image>
		<view class="tips">失败</view>
		<view class="err-message">{{ orderInfo.errMsg }}</view>
		<!-- #ifdef MP-ALIPAY -->
		<view class="back-tips" v-if="orderInfo.source == 'app'">
			请返回app查看订单
		</view>
		<!-- #endif -->
		<!-- #ifdef MP-WEIXIN -->
		<button open-type="launchApp" class="back-mini"
			v-if="orderInfo.source == 'app'" :app-parameter="JSON.stringify({status: 'fail',
								money: orderInfo.orderAmount,orderNo: orderInfo.orderNo})">
			确定
		</button>
		<!-- #endif -->
	</view>
</template>

<script>
	import {
		decodeURIComponentQuery
	} from "@/common/router.js";
	export default {
		data() {
			return {
				orderInfo: ''
			}
		},
		onLoad(options) {
			this.orderInfo = decodeURIComponentQuery(options);
		},
	}
</script>

<style scoped lang="less">
	.fail-page {
		>image {
			width: 240rpx;
			height: 190rpx;
			margin: 4rem auto 2.4rem;
			display: block;
		}

		.tips {
			color: #333;
			text-align: center;
			font-size: 36rpx;
			margin-bottom: 24rpx;
			font-weight: bold;
		}

		.err-message {
			color: #FF4B3E;
			text-align: center;
			font-size: 26rpx;
		}
		
		.back-tips{
			color: #FF4B3E;
			text-align: center;
			font-size: 26rpx;
		}

		.back-mini {
			width: 500rpx;
			color: #fff;
			text-align: center;
			height: 88rpx;
			line-height: 88rpx;
			border-radius: 44rpx;
			font-size: 32rpx;
			display: block;
			margin: 40rpx auto;
      background: #7AA7FF;
		}

		.back-mini::after {
			border: 0;
		}
	}
</style>