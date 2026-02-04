<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="transparent" title=" ">
        <image class="bg" src="/static/images/top-bg.png"></image>
        <view class="timeline">
            <view class="timeline-item">
                <view class="timeline-item-content">
                    <view class="timeline-item__title">学生: {{ pickInfo.student_name }}</view>
                    <view class="timeline-item__desc">
                        <view class="timeline-item__text">状态: {{ pickInfo.status_text }}</view>
                        <view class="timeline-item__text">进校时间: {{ pickInfo.come_time }}</view>
                        <view class="timeline-item__text">出校时间: {{ pickInfo.leave_time }}</view>
                    </view>
                </view>
                <image v-if="pickInfo.student_pic" class="timeline-item__img" :src="`data:image/jpg;base64,${pickInfo.student_pic}`"></image>
                <image v-else class="timeline-item__img" src="@/static/images/default_head.png"></image>
            </view>
            <view class="timeline-item">
                <view class="timeline-item-content">
                    <view class="timeline-item__title">接送人: {{ pickInfo.parent_name }}</view>
                    <view class="timeline-item__desc">
                        <view class="timeline-item__text">状态: {{ pickInfo.pstatus_text }}</view>
                        <view class="timeline-item__text">进校时间: {{ pickInfo.pcome_time }}</view>
                        <view class="timeline-item__text">出校时间: {{ pickInfo.pleave_time }}</view>
                    </view>
                </view>
                <image v-if="pickInfo.parent_pic" class="timeline-item__img" :src="`data:image/jpg;base64,${pickInfo.parent_pic}`"></image>
                <image v-else class="timeline-item__img" src="@/static/images/default_head.png"></image>
            </view>
        </view>
    </ui-page>
</template>

<script>
import * as pickApi from '@/plugins/api/pick.js';
export default {
    components: {},
    data() {
        return {
            options: {},
            pickInfo: {}
        };
    },

    onLoad(options) {
        this.options = options;
        this.onRefresh();
    },

    methods: {
        async onRefresh(callback) {
            try {
                const { data } = await pickApi.getHistoryDetail({ id: this.options.id });
                this.pickInfo = data.data;
                callback && callback();
            } catch (e) {
                console.error(e);
            }
        }
    }
}
</script>

<style lang="scss" scoped>
page {
    background: white;
}

.bg {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 326rpx;
    background: $app-color-primary;
}

.timeline {
    position: relative;
    padding: 50rpx;
    background: white;
    box-shadow: $app-shadow;
    width: 710rpx;
    margin: -160rpx auto 0;
    // #ifdef MP-WEIXIN
    margin: 100rpx auto 0;
    // #endif
    border-radius: 8rpx;

    &-item {
        display: flex;
        align-items: flex-start;
        margin-bottom: 80rpx;
        position: relative;

        &::before {
            content: '';
            width: 28rpx;
            height: 28rpx;
            border-radius: 50%;
            flex-shrink: 0;
            border: 4rpx solid #b4d3ff;
            background: $app-color-primary;
        }

        &::after {
            content: '';
            position: absolute;
            top: 60rpx;
            left: 16rpx;
            height: 100%;
            width: 2rpx;
            border-radius: 2rpx;
            background: $app-color-primary;
        }

        &:last-child {
            margin-bottom: 0;

            &::after {
                display: none;
            }
        }

        &-content {
            margin-top: -6rpx;
            flex-grow: 1;
            padding: 0 20rpx;
        }

        &__title {
            font-size: 28rpx;
            color: #333;
            margin-bottom: 26rpx;
        }

        &__desc {
            color: #aaa;
            font-size: 24rpx;
        }

        &__img {
            width: 150rpx;
            height: 150rpx;
            border-radius: 20rpx;
            background-color: $app-bg-color;
        }
    }
}
</style>
