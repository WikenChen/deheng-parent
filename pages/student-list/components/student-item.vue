<template>
    <!-- 学生列表项 -->
    <view class="list-item" @click="onClick">
        <image class="list-item-left" mode="aspectFit" :src="item.student_photo.file_path || '/static/images/default_head.png'"></image>
        <view class="list-item-right">
            <view class="list-item-row">
                <text class="list-item-label">姓名：</text>
                <text class="list-item-value">{{ item.student_name }}</text>
            </view>
            <view class="list-item-row">
                <text class="list-item-label">学校：</text>
                <text class="list-item-value">{{ item.com_name }}</text>
            </view>
            <view class="list-item-row">
                <text class="list-item-label">班级：</text>
                <text class="list-item-value">{{ item.grade_name }}{{ item.class_name }}</text>
            </view>
        </view>
        <view style="display: flex;align-items: center;justify-content: space-around;line-height: 1px!important;" class="app-btn app-btn--circle app-btn--primary app-btn--small">选择</view>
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
        onClick() {
            this.$emit('item-click', this.item);
        }
    }
}
</script>

<style lang="scss" scoped>
.list-item {
    display: flex;
    align-items: center;
    border-radius: 10rpx;
    padding: 48rpx 28rpx;
    margin-bottom: 20rpx;
    background-color: white;
    position: relative;
    &:last-of-type {
        margin-bottom: 0;
    }

    &-left {
        width: 118rpx;
        height: 118rpx;
        border-radius: 50%;
        margin-right: 38rpx;
        background: #f4f4f4;
    }

    &-row {
        &:not(:last-child) {
            margin-bottom: 10rpx;
        }
    }

    &-label,
    &-value {
        font-size: 28rpx;
        font-family: Source Han Sans CN;
        font-weight: 400;
        color: #3b404d;
    }

    .app-btn {
        position: absolute;
        right: 30rpx;
        top: 30rpx;
        padding: 0 30rpx;
    }
}
</style>