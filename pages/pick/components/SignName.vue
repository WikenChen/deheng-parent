<template>
    <view style="background-color: #fff">
        <view class="sign">
            <view class="sign-content">
                <view class="sign-content-title">家长接送责任告知书</view>
                <view class="sign-content-text">
                    <view>为确保学生的出入校安全，贯彻落实《广东省学校安全条例》的相关规定，明晰家长和学校的责任，学校郑重要求所有家长能够克服困难亲自接送学生，并签订《接送学生安全责任告知书》，其内容如下：
                    </view>
                    <view>1、要求教育学生遵守作息时间，学生按时到校，按时回家，不提前到校，不提前离校，学生在校外发生的不安全事故，由家长承担责任。</view>
                    <view>2、家长有义务接送子女上学和放学回家，不准让学生独自到校;在接送孩子上学、回家的路上，必须遵守交通规则和道德规范。</view>
                    <view>3、严禁年老体弱、行动不便、重病、精神异常者和未成年人接送孩子，确保孩子上、放学途中的安全。</view>
                    <view>4、接送孩子时在路上请自觉遵守交通规则，并且使用合格车辆接送，不得超载、超速行驶，如果家长和学生未能按照要求履行职责而出现安全事故，产生后果家长自负，学校不承担任何责任。</view>
                    <view>
                        5、家长不能亲自接送学生，而是自己联系车辆或人员接送学生的，应使用学校指定的平台或软件提交授权接送人的资料，应遵守相关的法律法规，在途中发生的安全事故，学校不承担任何责任。严厉禁止委托非客运车辆（拼装车、报废车、农用车、货运车）和无牌、无照、无证的非法运营车辆（私家车）接送孩子，更不能让学生自己驾驶摩拖车、电动车或自行车等独自上学和放学回家！否则，造成安全事故学校将不负任何责任。
                    </view>
                    <view>6、请家长协同学校一块对孩子进行安全出行教育，严禁学生在上学、放学途中擅自到沟塘、河流洗澡，严禁在途中逗留、玩耍，否则造成意外事故一切由学生及家长负责。</view>
                    <view>
                        7、我们的要求是：家长亲自接送学生上学、放学，如家长由于种种原因或借口不能接送孩子上、放学的，学生上学、放学途中发生的交通、人身等方面的安全事故，由学生及家长自己承担，学校不承担一切责任。详细的接送流程以实际情况另行通知为准。
                    </view>
                    <view>以上条款请一定遵守，如不遵守所造成一切后果由学生家长自行负责，学校不承担一切责任。</view>
                </view>
                <view class="sign-content-canvas">
                    <view style="width:88rpx">签名：</view>
                    <canvas class="signCanvas" canvas-id="mycanvas" disable-scroll="true" @touchstart="moveStart" @touchmove="moveMove" @touchend="moveEnd" @touchcancel="moveCancel" @longtap="moveLongTap">
                    </canvas>
                </view>
            </view>
        </view>
        <cover-view class="footer">
            <cover-view class="footer-item" @click="cancelSign">上一步</cover-view>
            <cover-view class="footer-item" @click="clearSign">清除</cover-view>
            <cover-view class="footer-item" @click="historySign">使用上一次签名</cover-view>
            <cover-view class="footer-item footer-primary" @click="confirmSign">确定</cover-view>
        </cover-view>
    </view>
</template>

<script>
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
                            // #ifdef APP-PLUS || MP-WEIXIN
                            this.imgUrl = await pathToBase64(res.tempFilePath);
                            // #endif
                            uni.setStorageSync('signName', historyTouchs);
                            historyTouchs = []
                            this.$emit('success', this.imgUrl);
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
                console.log(res);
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
            ctx.draw(true);
        },
    }
};
</script>

<style lang="scss" scoped>
.sign {
    padding: 24rpx 30rpx 124rpx;
    line-height: 1.5;
    text-align: justify;

    &-content {
        &-title {
            text-align: center;
            font-weight: 700;
            font-size: 36rpx;
        }

        &-text {
            text-indent: 2em;
            margin-bottom: 24rpx;
        }

        &-canvas {
            display: flex;

            .signCanvas {
                border: 1px solid #ddd;
                flex: 1;
            }
        }
    }
}

.footer {
    display: flex;
    width: 100%;
    height: 88rpx;
    position: fixed;
    bottom: 0;
    align-items: center;
    background-color: #fff;
    border-top: 1px solid #f6f6f6;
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
