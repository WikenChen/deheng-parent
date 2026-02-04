<template>
    <view class="list-item">
        <view class="top">
            <view class="feature-name">{{item.module_name}}</view>
            <view class="feature-price" :style="{color: item.pay_status === 0 ? '#ff4242' : '#4B525D'}">
                <text style="font-size:26rpx">¥</text>
                <text style="margin-left:6rpx">{{ item.total_fee_yuan }}</text>
            </view>
        </view>
        <view class="bottom">
            <view class="left">{{item.create_time}}</view>
            <view class="right">
                <view class="status-box">
                    <text class="status-text" v-if="item.pay_status!=0">{{item.pay_status_txt}}</text>
                    <text class="red" v-if="item.pay_status===0" @click="onPay(item)">{{item.pay_status_txt}}</text>
                </view>
            </view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        item: {
            type: Object,
            default: () => ({})
        }
    },
    methods: {
        onPay(data) {
            this.$emit('onPay', data)
        },
    },
}
</script>

<style lang="scss" scoped>
.list-item {
    position: relative;
    background: #FFFFFF;
    border-radius: 10rpx;
    overflow: hidden;
    margin-bottom: 24rpx;
    .top {
        display: flex;
        padding-top: 40rpx;
        padding-left: 37rpx;
        padding-right: 37rpx;
        margin-bottom: 36rpx;
        .feature-name {
            font-size: 32rpx;
            font-weight: bold;
            color: #4B525D;
        }
        .feature-price {
            font-size: 36rpx;
            font-weight: 500;
            color: #4B525D;
            flex: 1;
            display: flex;
            justify-content: flex-end;
            align-items: center;
        }
    }
    .bottom {
        display: flex;
        padding-left: 37rpx;
        padding-right: 37rpx;
        padding-bottom: 47rpx;
        .left {
            font-size: 24rpx;
            font-weight: 400;
            color: #A1A5AC;
        }
        .right {
            flex: 1;
            display: flex;
            justify-content: flex-end;
            .status-box {
                display: flex;
                .status-text {
                    font-size: 24rpx;
                    font-weight: 400;
                    color: #A1A5AC;
                }
                .red {
                    width: 130rpx;
                    height: 52rpx;
                    background: #FF4242;
                    font-size: 24rpx;
                    color: #FFFFFF;
                    text-align: center;
                    line-height: 52rpx;
                }
            }
        }
    }
}
</style>
