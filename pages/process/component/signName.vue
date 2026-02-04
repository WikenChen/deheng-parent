<template>
    <view class="canvasBox" v-show="isDraw">
        <view class="canvas-mask" @tap="change(false)"></view>
        <view class="canvas">
            <view class="canvas-btn">
                <view class="clearEl btn xl-dc" @tap="clearClick"><text>清除</text></view>
                <view class="saveEl btn xl-dc" @tap="historySign"><text>使用上次签名</text></view>
                <view class="saveEl btn xl-dc" @tap="overSign"><text>确认</text></view>
            </view>
            <view class="canvas-con">
                <canvas canvas-id="mycanvas" disable-scroll="true" style="width:100%;height:320rpx;" @touchstart="moveStart" @touchmove="moveMove" @touchend="moveEnd" @touchcancel="moveCancel" @longtap="moveLongTap"></canvas>
            </view>
        </view>
    </view>
</template>

<script>
import config from '@/plugins/config.js';

const IMG_TYPE = 'png';

let ctx = null;
let touchs = [];
let canvasw = 0;
let canvash = 0;
let self = null;
//获取系统信息
uni.getSystemInfo({
    success: function (res) {
        canvasw = res.windowWidth * 0.94;
        canvash = res.windowHeight;
    }
});
import http from '@/plugins/http.js';
export default {
    props: {
        isDraw: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            isSig: false, // 是否签名
            cWidth: canvasw,
            cHeight: canvash,

            //阿里云
            tmpSign: {}
        };
    },
    mounted() {
        self = this;
        ctx = uni.createCanvasContext('mycanvas', this);
        ctx.setLineCap('round');
        ctx.setLineJoin('round');
        ctx.setLineWidth(5);

        //阿里云
        this.getOssPolicy();
    },
    methods: {
        toJSON() { },

        change(data) {
            this.$emit('change', {
                isDraw: data
            });
        },

        canvasFun() {
            this.isDraw = true;
        },

        historySign() {
            this.$emit('useHistory', false);
        },

        overSign() {
            if (this.isSig) {
                let that = this;
                setTimeout(() => {
                    uni.canvasToTempFilePath({
                        canvasId: 'mycanvas',
                        success: function (res) {
                            let path = '';
                            // #ifdef H5
                            path = res.tempFilePath;
                            // #endif

                            // #ifdef MP-WEIXIN
                            path = res.tempFilePath;
                            // path = 'data:image/png;base64,' + wx.getFileSystemManager().readFileSync(res.tempFilePath, 'base64');
                            // #endif

                            let file = {};
                            // #ifdef H5
                            file = that.dataURLtoBlobH5(path);
                            // #endif

                            // #ifdef MP-WEIXIN
                            // #endif

                            console.log(path)

                            let url = config.ossUrl;
                            let header = {};
                            let corpId = that.$store.state.corp_id;
                            let timestamp = (new Date()).valueOf();
                            let fileName = `${corpId}/${timestamp}.${IMG_TYPE}`;
                            http.postByToken('/oss/upload/base64', { file: path }).then(res => {
                                console.log(res.data);
                                http.postByToken('/oa/approval/sign/create', {
                                    sign: [{
                                        name: fileName,
                                        file_path: res.data.data.file_path,
                                        file_size: res.data.data.file_size,
                                        file_ext: res.data.data.file_ext
                                    }]
                                }).then(resp => {
                                    uni.showToast({
                                        title: '签名提交成功',
                                        duration: 1500
                                    });
                                    self.$emit('getSign', {
                                        path: resp.data,
                                        isDraw: false
                                    });
                                });
                            })
                            // let data = {
                            // 	'name': file['size'] ? file['size'] : '',
                            // 	'Key': fileName, //OSS存储路径/图片名称 => 如：task/test.png
                            // 	'OSSAccessKeyId': that.tmpSign.accesskeyid, //OSS控制台获取
                            // 	'Policy': that.tmpSign.Policy, //后端Base64编码格式的授权策略 用于签名
                            // 	'Signature': that.tmpSign.Signature, //服务端返回的签名内容
                            // 	'Success_Action_Status': '200', //让服务端返回200,不然，成功上传图片后阿里默认返回statusCode: 204
                            // };
                            // that.uploadFiles(url, path, data, header, fileName, file);
                        },
                        fail: function (res) { }
                    }, this);
                }, 800);
            } else {
                uni.showToast({
                    title: '请先完成签名',
                    icon: 'none',
                    duration: 1500,
                    mask: true
                });
            }
        },

        uploadFiles(url, path, data, header, fileName, file) {
            uni.uploadFile({
                'url': url,
                'name': 'file',
                'filePath': path,
                'formData': data,
                'header': header,
                success: (res) => {
                    http.postByToken('/oa/approval/sign/create', {
                        sign: [{
                            name: fileName,
                            file_path: config.zlc100.domain + fileName,
                            file_size: file.size ? file.size : 0,
                            file_ext: IMG_TYPE
                        }]
                    }).then(res => {
                        uni.showToast({
                            title: '签名提交成功',
                            duration: 1500
                        });
                        self.$emit('getSign', {
                            path: res.data,
                            isDraw: false
                        });
                    });
                },
                fail: (res) => {
                    console.log(res)
                }
            });
        },

        //阿里云
        getOssPolicy() {
            http.postByToken('/oss/policy').then(res => {
                this.tmpSign.Policy = res.data.policy;
                this.tmpSign.Signature = res.data.signature;
                this.tmpSign.accesskeyid = res.data.accesskeyid;
            })
        },

        dataURLtoBlobH5(dataurl) {
            var arr = dataurl.split(','),
                mime = arr[0].match(/:(.*?);/)[1],
                bstr = atob(arr[1]),
                n = bstr.length,
                u8arr = new Uint8Array(n);
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            return new Blob([u8arr], {
                type: mime
            });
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
            touchs.shift();
            ctx.moveTo(point1.x, point1.y);
            ctx.lineTo(point2.x, point2.y);
            ctx.stroke();
            ctx.draw(true);
        },

        //清除操作
        clearClick() {
            // 设置为未签名
            this.isSig = false;
            //清除画布
            ctx.clearRect(0, 0, canvasw, canvash);
            ctx.draw(true);
        }
    }
};
</script>

<style scoped lang="scss">
.canvasBox {
    position: fixed;
    width: 100vw;
    height: 100vh;
    z-index: 111;
    top: 0;
    left: 0;
}

.canvas-mask {
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
    position: fixed;
    z-index: 222;
}

.canvas {
    position: fixed;
    top: calc(50vh - 230rpx);
    left: 0;
    z-index: 333;
    width: 100%;
    height: 460rpx;
    background: #fff;
}

.canvas .canvas-con {
    width: 92%;
    height: 320rpx;
    border: 1px solid #e0e0e0;
    margin-left: 4%;
}

.canvas-btn {
    width: 100%;
    display: flex;
    justify-content: space-between;
}

.canvas .btn {
    font-size: 24rpx;
    color: #fff;
    border: 0;
    margin: 3%;
    padding: 10rpx 30rpx;
    border-radius: 6rpx;
}

.canvas .clearEl {
    background: linear-gradient(to left, #ff968a, #f37769);
}

.canvas .saveEl {
    top: 50%;
    background: linear-gradient(to left, #88b3f3, #7faff7);
}
</style>
