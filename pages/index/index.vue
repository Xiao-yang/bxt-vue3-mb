<template>
	<view class="pages">
		<view class="page-back"></view>
		<view class="pay-toast">
			<view class="pay-toast-center">
				<view class="pay-toast-center-header">
					<view class="pay-toast-merc-name">
						{{orderInfo.mercName || ''}}
					</view>
				</view>
				<view class="pay-money">
					￥{{orderInfo.orderAmount || ''}}
				</view>
				<view class="check-pay-type">
					<view class="check-pay-type-list" v-for="(item,index) in payMethodList"
						@tap="handleSetPayMethodIndexValue" :data-index="index">
						<image :src="item.logo" class="check-pay-type-list-icon"></image>
						<view class="check-pay-type-list-pay-method-name">
							{{item.payMethodName || ''}}
						</view>
						<image class="check-icon" v-if="index == payMethodIndex"
							src="https://static.suzi.com.cn/files/df61ffb243724dfaa5944d9883860956.png"></image>
						<image class="check-icon" v-else
							src="https://static.suzi.com.cn/files/f745cdda2fad44ac81033c1cc0b14e17.png"></image>
					</view>
				</view>
				<view class="pay-toast-footer" v-if="payMethodList.length > 1">
					<view class="pay-confirm" @tap="handleConfirmPay">
						<view class="pay-btn">
							确认支付<text>（￥{{orderInfo.orderAmount}}）</text>
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	const app = getApp();
	import {
		getPayMethodList,
		cashierOrder,
		queryOrderInfo,
		cashieContinueOrder,
	} from "@/api/inedx";
	import {
		setTitle,
		returnPrame
	} from '@/common/util.js';
	import {
		Toast
	} from "@/common/toast.js";
	import {
		navigateBack,
		redirectTo
	} from "@/common/router";
	export default {
		data() {
			return {
				proCode: '',
				payMethodList: [],
				payMethodIndex: 0,
				orderInfo: {},
				wxPayObj: {},
				aliPayObj: '',
				paySuccessInfo: {},
				routerInfo: {},
			}
		},
		onLoad(options) {
			this.routerInfo = options
			this.handleQueryCashierPreOrderInfo();
		},
		methods: {
			handleQueryCashierPreOrderInfo() { // 查询订单信息
				let data = {
					orderNo: this.routerInfo.orderNo
				}
				queryOrderInfo(data).then(res => {
					this.orderInfo = res;
					setTitle(res.mercName);
					this.handleSetSelectCouponMaskStatusFalse();
				})
			},
			handleSetSelectCouponMaskStatusFalse() {
				this.handleGetPayMethodsList();
			},
			handleGetPayMethodsList() { // 获取支付列表
				let data = {}
				// #ifdef MP-ALIPAY
				data = {
					mercCode: this.orderInfo.mercCode,
					orderAmount: this.orderInfo.orderAmount,
					clientType: 'MINI',
					clientVendor: 'ALIPAY',
					proMainType: this.orderInfo.proMainType
				}
				// #endif
				// #ifdef MP-WEIXIN
				data = {
					mercCode: this.orderInfo.mercCode,
					orderAmount: this.orderInfo.orderAmount,
					clientType: 'MINI',
					clientVendor: 'WECHAT',
					proMainType: this.orderInfo.proMainType
				}
				// #endif
				getPayMethodList(data).then(res => {
					this.proCode = res.proCode;
					res.payMethodList.forEach(item => {
						switch (item.payMethod) {
							case "WECHAT":
								item.payMethodName = '微信支付';
								item.logo = 'https://static.suzi.com.cn/files/7011548c0d854f588108e30dbb2e75fa.png';
								break;
							case "ALIPAY":
								item.payMethodName = '支付宝支付';
								item.logo = 'https://static.suzi.com.cn/files/562be240f995430ea253c856dc05d3b4.png';
								break;
							case "YSF":
								item.payMethodName = '云闪付支付';
								item.logo = 'https://static.suzi.com.cn/files/6e3f7f4e4d7e4e56aa034d77b692f9f1.png';
								break;
						}
					})
					this.payMethodIndex = 0;
					this.payMethodList = res.payMethodList;
					if (this.payMethodList.length == 1) {
						this.handleConfirmPay();
					}
				})
			},
			handleSetPayMethodIndexValue(event) {
				const {
					index
				} = event.currentTarget.dataset;
				this.payMethodIndex = index;
			},
			handleConfirmPay() {
				// #ifdef MP-ALIPAY
				this.handleAilPay();
				// #endif
				// #ifdef MP-WEIXIN
				this.handleWechatPay();
				// #endif
			},
			handleAilPay() {
				let data = {
					orderNo: this.routerInfo.orderNo,
					proCode: this.proCode,
					productCapability: this.payMethodList[this.payMethodIndex].productCapability,
					clientVendor: 'ALIPAY',
					openId: uni.getStorageSync('openId'),
					appId: uni.getAccountInfoSync().miniProgram.appId
				}
				console.log(1234444, data);
				cashieContinueOrder(data).then(res => {
					this.aliPayObj = res.attach;
					this.paySuccessInfo = {
						mercName: this.orderInfo.mercName,
						orderNo: res.orderNo,
						orderAmount: res.orderAmount,
						discountAmount: res.discountAmount
					}
					this.handleAlPayMoney();
				})
			},
			handleWechatPay() {
				let data = {
					orderNo: this.routerInfo.orderNo,
					proCode: this.proCode,
					productCapability: this.payMethodList[this.payMethodIndex].productCapability,
					clientVendor: 'WECHAT',
					openId: uni.getStorageSync('openId'),
					appId: uni.getAccountInfoSync().miniProgram.appId
				}
				cashieContinueOrder(data).then(res => {
					this.wxPayObj = JSON.parse(res.attach);
					this.paySuccessInfo = {
						mercName: this.orderInfo.mercName,
						orderNo: res.orderNo,
						orderAmount: res.orderAmount,
						discountAmount: res.discountAmount,
						source: this.routerInfo.source
					}
					this.handleWxPayMoney();
				})
			},
			handleWxPayMoney() {
				let that = this;
				uni.requestPayment({
					provider: 'wxpay',
					timeStamp: that.wxPayObj.timeStamp,
					nonceStr: that.wxPayObj.nonceStr,
					package: that.wxPayObj.package,
					signType: that.wxPayObj.signType,
					paySign: that.wxPayObj.paySign,
					success: function(res) {
						uni.reLaunch({
							url: '/pages/index/paySuccess?' + returnPrame(that
								.paySuccessInfo)
						})
					},
					fail: function(err) {
						that.orderCancel();
					}
				});
			},
			handleAlPayMoney() {
				let that = this;
				my.tradePay({
					tradeNO: that.aliPayObj,
					success: (res) => {
						switch (res.resultCode) {
							case '4': //个人小程序应用没有开放小程序支付能力
								Toast('个人小程序应用没有开放小程序支付能力')
								that.orderCancel();
								break;
							case '9000': // 订单处理成功
								setTimeout(() => {
									uni.reLaunch({
										url: '/pages/index/paySuccess?' + returnPrame({
											...that.paySuccessInfo,
											source: this.routerInfo.source
										})
									})
								}, 1000)
								break;
							case '6004': // 正在处理中
							case '8000':
								Toast('正在处理中')
								break;
							case '4000': // 订单处理失败
								that.orderCancel();
								Toast('订单处理失败')
								break;
							case '6001': // 取消支付
								that.orderCancel();
								Toast('取消支付');
								setTimeout(() => {
									navigateBack()
								}, 1000)
								break;
							case '6002': // 网络连接出错
								that.orderCancel();
								Toast('网络连接出错')
								break;
						}
					},
					fail: (res) => {
						that.orderCancel();
						Toast('支付失败');
					}
				});
			},
			orderCancel() {
				redirectTo("/pages/index/payError", {
					errMsg: "取消支付",
					mercName: this.orderInfo.mercName,
					orderNo: this.paySuccessInfo.orderNo,
					orderAmount: this.paySuccessInfo.orderAmount,
					discountAmount: this.paySuccessInfo.discountAmount,
					source: this.routerInfo.source
				});
			},
		},
	}
</script>

<style lang="less" scoped>
	.pages {
		background-position: 0 0;
		background-repeat: no-repeat;
		background-size: 750rpx 264rpx;
		overflow: hidden;
		.page-back {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: -1;
			background: #fff;
		}
		.header {
			display: flex;
			margin-top: 56rpx;
			.logo {
				width: 96rpx;
				height: 96rpx;
				margin-left: 32rpx;
			}
			.merc-info {
				margin-left: 32rpx;
				.merc-name {
					font-size: 36rpx;
					font-weight: bold;
					height: 50rpx;
					line-height: 42rpx;
				}
				.merc-tips {
					margin-top: 6rpx;
					display: flex;
					align-items: center;
					.merc-type {
						font-size: 20rpx;
						height: 34rpx;
						line-height: 34rpx;
						border-radius: 8rpx;
						padding: 0 12rpx;
					}
					.merc-address {
						font-size: 28rpx;
						margin-left: 16rpx;
					}
				}
			}
		}
		.input-from {
			background: #fff;
			margin-top: 48rpx;
			border-radius: 48rpx 48rpx 0 0;
			.from-tips {
				font-size: 28rpx;
				padding: 40rpx 0 0 32rpx;
			}
			.ipt {
				margin: 42rpx 32rpx 0 32rpx;
				padding-bottom: 24rpx;
				display: flex;
				align-items: center;
				border-bottom: 2rpx solid #F4F4F4;
				.money-icon {
					font-size: 64rpx;
					font-weight: bold;
					font-family: 'number';
				}
				.input {
					flex: 1;
					text-align: right;
					margin-right: 8rpx;
					height: 124rpx;
					line-height: 124rpx;
					.money-text {
						position: relative;
						.tips {
							position: absolute;
							left: -10rpx;
							bottom: -20rpx;
							font-size: 20rpx;
							color: #999999;
							.tips-text {
								position: absolute;
								bottom: -96rpx;
								left: -1rpx;
								width: 45rpx;
								text-align: center;
							}
							.tranfrom {
								position: absolute;
								bottom: -15rpx;
								left: 15rpx;
								width: 10rpx;
								height: 10rpx;
								border-top: 2rpx solid #F4F4F4;
								border-right: 2rpx solid #F4F4F4;
								display: block;
								transform: rotate(-45deg);
							}
						}
					}
				}
				.get-ipt {
					font-family: 'number';
					font-size: 96rpx;
					font-weight: bold;
				}
				.money-ipt {
					font-size: 64rpx;
					color: #D9D9D9;
					font-weight: 300;
				}
				.line-transfrom {
					display: inline-block;
					width: 6rpx;
					height: 90rpx;
					animation: cursorImg 1s infinite steps(1, start);
				
					@keyframes cursorImg {
				
						0%,
						100% {
							opacity: 0;
						}
				
						50% {
							opacity: 1;
						}
					}
				}
			}
		}
		.add-remarks {
			margin: 44rpx 0 0 32rpx;
			.add-remarks-box {
				display: flex;
				align-items: center;
				.add-icon {
					width: 32rpx;
					height: 32rpx;
				}
				.add-remarks-text {
					color: #666666;
					font-size: 28rpx;
					margin-left: 8rpx;
				}
			}
			.edit-remarks-box {
				.edit-tips {
					font-size: 28rpx;
				}
				.edit-text-box {
					display: flex;
					margin-top: 16rpx;
					font-size: 28rpx;
					.edit-remarks {
						color: #666666;
						margin-right: 24rpx;
					}
				}
			}
		}
		.trademark {
			position: fixed;
			left: 0;
			right: 0;
			bottom: 474rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			.trademark-icon {
				width: 112rpx;
				height: 40rpx;
			}
			.line {
				height: 20rpx;
				width: 2rpx;
				background: #999999;
				margin: 0 16rpx;
			}
			.tips {
				font-size: 24rpx;
				color: #999999;
			}
		}
		.remarks {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 9999;
			background: rgba(0,0,0,0.6);
			.remarks-center-box {
				margin: 200rpx auto 0;
				width: 520rpx;
				padding: 40rpx;
				border-radius: 16rpx;
				background: #fff;
				.remark-title {
					font-size: 36rpx;
					text-align: center;
					font-weight: 500;
				}
				.ipt-box {
					width: 520rpx;
					background: #F8F8F8;
					border-radius: 16rpx;
					margin-top: 32rpx;
					height: 96rpx;
					.remark-ipt {
						height: 96rpx;
						line-height: 96rpx;
						font-size: 28rpx;
						width: 476rpx;
						margin: 0 auto;
					}
				}
				.footer-box {
					margin-top: 32rpx;
					display: flex;
					justify-content: space-between;
					.all-btn {
						width: 248rpx;
						height: 96rpx;
						line-height: 96rpx;
						text-align: center;
						border-radius: 16rpx;
						font-size: 32rpx;
					}
					.cancel-btn {
						background: #F4F4F4;
					}
					.confirm-btn {
						color: #fff;
					}
				}
			}
		}
		.pay-toast	{
			padding-bottom: 200rpx;
			.pay-toast-center {
				width: 100vw;
				background: #fff;
				padding-bottom: env(safe-area-inset-bottom);
				.pay-toast-center-header {
					padding: 54rpx 32rpx 0 32rpx;
					display: flex;
					align-items: center;
					.close-box {
						width: 44rpx;
						height: 44rpx;
						.close-image {
							display: block;
							width: 44rpx;
							height: 44rpx;
						}
					}
					.pay-toast-merc-name {
						font-size: 28rpx;
						font-weight: 500;
						text-align: center;
						flex: 1;
						color: #999;
					}
				}
				.pay-money {
					margin-top: 40rpx;
					line-height: 56rpx;
					height: 62rpx;
					font-family: 'number';
					font-weight: bold;
					text-align: center;
					font-size: 48rpx;
				}
				
				.check-pay-type {
					margin-top: 40rpx;
					.check-pay-type-list {
						display: flex;
						align-items: center;
						margin: 0 32rpx;
						padding: 38rpx 0;
						border-bottom: 2rpx solid #F4F4F4;
						.check-pay-type-list-icon {
							width: 48rpx;
							height: 48rpx;
						}
						.check-pay-type-list-pay-method-name {
							margin: 0 24rpx;
							flex: 1;
							font-size: 32rpx;
						}
						.check-icon {
							width: 40rpx;
							height: 40rpx;
						}
					}
					.check-pay-type-list:last-child {
						border-bottom: 0;
					}
				}
				
				.pay-inter-money {
					margin-top: 8rpx;
					height: 36rpx;
					line-height: 33rpx;
					font-family: 'number';
					color: #999999;
					text-align: center;
					font-weight: bold;
				}
				.check-pay-type {
					margin-top: 34rpx;
					max-height: 400rpx;
					font-size: 28rpx;
					font-weight: 400;
				}
				.pay-toast-footer {
					box-shadow: 0px -8px 24px 2px rgba(0,0,0,0.08);
					position: fixed;
					bottom: 0;
					left: 0;
					right: 0;
					padding-bottom: env(safe-area-inset-bottom);
					background: #fff;
					.coupon-tips {
						height: 80rpx;
						margin: 0 32rpx;
						display: flex;
						align-items: center;
						justify-content: space-between;
						.coupon-right {
							font-size: 28rpx;
						}
						.coupon-left {
							flex: 1;
							display: flex;
							align-items: center;
							justify-content: flex-end;
							.coupon-money {
								font-size: 28rpx;
								font-family: 'number';
							}
							.look-coupon {
								width: 44rpx;
								height: 44rpx;
							}
						}
					}
					.pay-confirm {
						padding: 16rpx 0;
						.pay-btn {
							background: #7AA7FF;
							width: 686rpx;
							height: 88rpx;
							text-align: center;
							line-height: 88rpx;
							font-size: 32rpx;
							color: #fff;
							margin: 0 auto;
							border-radius: 16rpx;
						}
					}
				}
			}
		}
	}
	
	.pay-mini-toast {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 9999;
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(0, 0, 0, 0.3);
		.center {
			width: 500rpx;
			border-radius: 16rpx;
			background: #fff;
		}
		.connect {
			text-align: center;
			padding: 40rpx 0;
			font-size: 32rpx;
		}
		
		.pay-success-btn {
			text-align: center;
			padding: 30rpx 0;
			font-size: 32rpx;
			border-top: 1rpx solid #e5e5e5;
		}
	}
</style>