<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="功能订阅">
        <view v-for="i in functionList" :key="i.code">
            <view class="wrapper" v-if="i.isShow">
                <view class="main-body">
                    <view class="payment-box">
                        <view class="info-text">
                            <view class="info-left">
                                <view class="menu">{{ i.text }}</view>
                                <view class="tags">今日特惠</view>
                            </view>
                            <view class="info-right">
                                <!-- <view class="symbol">¥</view>
                                <view class="money">{{i.current_price}}</view> -->
                            </view>

                        </view>
                        <view class="info-detail">
                            <view class="period">使用有效期1年</view>
                            <!-- <view class="original-price">原价:{{i.original_price}}</view> -->
                        </view>
                        <view class="payment-btn-box">
                            <view class="sub-btn">
                                提示：邀请家长需要开通对应的功能，对方才能使用
                            </view>
                        </view>
                    </view>
                </view>

            </view>
        </view>
        <view class="footer-box">
            <view class="footer-btn-box">
                <view class="footer-btn-item" @click="openAccount">仅开通账号</view>
                <view class="footer-btn-item payment-color" @click="handleWeChatPayment">我来付款</view>
            </view>

        </view>
    </ui-page>
</template>

<script>
import * as featureSubscriptionApi from '@/plugins/api/featureSubscription.js';

export default {

    data() {
        return {
            functionList: [],
            parent_uid: "",
            parent_name: "",

        };
    },
    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },

    mounted() {
    },
    onLoad(options) {
        this.parent_uid = options.parent_uid
        this.parent_name = options.parent_name
        this.getFunctionList()

    },

    methods: {
        async onPay() {
            if (!this.parent_uid) {
                return uni.showToast({
                    title: '家长id不能为空!',
                    icon: 'none'
                });
            }
            const res = await featureSubscriptionApi.generateOrderNumber({
                student_id: this.studentInfo.student_id,
                module_code: this.functionList.find((ele) => ele.code === "modules-chat-service").code,
                openid: this.userInfo.openid,
                parent_uid: this.parent_uid
            });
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
                        uni.redirectTo({ url: `/pages/feature-center/order-status-subscription?parent_name=${this.parent_name}&parent_uid=${this.parent_uid}&isPeyment=${true}` })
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
                        uni.redirectTo({ url: `/pages/feature-center/order-status-subscription?parent_name=${this.parent_name}&parent_uid=${this.parent_uid}&isPeyment=${true}` })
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
        // 调用微信支付
        handleWeChatPayment() {
            this.onPay()
        },
        // 开通账号
        openAccount() {
            uni.navigateTo({ url: `/pages/feature-center/order-status-subscription?parent_name=${this.parent_name}&parent_uid=${this.parent_uid}` })
        },
        // 获取功能列表
        async getFunctionList() {
            const { data } = await featureSubscriptionApi.getFunctionList({
                student_id: this.studentInfo.student_id
            });
            data.data && data.data.forEach((ele) => {
                if (ele.code === "modules-chat-service") {
                    ele.isShow = true
                }
            })
            this.functionList = data.data;
        }

    },
};
</script>

<style lang="less" scoped>
.wrapper {
    padding: 30rpx;

    .main-body {
        background: #FFFFFF;
        border-radius: 10rpx;

        .payment-box {
            border-radius: 10rpx;
            background-image: url('@/static/images/feature-center/payment-bg.png');
            background-repeat: no-repeat;
            background-size: cover;
            padding: 50rpx 38rpx;
            padding-top: 0;
            padding-bottom: 25rpx;

            .info-text {
                display: flex;
                width: 100%;

                .info-left {
                    display: flex;
                    align-items: center;

                    .menu {
                        font-size: 36rpx;
                        font-weight: 500;
                        color: #FFFFFF;
                        margin-right: 16rpx;
                    }

                    .tags {
                        width: 100rpx;
                        height: 36rpx;
                        background: #FFE400;
                        border-radius: 18rpx 18rpx 18rpx 0rpx;
                        font-size: 20rpx;
                        font-weight: 400;
                        color: #3C83FF;
                        text-align: center;
                        line-height: 36rpx;
                    }
                }

                .info-right {
                    display: flex;
                    flex: 1;
                    justify-content: flex-end;
                    align-items: center;

                    .money {
                        font-size: 64rpx;

                        font-weight: bold;
                        color: #FFE400;
                        margin-left: 5rpx;
                    }

                    .symbol {
                        font-size: 26rpx;
                        font-weight: 400;
                        color: #FFCF0F;
                    }
                }
            }

            .info-detail {
                display: flex;
                margin-bottom: 82rpx;

                .period {
                    font-size: 20rpx;
                    font-weight: 400;
                    color: #FFFFFF;
                    opacity: 0.59;
                }

                .original-price {
                    flex: 1;
                    display: flex;
                    justify-content: flex-end;
                    font-size: 20rpx;
                    font-weight: 400;
                    color: #FFFFFF;
                    opacity: 0.52;
                    text-decoration: line-through;
                    margin-top: -20rpx;
                }
            }

            .payment-btn-box {
                width: 100%;
                margin: auto;
                display: flex;
                justify-content: center;
                margin-top: 15rpx;

                .sub-btn {
                    width: 640rpx;
                    height: 88rpx;
                    background: linear-gradient(87deg, #E5F1FF, #F7FDFF);
                    border-radius: 44rpx;
                    font-size: 24rpx;
                    font-family: PingFang SC;
                    font-weight: 400;
                    color: #3276FF;
                    text-align: center;
                    line-height: 88rpx;
                }
            }
        }
    }
}

.footer-box {
    width: 100%;
    height: 120rpx;
    position: fixed;
    bottom: 56rpx;

    .footer-btn-box {
        display: flex;
        justify-content: center;

        .footer-btn-item {
            width: 320rpx;
            height: 100rpx;
            background: #B9BFC8;
            border-radius: 10rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 36rpx;
            color: #FFFFFF;
            margin-right: 50rpx;
        }

        .footer-btn-item:last-child {
            margin-right: 0;
        }

        .payment-color {
            background: #3F8FFF;
            font-size: 36rpx;
            color: #FFFFFF;
        }
    }
}
</style>