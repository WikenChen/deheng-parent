<template>
    <ui-page navStyle="dark" backgroundColor="#3395ff" color="#fff" pageType="ui-page" title="签名">
        <view class="sign">
            <view class="sign-text">签名：</view>
            <canvas class="signCanvas" canvas-id="mycanvas" disable-scroll="true" @touchstart="moveStart" @touchmove="moveMove" @touchend="moveEnd" @touchcancel="moveCancel" @longtap="moveLongTap">
            </canvas>
            <view class="footer">
                <view class="footer-item" @click="clearSign">清除</view>
                <view class="footer-item" @click="historySign">使用上一次签名</view>
                <view class="footer-item footer-primary" @click="confirmSign">确定</view>
            </view>
        </view>
    </ui-page>
</template>

<script>
import { eventCananeMixin } from '@/plugins/mixin.js';
import {
    pathToBase64,
    base64ToPath
} from '@/plugins/image-tools.js';

let ctx = null;
let touchs = [];
let historyTouchs = [];
let canvasw = 0;
let canvash = 0;

export default {
    mixins: [eventCananeMixin],
    props: {
        historyUrl: {
            type: String,
            default: ''
        },
        type: {
            type: String,
            default: 'base64'
        }
    },
    data() {
        return {
            isSig: false, // 是否签名
            cWidth: canvasw,
            cHeight: canvash
        };
    },
    mounted() {
        const select = uni.createSelectorQuery().in(this);
        const canvasRef = select.select('.signCanvas');
        canvasRef.fields({
            size: true,
        }, (data) => {
            canvasw = data.width;
            canvash = data.height;
            ctx = uni.createCanvasContext('mycanvas', this);
            ctx.setFillStyle('#FFFFFF');
            ctx.fillRect(0, 0, canvasw, canvash);
            ctx.draw();
            ctx.setLineCap('round');
            ctx.setLineJoin('round');
            ctx.setLineWidth(3);
        }).exec();
    },
    methods: {
        historySign() {
            // 路径签名，拿本地数据
            const localTouchs = uni.getStorageSync('signName');
            if (localTouchs && localTouchs.length) {
                this.clearSign();
                this.moveStart({
                    changedTouches: [localTouchs.shift()]
                });
                localTouchs.forEach(elm => {
                    this.moveMove({
                        touches: [elm]
                    })
                });
                this.moveEnd();
            } else {
                uni.showToast({
                    title: '暂无上次签名',
                    duration: 2000,
                    icon: 'none'
                })
            }
        },

        cancelSign() {
            this.$emit('cancel');
        },

        confirmSign() {
            if (this.isSig) {
                uni.canvasToTempFilePath({
                    destWidth: canvasw,
                    destHeight: canvash,
                    canvasId: 'mycanvas',
                    fileType: 'jpg',
                    success: async (res) => {
                        // 返回base64
                        if (this.type == 'base64') {
                            // #ifdef H5
                            this.imgUrl = res.tempFilePath;
                            // #endif
                            // #ifdef APP-PLUS
                            this.imgUrl = await pathToBase64(res.tempFilePath);
                            // #endif
                            uni.setStorageSync('signName', historyTouchs);
                            historyTouchs = []
                            // this.$emit('success', this.imgUrl);
                            this.onBack(this.imgUrl)
                            this
                            return;
                        }
                    },
                    fail: (err) => {
                        console.log('fail', err)
                        this.$emit('fail', err)
                    }
                }, this)
            } else {
                uni.showToast({
                    title: '请先完成签名',
                    icon: 'none',
                    duration: 1500,
                    mask: true
                });
            }
        },

        // 画布的触摸移动开始
        moveStart(event) {
            //获取触摸开始的 x,y
            let point = {
                x: event.changedTouches[0].x,
                y: event.changedTouches[0].y
            };
            touchs.push(point);
        },

        // 画布的触摸移动
        moveMove(e) {
            let point = {
                x: e.touches[0].x,
                y: e.touches[0].y
            };
            touchs.push(point);
            if (touchs.length >= 2) {
                this.draw(touchs);
            }
        },

        // 画布的触摸移动结束
        moveEnd(e) {
            // 设置为已经签名
            this.isSig = true;
            // 清空轨迹数组
            for (let i = 0; i < touchs.length; i++) {
                touchs.pop();
            }
        },

        // 画布的触摸取消
        moveCancel(e) { },

        // 画布的长按手势
        moveLongTap(e) { },

        // 画布触摸错误
        error: function (e) { },

        //绘制
        draw(touchs) {
            let point1 = touchs[0];
            let point2 = touchs[1];
            historyTouchs.push(touchs.shift());
            ctx.moveTo(point1.x, point1.y);
            ctx.lineTo(point2.x, point2.y);
            ctx.stroke();
            ctx.draw(true);
        },

        drawImage(url) {
            ctx.drawImage(url, 0, 0, canvasw, canvash);
            ctx.draw(true, res => {
            });
        },

        //清除操作
        clearSign() {
            // 设置为未签名
            this.isSig = false;
            touchs = [];
            historyTouchs = [];
            //清除画布
            ctx.clearRect(0, 0, canvasw, canvash);
            ctx.setFillStyle('#FFFFFF');
            ctx.fillRect(0, 0, canvasw, canvash);
            ctx.draw();
            ctx.setLineCap('round');
            ctx.setLineJoin('round');
            ctx.setLineWidth(3);
            ctx.draw(true);
        },
    }
};
</script>

<style lang="scss" scoped>
.sign {
    padding: 24rpx 30rpx;

    &-text {
        font-size: 30rpx;
        color: #131d28;
        margin-bottom: 24rpx;
    }
}

.signCanvas {
    width: 100%;
    border: 1px solid #f6f6f6;
    border-radius: 10rpx;
}

.footer {
    display: flex;
    width: 100%;
    height: 88rpx;
    position: fixed;
    left: 0;
    bottom: 0;
    z-index: 99;
    align-items: center;
    background-color: #fff;
    border-top: 1px solid #e6e6e6;
    color: #4b525d;
    font-size: 32rpx;

    &-item {
        flex: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        text-align: center;
        line-height: 88rpx;
    }

    &-primary {
        background-color: #3395ff;
        color: #fff;
    }
}
</style>