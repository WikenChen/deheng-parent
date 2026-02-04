<template>
    <view class="wrapper">
        <view class="header-top">
            <image class="pay-icon" src="@/static/images/feature-center/pay_complete.png" mode="widthFix"></image>
            <view class="pay-price"><text>￥</text>{{ price }}</view>
            <view class="pay-tip">支付成功</view>
        </view>
        <view class="pay-btn" @click="goPage">下一步</view>
    </view>
</template>

<script>
export default {
    components: {
    },
    data() {
        return {
            price: 0,
            payInfo: {}
        }
    },

    onLoad(options) {
        this.payInfo = uni.getStorageSync('payInfo');
        this.price = parseFloat(this.payInfo.total_fee).toFixed(2);
    },

    methods: {
        goPage() {
            // 跳到协议页面
            uni.reLaunch({
                url: this.$path.voiceCallInstructions
            });
        }
    }
}
</script>

<style lang="scss" scoped>
.wrapper {
    height: 100vh;
    background-color: white;
    text-align: center;
    padding: 0 28rpx;

    .header-top {
        padding-top: 100rpx;
    }

    .pay-icon {
        width: 118rpx;
        margin-bottom: 36rpx;
    }

    .pay-title {
        font-size: 32rpx;
        color: #434343;
    }

    .pay-price {
        font-size: 68rpx;
        color: #434343;
        margin-bottom: 10rpx;
        transform: translateX(-40rpx);
        line-height: 1;

        text {
            font-size: 56rpx;
        }
    }

    .pay-tip {
        font-size: 32rpx;
        color: #3395FF;
    }

    .pay-btn {
        width: 660rpx;
        line-height: 80rpx;
        text-align: center;
        color: white;
        font-size: 32rpx;
        background-color: #3395FF;
        border-radius: 10rpx;
        margin: auto;
        margin-top: 140rpx;
    }
}
</style>
