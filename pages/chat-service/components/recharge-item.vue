<template>
    <view class="list-item">
        <view class="list-item-top">
            <text class="list-item-top__title">订单号：{{ item.order_sn }}</text>
        </view>
        <view class="list-item-content">
            <view class="list-item__text">
                <view class="list-item__label">姓名</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.user_name || '--' }}</view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">充值金额</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.total_fee || '0.00' }} 元</view>
            </view>
            <view class="list-item__text" v-if="item.pay_status_text">
                <view class="list-item__label">支付状态</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.pay_status_text || '--' }}</view>
            </view>
            <view class="list-item__text" v-if="item.pay_time">
                <view class="list-item__label">充值时间</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.pay_time || '--' }}</view>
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
    }
}
</script>

<style lang="scss" scoped>
@import '../style/chat-service.scss';
</style>
