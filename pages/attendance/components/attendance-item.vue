<template>
    <view class="attendance-item">
        <view class="attendance-item-column" style="margin-bottom:18rpx">
            <view class="attendance-item-column-left">进出状态:</view>
            <view>{{text[activeName][item.type]}}</view>
        </view>
        <view class="attendance-item-column">
            <view class="attendance-item-column-left">进出时间:</view>
            <view>{{item.face_time}}</view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        item: {
            type: Object,
            default: () => ({})
        },
        activeName: {
            type: [String, Number],
            default: 0
        }
    },
    data() {
        return {
            text: [
                { 1: '进入宿舍', 2: '离开宿舍' },
                { 1: '进入学校', 2: '离开学校' }
            ]
        }
    }
}
</script>

<style lang="scss" scoped>
.attendance-item {
    width: 100%;
    padding: 20rpx 34rpx;
    background-color: #fff;
    border-radius: 10rpx;
    margin-bottom: 24rpx;
    &-column {
        display: flex;
        align-items: center;
        font-size: 28rpx;
        color: #252d34;
        &-left {
            color: #808a93;
            margin-right: 18rpx;
        }
    }
    &:last-of-type {
        margin-bottom: 0;
    }
}
</style>