<template>
	<view class="pay-success" style="background-image: url('https://static.suzi.com.cn/files/cef8f4b7d5ed4e37bd7b82510a2cebcd.png');">
		<image class="logo" src="https://static.suzi.com.cn/files/e326973d9e7f425294117d90f875c90c.png"></image>
		<view class="pay-success-text">支付成功</view>
		<view class="pay-success-money"><text>¥</text>{{paySuccessInfo.orderAmount}}</view>
		<view class="pay-success-info" :style="'width:' + width + 'px;'">
			<view class="item">
				<view class="item-text">订单金额</view>
				<view class="item-info">
					￥{{paySuccessInfo.orderAmount}}
				</view>
			</view>
			<view class="item">
				<view class="item-text">优惠金额</view>
				<view class="item-info">
					￥{{paySuccessInfo.discountAmount}}
				</view>
			</view>
			<view class="item">
				<view class="item-text">收款商户</view>
				<view class="item-info">
					{{paySuccessInfo.mercName}}
				</view>
			</view>
			<view class="item">
				<view class="item-text">订单编号</view>
				<view class="item-info">
					{{paySuccessInfo.orderNo}}
				</view>
			</view>
		</view>
		<image class="footer" :style="'width:' + width + 'px;'"
			src="https://static.suzi.com.cn/files/e1e28c7108da4701a611135ea472c63f.png">
		</image>
		<!-- #ifdef MP-ALIPAY -->
		<view class="back-tips" v-if="paySuccessInfo.source == 'app'">
			请返回app查看订单
		</view>
		<!-- #endif -->
		<!-- #ifdef MP-WEIXIN -->
		<button open-type="launchApp" class="back-mini" v-if="paySuccessInfo.source == 'app'" :app-parameter="JSON.stringify({status: 'success',
							money: paySuccessInfo.orderAmount, orderNo: paySuccessInfo.orderNo})">
			确定
		</button>
		<!-- #endif -->
	</view>
</template>

<script>
	import {
		returnDncodeURIComponent
	} from "@/common/util.js";
	export default {
		data() {
			return {
				width: '',
				paySuccessInfo: {}
			}
		},
		onLoad(options) {
			let width = uni.getSystemInfoSync().windowWidth;
			this.width = width / 750 * 686
			this.paySuccessInfo = returnDncodeURIComponent(options)
		},
	}
</script>

<style lang="less">
	.pay-success {
		width: 100vw;
		min-height: 100vh;
		background-position: 0 0;
		background-repeat: no-repeat;
		background-size: 750rpx 469rpx;
		background-color: #F8F8F8;
		overflow: hidden;
		.logo {
			width: 96rpx;
			height: 96rpx;
			display: block;
			margin: 24rpx auto 0;
		}
		.pay-success-text {
			margin-top: 16rpx;
			height: 40rpx;
			line-height: 33rpx;
			font-size: 28rpx;
			color: #fff;
			text-align: center;
		}
		.pay-success-money {
			height: 82rpx;
			font-family: 'number';
			display: flex;
			align-items: center;
			justify-content: center;
			color: #fff;
			font-size: 64rpx;
			font-weight: bold;
			text {
				font-size: 32rpx;
				line-height: 64rpx;
				align-self: flex-end;
				margin-right: 8rpx;
			}	
		}
		
		.pay-success-info {
			background: #fff;
			margin: 124rpx auto 0;
			overflow: hidden;
			.item {
				display: flex;
				margin-top: 40rpx;
				align-items: center;
				.item-text {
					font-size: 28rpx;
					width: 192rpx;
					margin-left: 40rpx;
				}
				.item-info {
					font-size: 28rpx;
					font-family: 'number';
					font-weight: 500;
				}
			}
			.item:last-child {
				margin-bottom: 40rpx;
			}
		}
		
		.footer {
			height: 40rpx;
			display: block;
			margin: 0 auto;
		}
		
		.back-tips {
			padding: 40rpx;
			text-align: center;
			font-size: 28rpx;
			color: red;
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