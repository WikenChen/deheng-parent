<template>
    <!-- 协议详情 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="协议详情">
        <view class="content">
            <view class="title">亲情电话服务协议</view>
            <view class="body">
                <rich-text :nodes="desc"></rich-text>
            </view>
            <view class="signature">签名:</view>
            <view class="canvas">
                <view class="canvas-con">
                    <canvas canvas-id="mycanvas" disable-scroll="true" style="width:100%;height:320rpx;" @touchstart="moveStart" @touchmove="moveMove" @touchend="moveEnd" @touchcancel="moveCancel" @longtap="moveLongTap"></canvas>
                </view>
            </view>
            <view class="pay-btn" @tap="overSign"><text>确认购买</text></view>
            <view class="pay-btn canvas-btn" v-if="isSig" @tap="clearClick"><text>重新签名</text></view>
        </view>
        <tooltip ref="tooltip" />

    </ui-page>
</template>

<script>
let ctx = null
let touchs = []
let canvasw = 0
let canvash = 0
let self = null
//获取系统信息
uni.getSystemInfo({
    success: function (res) {
        canvasw = res.windowWidth * 0.94
        canvash = res.windowHeight
    }
})
import http from '@/plugins/http.js'
import { payMixin } from "@/plugins/mixin.js";
import * as attendanceApi from '@/plugins/api/attendance.js';

export default {
    data() {
        return {
            desc: '',
            isSig: false, // 是否签名
            cWidth: canvasw,
            cHeight: canvash,
            //阿里云
            tmpSign: {},
            // payIndex: 0
        }
    },
    components: {
    },
    mixins: [payMixin],
    async mounted() {
        self = this
        ctx = uni.createCanvasContext('mycanvas', this)
        ctx.setLineCap('round')
        ctx.setLineJoin('round')
        ctx.setLineWidth(5)

        // #ifdef H5
        await this.getWxConfig();
        // #endif

        //阿里云
        this.getOssPolicy()

        // 获取服务协议
        this.getAgreement()
    },
    onLoad(options) {
        // this.payIndex = options.payIndex;
    },
    methods: {
        // 获取服务协议
        getAgreement() {
            attendanceApi.getConfigList({ name: 'recharge_service_agreement' }).then(res => {
                this.desc = this.escape2Html(res.data.data[0].value)
            })
        },
        //转义方法
        //html转义方法
        escape2Html(str) {
            var arrEntities = { 'lt': '<', 'gt': '>', 'nbsp': ' ', 'amp': '&', 'quot': '"' };
            return str.replace(/&(lt|gt|nbsp|amp|quot);/ig, function (all, t) { return arrEntities[t]; })
                .replace(/<section/g, '<div')
                .replace(/<img/gi, '<img style="max-width:100%;height:auto" ')
                .replace(/<u>/g, '')
                .replace(/<u style="">/g, '')
                .replace(/<\/u>/g, '')
                .replace(/<o:p>/g, '')
                .replace(/<\/o:p>/g, '');
        },
        //阿里云
        getOssPolicy() {
            http.postByToken('/oss/policy').then(res => {
                this.tmpSign.Policy = res.data.policy
                this.tmpSign.Signature = res.data.signature
                this.tmpSign.accesskeyid = res.data.accesskeyid
            })
        },
        // 画布的触摸移动开始
        moveStart(event) {
            //获取触摸开始的 x,y
            let point = {
                x: event.changedTouches[0].x,
                y: event.changedTouches[0].y
            }
            touchs.push(point)
        },

        // 画布的触摸移动
        moveMove(e) {
            let point = {
                x: e.touches[0].x,
                y: e.touches[0].y
            }
            touchs.push(point)
            if (touchs.length >= 2) {
                this.draw(touchs)
            }
        },

        // 画布的触摸移动结束
        moveEnd(e) {
            // 设置为已经签名
            this.isSig = true
            // 清空轨迹数组
            for (let i = 0; i < touchs.length; i++) {
                touchs.pop()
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
            let point1 = touchs[0]
            let point2 = touchs[1]
            touchs.shift()
            ctx.moveTo(point1.x, point1.y)
            ctx.lineTo(point2.x, point2.y)
            ctx.stroke()
            ctx.draw(true)
        },
        //清除操作
        clearClick() {
            // 设置为未签名
            this.isSig = false
            //清除画布
            ctx.clearRect(0, 0, canvasw, canvash)
            ctx.draw(true)
        },
        // 确认
        overSign() {
            if (this.isSig) {
                setTimeout(() => {
                    uni.canvasToTempFilePath({
                        canvasId: 'mycanvas',
                        success: (res) => {
                            let path = ''
                            path = res.tempFilePath
                            const payObj = uni.getStorageSync('payObj')
                            payObj.order_sign = path
                            this.chatPay(payObj)
                        },
                        fail: function (res) { }
                    },
                    )
                }, 800)
            } else {
                uni.showToast({
                    title: '请先完成签名',
                    icon: 'none',
                    duration: 1500,
                    mask: true
                })
            }
        },
        successBuy() {
            this.$refs.tooltip.open(
                {
                    msg: "请上传学生人脸相片，相片用于话机人脸识别！", showCancel: false,
                    confirm: () => {
                        let query = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
                        uni.navigateTo({
                            url: query != '' ? this.$path.uploadFace + `?${query}` : this.$path.uploadFace
                        });
                    }
                })
        },
    }
}
</script>

<style lang="scss" scoped>
.content {
    padding: 30rpx;

    .title {
        text-align: center;
        margin-bottom: 20rpx;
        font-weight: bold;
    }

    .body {
        background-color: #ffffff;
        border: 1px solid #f7f7f7;
        padding: 20rpx;
    }

    .signature {
        margin: 15rpx 0;
        font-weight: bold;
    }

    .pay-btn {
        font-size: 28rpx;
        width: 100%;
        border-radius: 5rpx;
        line-height: 80rpx;
        background-color: #3395ff;
        color: white;
        text-align: center;
        color: rgb(254, 255, 255);
        margin-top: 30rpx;
    }

    .canvas {
        width: 100%;

        // height: 460rpx;
        margin-top: 20rpx;
    }

    .canvas .canvas-con {
        height: 320rpx;
        background-color: #ffffff;
        border: 1px solid #f7f7f7;
    }

    .canvas-btn {
        width: 100%;
        background: linear-gradient(to left, #ff968a, #f37769);
    }
}
</style>