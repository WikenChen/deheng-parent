<template>
    <!-- 列表项 -->
    <view class="list-item">
        <view class="content">
            <view class="title">{{ item.exam_name || '' }}</view>
            <view class="sub">
                <text class="date">{{ item.exam_time || '' }}</text>
                <text class="btn" v-if="item.is_analysis == 1">查看</text>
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
.list-item {
    position: relative;
    background: #ffffff;
    border-radius: 10rpx;
    overflow: hidden;
    padding: 20rpx 28rpx;

    .content {
        border-radius: 10rpx;
        background: #fff;
        padding: 20rpx;

        .title {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 28rpx;
            margin-bottom: 15rpx;
        }

        .sub {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .date {
                font-size: 20rpx;
                color: #9AA4B7;
            }

            .btn {
                width: 100rpx;
                height: 48rpx;
                line-height: 48rpx;
                text-align: center;
                border-radius: 6rpx;
                background: #42A4FF;
                color: #fff;
                font-size: 24rpx;
            }
        }
    }
}
</style>