<template>
    <view class="ui-progress">
        <!-- 输入框示例 -->
        <uni-popup :is-mask-click="false" ref="inputDialog" type="dialog" :maskClick="false">
            <view class="progress-box">
                <view class="progress-box-text">
                    正在上传,请耐心等待...
                    <img v-if="showCancel" @click.stop="handleCancel" class="icon" src="/static/images/icons/close.png" alt="">
                </view>
                <progress font-size="24rpx" :percent="percent" show-info stroke-width="5" backgroundColor="#fff" activeColor="#62C170" />
            </view>
        </uni-popup>
    </view>
</template>

<script>
export default {
    data() {
        return {
        }
    },
    props: {
        percent: {
            type: Number,
            default: 0
        },
        showCancel: {
            type: Boolean,
            default: false
        },
    },
    methods: {
        //打开遮罩层
        openDialog() {
            this.$refs.inputDialog.open()
        },
        //关闭遮罩层
        closeDialog() {
            this.$refs.inputDialog.close()
        },
        handleCancel() {
            uni.showModal({
                title: '确认操作',
                content: '正在上传中，是否中断？',
                success: (res) => {
                    if (res.confirm) {
                        this.closeDialog();
                        this.$emit('handleCancel');
                    }
                },
                fail: () => {
                    // 调用失败时默认视为取消
                    resolve(false);
                }
            });
        },
    },
}
</script>

<style lang="less" scoped>
.mask-wrap {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    background-color: transparent;
    z-index: 510;
}

.progress-box {
    display: flex;
    flex-direction: column;
    width: 500rpx;
    background-color: rgba(0, 0, 0, 0.9);
    border-radius: 10rpx;
    align-items: center;
    padding: 30rpx 34rpx;
    justify-content: center;
    position: relative;
    z-index: 520;

    progress {
        width: 100%;
        margin-top: 50rpx;
        color: #fff;
    }

    &-text {
        color: #fff;
        font-size: 28rpx;

        .icon {
            position: absolute;
            right: 0;
            top: 0;
            width: 45rpx;
            height: 45rpx;
        }
    }
}
</style>