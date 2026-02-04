<template>
    <!-- 充话费 -->
    <view v-if="payList.length > 0">
        <view class="package-optional-title">可选套餐</view>
        <view class="package-optional">
            <view class="package-optional-list" v-for="(item, index) in payList" :index="index" :key="index">
                <view class="name"> {{ item.name }}</view>
                <view class="details">通话时长：{{ item.duration == -1 ? '不限时长' : item.duration + '分钟' }}</view>
                <view class="details">留言数量：{{ item.number == -1 ? '不限量' : item.number + '条' }}</view>
                <view class="details">有效期限：{{ item.month }}个月</view>
                <view class="details">套餐说明：{{ item.remark }}</view>
                <view class="package-optional-position price">￥<text>{{ item.price }}</text>元</view>
                <!-- #ifndef APP-PLUS -->
                <view class="package-optional-position pay" @click="jumpAgreement(index)">订阅</view>
                <!-- #endif -->
            </view>
        </view>
    </view>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';
import * as chatApi from '@/plugins/api/chatService.js';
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
            payList: [],
            activePrice: 300,
            activeMonth: 36,
            orderSignBase: '',
            payChange: '',
        };
    },
    computed: {
        remark() {
            if (this.payList.length > 0 && this.payList[this.payIndex].remark) {
                return this.payList[this.payIndex].remark;
            } else {
                return '套餐期间不限制视频/语音通话次数和留言数量。';
            }
        },
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            let studentInfo = uni.getStorageSync('studentInfo')
            const options = uni.getLaunchOptionsSync();
            return !options.query.sweep_code ? this.$store.getters.studentInfo : studentInfo;
        }
    },
    created() {
        this.getAgreement()
        this.getCallPackage()
    },
    methods: {
        // 获取服务协议
        getAgreement() {
            // let obj = {
            //     name: 'recharge_service_agreement'
            // }
            // if (this.$route.query.sweep_code) {
            //     obj = {
            //         ...obj,
            //         student_id: this.studentInfo.student_id
            //     }
            // }
            commonApi.getConfigList({
                name: 'recharge_service_agreement'
            }).then(res => {
                this.desc = res.data.data[0].value
            })
        },
        // 获取套餐
        getCallPackage() {
            chatApi.getCallPackage({ student_id: this.studentInfo.student_id }).then(res => {
                this.payList = res.data.data
            })
        },
        onItemChange(index) {
            this.payChange = 'active';
            this.payIndex = index;
            this.activePrice = this.payList[this.payIndex].price;
            this.activeMonth = this.payList[this.payIndex].month
            this.money = '';
        },
        // 跳转《亲情电话服务协议》 或者 支付
        jumpAgreement: utils.debounce(function (index) {
            this.payIndex = index
            const payObj = {
                total_fee: this.payList[this.payIndex].price,
                appid: this.config.appId,
                openid: this.userInfo.openid,
                remark: '开通套餐',
                user_type: '2',
                order_type: '2',
                user_id: this.studentInfo.student_id,
                user_name: this.studentInfo.student_name,
            }
            uni.setStorageSync('payObj', payObj)
            // 有协议
            if (this.desc !== '') {
                const options = uni.getLaunchOptionsSync();
                let query = new URLSearchParams(options.query).toString();
                uni.navigateTo({
                    url: query != '' ? this.$path.chatServiceAgreement + `?${query}` : this.$path.chatServiceAgreement
                });
            }
            // 没协议
            else {
                this.chatPay(payObj)
            }
        }),
        successBuy() {
            this.$emit('successBuy')
        }
    },
};
</script>

<style lang="scss" scoped>
@import '~@/static/styles/sweep.scss';

.pay-item {
    border-radius: 5rpx;
    position: relative;
    text-align: center;
    color: rgb(51, 149, 255);
    background-color: rgb(245, 248, 255);
    border: 2rpx solid rgb(245, 248, 255);
    padding: 10rpx 20rpx;
    margin: 10rpx;

    &-text {
        font-size: 30rpx;
        font-family: DIN;

        // font-weight: bold;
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

.pay-title {
    font-size: 24rpx;
    color: rgb(46, 53, 64);
    margin-top: 36rpx;
    padding-left: 22rpx;
}

.pay-btn-wrap {
    margin-top: 20rpx;
    padding: 0rpx 18rpx;
}

.pay-explain {
    border: none;
    padding: 0 54rpx;
    // height: 74rpx;
    font-size: 28rpx;
    background-color: #fbfbfb;
    position: relative;
    border-radius: 5rpx;
    margin-top: 30rpx;
    font-size: 26rpx;
    padding: 10rpx;
    box-sizing: border-box;
    color: #7f7f7f;
    // &::before {
    //     content: '￥';
    //     color: rgb(46, 53, 64);
    //     font-size: 28rpx;
    //     position: absolute;
    //     left: 0rpx;
    //     top: 0;
    //     width: 54rpx;
    //     text-align: center;
    //     line-height: 74rpx;
    //     font-family: DIN;
    // }

    // /deep/ .input-placeholder {
    //     color: #a0a4a9;
    //     font-size: 28rpx;
    // }
}

.pay-btn {
    font-size: 28rpx;
    width: 100%;
    border-radius: 5rpx;
    line-height: 80rpx;
    background-color: #3395ff;
    color: white;
    text-align: center;
    color: rgb(254, 255, 255);
    margin-top: 90rpx;
}

.pay-disabled {
    background-color: #999 !important;
}

.service-agreement {
    color: #3395ff;
}

.package-optional-title {
    font-size: 32rpx !important;
    padding-left: 17rpx;
    margin-top: 47rpx;
    margin-bottom: 25rpx;
}

.package-optional {
    &-list {
        position: relative;
        width: 690rpx;
        background: #ffffff;
        box-shadow: 0px 0px 13rpx 0px rgba(229, 229, 229, 0.61);
        border-radius: 10rpx;
        padding: 28rpx 20rpx 80rpx 33rpx;
        margin-bottom: 26rpx;

        &:last-of-type {
            margin-bottom: 0;
        }

        .name {
            color: $default-color;
            font-size: 32rpx !important;
            line-height: normal;
            margin-bottom: 36rpx;
        }

        .details {
            line-height: normal;
            color: #6a7177;
            font-size: 24rpx !important;
            margin-bottom: 17rpx;

            &:last-of-type {
                margin-bottom: 0;
            }
        }
    }

    &-position {
        position: absolute;
    }

    .price {
        right: 29rpx;
        top: 26rpx;
        color: #ff4800;
        font-size: 24rpx !important;
        line-height: normal;

        text {
            font-size: 40rpx !important;
        }
    }

    .pay {
        right: 20rpx;
        bottom: 20rpx;
        width: 138rpx;
        height: 56rpx;
        line-height: 56rpx;
        background: #5dc970;
        border-radius: 28rpx;
        text-align: center;
        color: #fff;
        font-size: 28rpx !important;
    }
}
</style>