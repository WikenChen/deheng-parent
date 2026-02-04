<template>
	<ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="功能订阅">
		<view class="pv20 ph30">
			<template v-for="(item, index) in listData" :key="index">
				<PageList :item="item" @onPay="onPay" />
			</template>
			<ui-empty v-if="listData.length == 0" />
		</view>
	</ui-page>
</template>

<script>
import * as featureSubscriptionApi from '@/plugins/api/featureSubscription.js';
import { commonMixin } from '@/plugins/mixin.js';
import PageList from '../feature-center/components/page-list.vue'
export default {
	components: {
		PageList,
	},
	mixins: [commonMixin],

	computed: {
		userInfo() {
			return this.$store.getters.userInfo;
		},
		studentInfo() {
			return this.$store.getters.studentInfo;
		}
	},

	onLoad() {
		this.getData()
	},

	methods: {
		// 获取学生成绩列表
		async getList() {
			return featureSubscriptionApi.getSubscribeOrderList({
				...this.searchData,
				student_id: this.studentInfo.student_id
			})

		},
		// 调微信支付
		async onPay(data) {
			const res = await featureSubscriptionApi.reorderPaymentOrder({
				student_id: this.studentInfo.student_id,
				order_id: data.order_id,
				openid: data.openid
			});
			if (!res.data.data) {
				return uni.showToast({
					title: res.data.message,
					icon: 'none'
				});
			}
			const payData = {
				...res.data.data,
				user_name: res.data.data.student_name,
				total_fee: res.data.data.total_fee_yuan

			}
			uni.setStorageSync('payInfo', payData);

			if (res.data.code == 1) {
				const data = res.data.data.pay_data;
				// #ifdef MP-WEIXIN
				uni.requestPayment({
					provider: 'wxpay',
					timeStamp: data.timeStamp,
					nonceStr: data.nonceStr,
					package: data.package,
					signType: 'MD5',
					paySign: data.paySign,
					success: res => {
						uni.redirectTo({
							url: this.$path.phoneSubscriptionSuccess
						});
					},
					fail: function (err) {
						uni.showToast({
							title: '未成功下单',
							icon: 'none'
						});
					}
				});
				// #endif
				// #ifdef H5
				this.$wx.chooseWXPay({
					timestamp: data.timestamp,
					nonceStr: data.nonceStr,
					package: data.package,
					signType: data.signType,
					paySign: data.paySign, // 支付签名
					success: res => {
						// 支付成功后的回调函数
						uni.redirectTo({
							url: this.$path.phoneSubscriptionSuccess
						});
					},
					fail: function (err) {
						uni.showToast({
							title: '未成功下单',
							icon: 'none'
						});
					}
				});
				// #endif
			} else {
				uni.showToast({
					title: res.data.message,
					icon: 'none'
				});
			}
		},

	}
}
</script>

<style lang="scss" scoped>
.achievement {
	&__bg {
		height: 290rpx;
		background: #ddd;
		width: 100%;
	}

	&-list {
		position: relative;
		margin-top: -80rpx;
		padding: 20rpx;

		&__item {
			margin-bottom: 20rpx;
		}
	}
}
</style>