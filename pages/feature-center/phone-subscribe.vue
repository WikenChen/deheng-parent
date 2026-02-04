<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="功能中心">
        <view class="wrapper">
            <view class="main-body">
                <view class="package-details">
                    <view class="detail-item">
                        <view class="icon-img">
                            <img src="@/static/images/feature-center/voice-call-icon1.png" alt="">
                        </view>
                        <view class="info">
                            <view class="title">实时沟通</view>
                            <view class="tips">家长和学生可以实时语音通话，方便快捷地沟通交流。无需等待短信回复，有效节省时间。</view>
                        </view>
                    </view>
                    <view class="detail-item">
                        <view class="icon-img">
                            <img src="@/static/images/feature-center/voice-call-icon3.png" alt="">
                        </view>
                        <view class="info">
                            <view class="title">紧急情况</view>
                            <view class="tips">发生紧急情况时，可语音通话与家长迅速联系，实时的解决紧急事务。</view>
                        </view>
                    </view>
                    <view class="detail-item">
                        <view class="icon-img">
                            <img src="@/static/images/feature-center/voice-call-icon2.png" alt="">
                        </view>
                        <view class="info">
                            <view class="title">安全可靠</view>
                            <view class="tips">亲情通话功能，确保通信过程中的隐私和数据保护，通信内容不会被泄露。</view>
                        </view>
                    </view>
                </view>
                <view class="bgc"></view>
                <view class="payment-box">
                    <view class="info-text">
                        <view class="info-left">
                            <view class="menu">{{ featureInfo.module_name }}</view>
                            <view class="tags">今日特惠</view>
                        </view>
                        <view class="info-right">
                            <!-- <view class="symbol">¥</view>
                            <view class="money">{{featureInfo.current_price}}</view> -->
                        </view>

                    </view>
                    <view class="info-detail">
                        <view class="period">使用有效期1年</view>
                        <!-- <view class="original-price">原价:{{featureInfo.original_price}}</view> -->
                    </view>
                    <view class="mlm-copy">已有{{ featureInfo.open_num }}位家长开通</view>
                    <view class="payment-btn-box">
                        <view class="sub-btn" @click="onPay">
                            去支付开通
                        </view>
                    </view>
                </view>
                <view class="bgc"></view>
                <swiper class="swiper-box" @change="changeDot" style="height: 118rpx;" autoplay :interval="3000" circular>
                    <swiper-item v-for="(page, num) in pageCount" :key="num">
                        <view class="swiper-menu">
                            <view v-for="(item, index) in navList[num]" :key="index" class="swiper-menu-item">
                                <view class="swiper-menu-item-img">
                                    <img :src="item.parent_avatar" alt="">
                                </view>
                                <text class="swiper-menu-item-text">{{ item.parent_name }} 已开通</text>
                            </view>
                        </view>
                    </swiper-item>
                </swiper>
            </view>
        </view>
    </ui-page>
</template>

<script>
import * as featureSubscriptionApi from '@/plugins/api/featureSubscription.js';
import * as commonApi from '@/plugins/api/common.js';
export default {

    data() {
        return {
            current: 0,
            dotsStyles: {
                selectedBackgroundColor: '#3395FF',
                backgroundColor: '#C5C5C5'
            },
            info: [],
            pageCount: 0,
            navList: [],
            featureInfo: {},
            menuCode: "",
        };
    },

    mounted() {
        this.getParentVolteInfo()

    },
    onLoad(options) {
        this.menuCode = options.menuCode
    },
    computed: {
        studentInfo() {
            return this.$store.getters.studentInfo;
        },
        userInfo() {
            return this.$store.getters.userInfo;
        },
    },

    methods: {
        async onPay() {
            let that = this
            const res = await featureSubscriptionApi.generateOrderNumber({
                student_id: this.studentInfo.student_id,
                module_code: this.menuCode,
                order_source: 5,
                openid: this.userInfo.openid,
            });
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
        changeDot(e) {
            this.current = e.detail.current;
        },
        getSwiperList(data) {
            this.pageCount = Math.ceil(data.length / 2);
            for (let i = 0; i < this.pageCount; i++) {
                const items = data.splice(0, 2).map(item => {
                    const parent_name = item.parent_name;
                    let encryptedName = '';
                    if (parent_name.length <= 2) {
                        encryptedName = parent_name[0] + '**';
                    } else {
                        encryptedName = parent_name.slice(0, 1) + '*'.repeat(parent_name.length - 2) + parent_name.slice(-1);
                    }
                    return {
                        ...item,
                        parent_name: encryptedName
                    };
                });

                this.navList.push(items);
                this.info.push({});
            }
        },
        async getParentVolteInfo() {
            const res = await featureSubscriptionApi.getVoiceInformation({
                student_id: this.studentInfo.student_id,
                code: this.menuCode
            })
            this.featureInfo = res.data.data
            this.getSwiperList(res.data.data.parent_list)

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

        .package-details {
            display: flex;
            flex-direction: column;

            .detail-item {
                width: 100%;
                border-bottom: 1px solid #EEEEEE;
                display: flex;
                align-items: center;
                padding: 42rpx;

                .icon-img {
                    img {
                        width: 100rpx;
                        height: 100rpx;
                    }
                }

                .info {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    margin-left: 20rpx;

                    .title {
                        font-size: 32rpx;
                        font-weight: 500;
                        color: #252D34;
                    }

                    .tips {
                        font-size: 24rpx;
                        font-family: PingFang SC;
                        font-weight: 400;
                        color: #9EA6AD;
                    }
                }
            }

            .detail-item:last-child {
                border: none;
            }
        }

        .payment-box {
            // height: 330rpx;
            border-radius: 10rpx;
            background-image: url('@/static/images/feature-center/payment-bg.png');
            background-repeat: no-repeat;
            background-size: cover;
            padding: 50rpx 38rpx;
            padding-top: 0;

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

            .mlm-copy {
                font-size: 20rpx;
                font-weight: 400;
                color: #FFFFFF;
                text-align: center;
                margin-top: 40rpx;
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
                    background: linear-gradient(182deg, #D4E8FF, #FCFCFC);
                    box-shadow: 0rpx 9rpx 16rpx 0rpx rgba(71, 99, 160, 0.35);
                    border-radius: 44rpx;
                    font-size: 36rpx;
                    font-weight: 500;
                    color: #3276FF;
                    line-height: 88rpx;
                    text-align: center;
                }
            }
        }
    }
}

.bgc {
    width: 100%;
    height: 24rpx;
    background: #f6f6f6;
}

.swiper-box {
    .swiper-menu {
        display: flex;
        height: 100%;

        .swiper-menu-item {
            flex: 1;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;

            .swiper-menu-item-text {
                font-size: 28rpx;
                color: #2E3540;
            }

            .swiper-menu-item-img {
                width: 64rpx;
                height: 64rpx;
                border-radius: 50%;
                overflow: hidden;
                margin-right: 5rpx;

                img {
                    width: 100%;
                    height: 100%;
                }
            }
        }
    }
}
</style>