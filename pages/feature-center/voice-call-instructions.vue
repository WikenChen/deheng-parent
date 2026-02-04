<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="亲情电话功能说明">
        <view class="main-body">
            <view class="feature-concent">
                <view class="feature-title">
                    一、功能介绍
                </view>
                <view class="feature-text">
                    亲情电话旨在方便学生、家长之间的沟通。增强家长与孩子之间的亲密度，同时也可以帮助家长了解孩子在学校的动态。
                </view>
            </view>
            <view class="feature-concent">
                <view class="feature-title">
                    二、使用介绍
                </view>
                <view class="feature-text">
                    首先需要您授权校园电话机和添加提醒功能。授权完成后，您将可以接收来自亲情电话呼叫响铃提醒。为了保障您的日常正常使用，您可以根据可用余额情况决定是否需要充值。
                </view>
            </view>
        </view>
        <view class="footer-box">
            <view class="footer-btn" @click="nextStep">下一步</view>
        </view>
    </ui-page>
</template>

<script>


export default {
    data() {
        return {

        };
    },
    components: {
    },
    computed: {

    },
    onLoad(options) {

    },

    mounted() {

    },
    methods: {
        nextStep() {
            uni.redirectTo({ url: this.$path.chatServiceIndex })
        }

    }

}
</script>
<style lang="scss" scoped>
.main-body {
    width: 100%;
    padding-top: 36rpx;
    padding-left: 46rpx;
    padding-right: 46rpx;
    overflow: scroll;
    padding-top: 0;
    display: flex;
    flex-direction: column;
    margin-bottom: 88rpx;

    .title {
        font-size: 36rpx;
        font-weight: 500;
        color: #282828;
        text-align: center;
    }

    .feature-concent {
        display: flex;
        width: 100%;
        margin-top: 68rpx;
        flex-direction: column;

        .feature-title {
            font-size: 32rpx;
            font-weight: 500;
            color: #282828;
        }

        .feature-text {
            font-size: 28rpx;
            font-weight: 400;
            color: #282828;
            margin-top: 32rpx;
        }
    }
}

.footer-box {
    width: 100%;
    display: flex;
    justify-content: center;
    height: 88rpx;
    background: #ffffff;

    .footer-btn {
        width: 690rpx;
        height: 88rpx;
        background: #3f8fff;
        border-radius: 10rpx;
        font-size: 32rpx;
        font-family: PingFang SC;
        font-weight: 500;
        color: #ffffff;
        line-height: 88rpx;
        text-align: center;
    }
}
</style>