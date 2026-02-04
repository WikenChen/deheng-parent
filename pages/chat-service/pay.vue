<template>
    <!-- 充话费 -->
    <view class="content-1">
        <view class="pay-box">
            <view class="pay-box-title">请选择充值金额</view>
            <view class="pay-list flex align-items">
                <view class="pay-item flex space-center align-items" v-for="(item, index) in payList" :key="index" :class="{ active: index == payIndex }" @click="onItemChange(index)">
                    <view class="pay-item-text flex space-center">
                        <view class="item">{{ item }}</view>
                        <text class="text">元</text>
                    </view>
                    <view class="most" v-if="index == payList.length - 1">多数家长选择</view>
                </view>
            </view>
            <view class="pay-btn" @click="jumpAgreement">立即充值</view>
        </view>
        <!-- <view class="pay-title" v-if="false">其他金额</view>
        <view class="pay-btn-wrap">
            <input class="pay-input" v-if="false" type="text" v-model="money" placeholder="请输入充值金额" />
            <view style="margin-top: 30rpx;font-size: 26rpx;padding: 10rpx;box-sizing: border-box;
			color: #ff7272;" v-if="Number(servicePay) != 0">
                注：使用视频通话功能需要每月{{ servicePay }}元服务费，服务费每自然月1号0点自动从余额中扣除。余额不足以支付服务费时将无法使用此功能，请保证余额充足。
            </view>
        </view> -->
    </view>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';
import { payMixin } from "@/plugins/mixin.js";
import utils from '@/plugins/utils.js'; // 封装的工具集

export default {
    mixins: [payMixin],
    props: {
        servicePay: [String, Number],
        config: [Object]
    },
    data() {
        return {
            desc: '',
            money: '',
            payIndex: 0,
            payList: ['100', '150', '200'],
            orderSignBase: '',
            payChange: '',
        };
    },
    watch: {},
    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },
    created() { },
    mounted() {
        // 获取服务协议
        this.getAgreement()
    },
    methods: {
        // 获取服务协议
        getAgreement() {
            commonApi.getConfigList({ name: 'recharge_service_agreement' }).then(res => {
                this.desc = res.data.data[0].value
            })
        },
        onItemChange(index) {
            this.payChange = 'active';
            this.payIndex = index;
            this.money = '';
        },

        // 跳转《亲情电话服务协议》 或者 支付
        jumpAgreement: utils.debounce(async function () {
            // console.log(this.desc, '是否有协议');
            const payObj = {
                total_fee: this.payList[this.payIndex],
                appid: this.config.appId,
                openid: this.userInfo.openid,
                remark: '话费充值',
                user_type: '2',
                order_type: '0',
                user_id: this.studentInfo.student_id,
                user_name: this.studentInfo.student_name,
            }
            uni.setStorageSync('payObj', payObj)
            // 有协议
            if (this.desc !== '') {
                uni.navigateTo({
                    url: `/pages/chat-service/service-agreement`
                });
            }
            // 没协议
            else {
                this.chatPay(payObj)
            }
        })
    },
};
</script>

<style lang="scss" scoped>
@import '~@/static/styles/sweep.scss';

.pay-box {
    width: 688rpx;
    margin-top: 25rpx;
    margin-bottom: 24rpx;
    padding: 24rpx 15rpx 29rpx;
    background-image: linear-gradient(to bottom,
            rgba(251, 207, 169, 0.6) 0%,
            rgba(234, 181, 143, 0.1) 30%,
            rgba(255, 255, 255, 0.8) 100%);
    border-radius: 10rpx;

    &-title {
        color: $default-color;
        font-size: 32rpx !important;
        letter-spacing: 2rpx;
        padding-left: 9rpx;
        margin-bottom: 69rpx;
    }
}

.pay-list {
    margin-top: 10rpx;
    justify-content: space-between;
    padding: 0 15rpx;
}

.pay-item {
    width: 198rpx;
    height: 138rpx;
    background: #f5f8fe;
    border-radius: 5px;
    border: 2rpx solid rgb(245, 248, 255);
    margin-bottom: 73rpx;
    position: relative;

    .item {
        font-size: 48rpx !important;
        line-height: normal;
    }

    &-text {
        color: $default-color;
        align-items: baseline;

        text {
            font-weight: normal;
            margin-left: 4rpx;
            font-size: 24rpx;
        }
    }

    &.active {
        border-color: rgb(41, 149, 255);
    }
}

.active {
    .pay-item-text {
        color: #007bff;
    }

    .text {
        color: #3395ff;
    }
}

.pay-title {
    font-size: 24rpx;
    color: rgb(46, 53, 64);
    margin-top: 56rpx;
    padding-left: 22rpx;
}

.pay-btn-wrap {
    margin-top: 20rpx;
    padding: 0rpx 18rpx;
}

.pay-input {
    border: none;
    padding: 0 54rpx;
    height: 74rpx;
    font-size: 28rpx;
    background-color: rgb(245, 248, 255);
    position: relative;
    border-radius: 5rpx;

    &::before {
        content: '￥';
        color: rgb(46, 53, 64);
        font-size: 28rpx;
        position: absolute;
        left: 0rpx;
        top: 0;
        width: 54rpx;
        text-align: center;
        line-height: 74rpx;
    }

    ::v-deep .input-placeholder {
        color: #a0a4a9;
        font-size: 28rpx;
    }
}

.pay-btn {
    font-size: 28rpx !important;
    width: 100%;
    border-radius: 5rpx;
    background-color: #3395ff;
    padding: 26rpx 0;
    color: white;
    text-align: center;
    color: rgb(254, 255, 255);
    letter-spacing: 2rpx;
}

.pay-disabled {
    background-color: #999 !important;
}

.service-agreement {
    color: #3395ff;
}

.most {
    background: linear-gradient(85deg, #fb6029, #fc3633);
    border-radius: 19rpx 19rpx 19rpx 0rpx;
    padding: 11rpx 15rpx 10rpx;
    position: absolute;
    left: -2rpx;
    top: -20rpx;
    font-size: 20rpx !important;
    color: #fff;
    line-height: normal;
    letter-spacing: 2rpx;
}
</style>