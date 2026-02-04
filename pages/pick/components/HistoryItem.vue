<template>
    <view class="history-item" @click="onItemClick">
        <view class="history-item-top">{{value.track_date||'--'}}</view>
        <view class="history-item-bottom">
            <view class="history-item-bottom">
                <view style="margin-right:18rpx">到校时间:</view>
                <view class="history-item-bottom-time">{{value.format_come_time||'--'}}</view>
            </view>
            <view class="history-item-bottom">
                <view style="margin-right:18rpx">离校时间:</view>
                <view class="history-item-bottom-time">{{value.format_leave_time||'--'}}</view>
            </view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        value: {
            type: Object,
            default: () => ({})
        }
    },

    data() {
        return {}
    },

    methods: {
        onItemClick() {
            this.$emit('on-click', this.value);
        }
    }
}
</script>

<style lang="scss" scoped>
.history-item {
    width: 100%;
    background-color: #fff;
    border-radius: 10rpx;
    padding: 32rpx 52rpx 32rpx 42rpx;
    margin-bottom: 24rpx;
    color: #31363c;
    font-size: 24rpx;
    &-top {
        margin-bottom: 38rpx;
    }
    &-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        &-time {
            font-size: 32rpx;
            font-weight: 700;
        }
    }
}
</style>
