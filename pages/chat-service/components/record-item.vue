<template>
    <view class="list-item">
        <view class="list-item-content">
            <view class="list-item-top">
                <view class="list-item__duration">{{ item.type == 1 ? '通话时长' : '留言条数' }}</view>
                <view class="list-item__word"></view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">{{ item.type == 1 ? '购买时长' : '购买条数' }}</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">
                    <text v-if="item.buy_number != -1">{{ item.buy_number }}{{ item.type == 1 ? '分钟' : '条' }}</text>
                    <text v-else>不限量</text>
                </view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">{{ item.type == 1 ? '剩余时长' : '剩余条数' }}</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">
                    <text v-if="item.surplus_number != -1">{{ item.surplus_number }}{{ item.type == 1 ? '分钟' : '条' }}</text>
                    <text v-else>不限量</text>
                </view>
            </view>
            <view class="list-item__text">
                <view class="list-item__label">有效期</view>
                <view class="list-item__m">：</view>
                <view class="list-item__value">{{ item.end_time || '--' }}</view>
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

.list-item-top {
    padding: 0;
    border-bottom: none;
}
</style>