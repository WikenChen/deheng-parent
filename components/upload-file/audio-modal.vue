<template>
    <view>
        <view @tap.stop="onOpen">
            <slot></slot>
        </view>
        <uni-popup ref="popup" type="bottom" @change="handlePopupChange">
            <view class="audio-wrap">
                <view class="top">
                    <image src="./image/audio-img.png" class="img"></image>
                    <view class="time">{{ formatTime(duration) }}</view>
                    <view class="txt">录音时长</view>
                </view>
                <view class="bottom">
                    <view class="re-start item" @click="handleRestart()">
                        <image :src="current === 'close' ? audioRestartDisabled : audioRestart" class="s-img"></image>
                        <view class="text">重录</view>
                    </view>
                    <view class="switch item" @click="handleSwitch">
                        <image :src="current === 'close' ? audioStart : audioSubmit" class="b-img"></image>
                        <view class="text">{{ current === 'open' ? '提交' : '开始录音' }}</view>
                    </view>
                    <!-- <view class="submit item" @click="handleSubmit">
                        <image :src="require(`./image/audio-${current === 'close' ? 'submit-disabled' : 'submit'}.png`)" class="s-img"></image>
                        <view class="text">提交</view>
                    </view> -->
                    <view class="s-img"></view>
                </view>
            </view>
        </uni-popup>
    </view>
</template>

<script>
import audioStart from './image/audio-start.png';
import audioSubmit from './image/audio-submit.png';
import audioRestartDisabled from './image/audio-restart-disabled.png';
import audioRestart from './image/audio-restart.png';
export default {
    props: {
        // 最大录音时长(秒)
        maxDuration: {
            type: Number,
            default: 60 * 5
        },
        // 录音格式
        format: {
            type: String,
            default: 'mp3'
        }
    },

    data() {
        return {
            current: 'close',
            timer: null,
            duration: 0,

            recorderManager: null, // 录音管理器
            startTime: 0, // 录音开始时间戳
            isSubmit: false,

            audioRestartDisabled,
            audioRestart,
            audioStart,
            audioSubmit
        }
    },
    mounted() { },

    // 页面卸载时清理
    beforeDestroy() {
        this.destroyRecorder();
    },

    methods: {
        // 关闭弹窗监听
        handlePopupChange(e) {
            if (!e.show) {
                this.destroyRecorder();
            }
        },
        // 打开弹窗
        onOpen() {
            this.resetState();
            this.$refs.popup.open();
        },
        //重置
        resetState() {
            this.current = 'close';
            this.duration = 0;
            this.startTime = 0;
            this.clearTimer();
        },
        // 清除定时器
        clearTimer() {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = null;
            }
        },
        // 清除录音
        destroyRecorder() {
            this.clearTimer();
            if (this.recorderManager) {
                if (this.current === 'open') {
                    this.recorderManager.stop();
                }
                this.recorderManager = null;
            }
            this.resetState();
        },
        // 重录
        handleRestart() {
            if (this.current === 'close') return;

            // 停止当前录音
            this.stopFn();
            // 重新开始录音
            setTimeout(() => {
                this.startFn();
            }, 100);
        },

        // 切换录音状态
        async handleSwitch() {
            if (this.current === 'open') {
                this.handleSubmit();
            } else {
                // 开始/继续录音
                await this.startFn();
            }
        },

        // 开始录音
        async startFn() {
            if (this.current === 'open') return;
            this.duration = 0;
            // 初始化录音管理器
            this.recorderManager = uni.getRecorderManager();

            // 监听录音停止
            this.recorderManager.onStop((res) => {
                if (!res.tempFilePath) {
                    uni.showToast({ title: '录音文件生成失败', icon: 'none' });
                    this.resetState();
                    return;
                }
                // 通知父组件提交
                if (this.isSubmit) {
                    this.$emit('handleSubmit', {
                        duration: this.duration,
                        file_path: res.tempFilePath,
                        format: this.format
                    }, () => {
                        this.destroyRecorder();
                        this.$refs.popup.close();
                    });
                }
                this.isSubmit = false; // 重置标识
            });

            // 监听录音错误
            this.recorderManager.onError((err) => {
                console.error('录音错误:', err);
                uni.showToast({
                    title: `录音失败: ${err.errMsg || '系统异常'}`,
                    icon: 'none'
                });
                this.destroyRecorder();
            });

            // 配置录音参数
            const options = {
                duration: (this.maxDuration + 5) * 1000, // 最大时长(毫秒) ，+5秒延长录制，以setInterval时长为准
                sampleRate: 44100,
                numberOfChannels: 1,
                encodeBitRate: 192000,
                format: this.format
            }

            // 开始录音
            try {
                this.recorderManager.start(options);
                this.current = 'open';
                this.startTime = Date.now(); // 记录开始时间戳
                // 启动精准计时
                this.timer = setInterval(() => {
                    this.calcDuration();
                    // 达到最大时长自动停止
                    if (this.duration >= this.maxDuration) {
                        this.handleSubmit();
                    }
                }, 1000);
            } catch (err) {
                uni.showToast({ title: '录音启动失败', icon: 'none' });
                this.destroyRecorder();
            }
        },
        // 精准计算录音时长
        calcDuration() {
            if (!this.startTime) return;
            const now = Date.now();
            this.duration = Math.floor((now - this.startTime) / 1000);
        },

        // 停止录音并重置
        stopFn() {
            this.clearTimer();
            if (this.current === 'open' && this.recorderManager) {
                this.recorderManager.stop();
            }
            this.current = 'close';
        },

        // 提交录音
        handleSubmit() {
            if (this.duration < 1) {
                uni.showToast({ title: '录音时长太短', icon: 'none' });
                return;
            }
            this.isSubmit = true;
            this.stopFn();
        },

        // 格式化时间（秒转 分:秒）
        formatTime(seconds) {
            const min = Math.floor(seconds / 60);
            const sec = Math.floor(seconds % 60);
            return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
        },
    }
}
</script>

<style lang="scss" scoped>
.audio-wrap {
    height: 750rpx;
    background-color: #fff;
    border-radius: 20rpx 20rpx 0 0;

    .top {
        text-align: center;
        margin: 0 auto;
        color: #1E2025;
    }

    .img {
        width: 278rpx;
        height: 278rpx;
        margin: 0 auto;
        display: block;
        padding-top: 40rpx;
    }

    .time {
        font-size: 36rpx !important;
        font-weight: 600;
    }

    .bottom {
        position: absolute;
        bottom: 30rpx;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 530rpx;
        margin: 0 auto;
        color: #1E2025;

        .s-img {
            width: 86rpx;
            height: 86rpx;
        }

        .b-img {
            width: 136rpx;
            height: 136rpx;
        }

        .item {
            text-align: center;
            line-height: 1;
        }
    }
}
</style>
