<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" title="消息详情">
        <view class="pl20 pr20 pt20">
            <view class="app-card" style="padding: 0;">
                <view class="item-top">
                    <view class="item-top-center">
                        <image :src="detail.avatar || detail.photo || '/static/images/default_head.png'" mode="aspectFill" class="avatar" />
                        <view>
                            <view class="name">{{ detail.create_uname }}</view>
                            <view class="date">{{ detail.create_time || '--' }}</view>
                        </view>
                    </view>
                </view>
                <view class="item-middle">
                    <view class="item-middle-title name">{{ detail.title || '--' }}</view>
                    <div v-html="detail.content"></div>
                    <view style="margin-top: 40rpx;" v-if="detail.attachments && detail.attachments.length">
                        <upload-file :fileList="detail.attachments" :isView="true" />
                    </view>
                </view>
            </view>
            <view style="height: 40rpx;"></view>
        </view>
        <!-- 签名版块 -->
        <view class="pl20 pr20 pt20" v-if="detail.is_sign && detail.notes_sign && detail.notes_sign.sign && detail.notes_sign.sign.length">
            <view class="p20 app-card">
                <view class="sign-text"><span>签名</span><span style="color: #FF3F3F">已签名</span></view>
                <image style="width: 100%;" :src="detail.notes_sign.sign[0].file_path" mode="widthFix" />
            </view>
        </view>
        <view class="popup-container">
            <!-- 遮罩层 -->
            <view
                class="popup-mask"
                :class="{ 'mask-visible': isShow }"></view>

            <!-- 弹窗内容 -->
            <view
                class="popup-content"
                v-if="isShow"
                :class="{ 'content-visible': isShow }">
                <view class="pop-title">
                    签名
                    <view class="close-btn" @click="closePopup">
                        <text class="icon">×</text>
                    </view>
                </view>
                <view class="sign">
                    <canvas class="signCanvas" canvas-id="mycanvas" disable-scroll="true" @touchstart="moveStart" @touchmove="moveMove" @touchend="moveEnd" @touchcancel="moveCancel" @longtap="moveLongTap">
                    </canvas>
                    <view class="footer">
                        <view class="footer-item" @click="clearSign">清除</view>
                        <view class="footer-item primary" @click="submitSign">提交</view>
                    </view>
                </view>

            </view>
        </view>

        <!-- 提交按钮 -->
        <view class="submit-bar" v-if="detail.is_sign">
            <button class="submit-btn" @click="showSingBoard">
                {{ detail.is_sign && detail.notes_sign && detail.notes_sign.sign && detail.notes_sign.sign.length ? '重签' : '签名' }}
            </button>
        </view>
    </ui-page>
</template>

<script>
import * as messageApi from '@/plugins/api/message.js'
import * as absenceApi from '@/plugins/api/absence.js';
import utils from '@/plugins/utils.js';
let ctx = null
let touchs = []
let historyTouchs = []
let canvasw = 0
let canvash = 0

export default {
    components: {
    },
    data() {
        return {
            detail: {
                notes_sign: [],
                is_sign: 1
            },
            isSig: false,
            noteId: null,
            studentId: null, //  学生ID
            is_sign: 0,

            isShow: false
        }
    },
    computed: {
        fileList() {
            return this.detail.attachments.filter(el => !utils.isVedioExt(el.file_ext) && !utils.isImageExt(el.file_ext))
        },
        imgVedioList() {
            return this.detail.attachments.filter(el => utils.isVedioExt(el.file_ext) || utils.isImageExt(el.file_ext))
        }
    },
    onLoad(options) {
        this.noteId = options.id
        this.studentId = options.student_id  //  从路由参数里拿
        this.is_sign = Number(options.is_sign)
        this.getData(options.id)
    },

    mounted() {

    },

    methods: {
        closePopup() {
            this.isShow = false
        },
        showSingBoard() {
            this.isShow = true
            setTimeout(() => {
                const select = uni.createSelectorQuery().in(this)
                select.select('.signCanvas').fields({ size: true }, (data) => {
                    canvasw = data.width
                    canvash = data.height
                    ctx = uni.createCanvasContext('mycanvas', this)
                    ctx.setFillStyle('#f3f3f3')
                    ctx.fillRect(0, 0, canvasw, canvash)
                    ctx.draw()
                    ctx.setLineCap('round')
                    ctx.setLineJoin('round')
                    ctx.setLineWidth(3)
                }).exec()
                this.clearSign();
            })
        },
        async getData(id) {
            try {
                const { data } = await messageApi.getNotesDetail({ id })
                this.detail = {
                    ...data.data,
                    content: data.data.content.split('\n').map(el => `<p>${el}</p>`).join("")
                }
            } catch (e) {
                console.log(e)
            }
        },

        historySign() {
            const localTouchs = uni.getStorageSync('signName')
            if (localTouchs && localTouchs.length) {
                this.clearSign()
                this.moveStart({ changedTouches: [localTouchs.shift()] })
                localTouchs.forEach(elm => {
                    this.moveMove({ touches: [elm] })
                })
                this.moveEnd()
            } else {
                uni.showToast({ title: '暂无上次签名', icon: 'none' })
            }
        },

        moveStart(e) {
            let point = { x: e.changedTouches[0].x, y: e.changedTouches[0].y }
            touchs.push(point)
        },

        moveMove(e) {
            let point = { x: e.touches[0].x, y: e.touches[0].y }
            touchs.push(point)
            if (touchs.length >= 2) {
                this.draw(touchs)
            }
        },

        moveEnd() {
            this.isSig = true
            touchs = []
        },

        moveCancel() { },
        moveLongTap() { },

        draw(touchs) {
            let point1 = touchs[0]
            let point2 = touchs[1]
            historyTouchs.push(touchs.shift())
            ctx.moveTo(point1.x, point1.y)
            ctx.lineTo(point2.x, point2.y)
            ctx.stroke()
            ctx.draw(true)
        },

        clearSign() {
            this.isSig = false
            touchs = []
            historyTouchs = []
            ctx.clearRect(0, 0, canvasw, canvash)
            ctx.setFillStyle('#f3f3f3')
            ctx.fillRect(0, 0, canvasw, canvash)
            ctx.draw()
            ctx.setLineCap('round')
            ctx.setLineJoin('round')
            ctx.setLineWidth(3)
            ctx.draw(true)

        },

        // 🔥 点击提交
        submitSign() {
            console.log(123)
            if (!this.isSig) {
                uni.showToast({ title: '请先完成签名', icon: 'none' })
                return
            }

            uni.canvasToTempFilePath({
                destWidth: canvasw,
                destHeight: canvash,
                canvasId: 'mycanvas',
                fileType: 'jpg',
                success: async (res) => {
                    let imgUrl = ''
                    // #ifdef H5
                    imgUrl = res.tempFilePath
                    // #endif
                    // #ifdef APP-PLUS
                    imgUrl = await pathToBase64(res.tempFilePath)
                    // #endif

                    uni.setStorageSync('signName', historyTouchs)
                    historyTouchs = []
                    try {
                        const images = await absenceApi.updateBase64({ file: imgUrl })
                        let attachments = [
                            { ...images.data.data }
                        ]
                        // 🔥 调用签名提交接口
                        const result = await messageApi.notesSignCreate({
                            note_id: this.noteId,
                            sign: attachments
                        })
                        if (result.data.code == 1) {
                            setTimeout(() => {
                                uni.navigateBack()
                            }, 1500)
                            uni.showToast({ title: '提交成功', icon: 'success' })
                        }
                        else {
                            uni.showToast({ title: result.data.message, icon: 'none' })

                        }

                    } catch (err) {
                        uni.showToast({ title: '提交失败', icon: 'none' })
                    }
                },
                fail: (err) => {
                    uni.showToast({ title: '签名处理失败', icon: 'none' })
                }
            }, this)
        }
    }
}
</script>

<style lang="scss" scoped>
.app-card {
    width: 100%;
    padding: 20rpx 30rpx;
}

.name {
    color: #131d28;
    font-weight: 500;
    font-size: 30rpx !important;
    line-height: 1;
    margin-bottom: 16rpx;
}

::v-deep .item-middle {
    position: relative;
    padding: 20rpx 30rpx;
    word-break: break-all;

    &-title {
        font-size: 32rpx;
        font-weight: 700;
        color: #131d28;
    }

    &-content {
        font-size: 28rpx;
        color: #39434d;
        line-height: 42rpx;
        text-align: justify;
    }
}


.sign {
    padding: 24rpx 30rpx;
    // margin-top: 40rpx;
    // margin-bottom: 40rpx;

    &-text {
        font-size: 30rpx;
        color: #131d28;
        margin-bottom: 24rpx;
        display: flex;
        justify-content: space-between;
    }
}

.signCanvas {
    width: 100%;
    height: 400rpx;
    border: 1px dashed #3395ff;
    border-radius: 10rpx;
    overflow: hidden;
}

.footer {
    display: flex;
    width: 100%;
    height: 80rpx;
    margin-top: 20rpx;
    align-items: center;
    background-color: #fff;
    color: #4b525d;
    font-size: 32rpx;
    gap: 30rpx;

    &-item {
        flex: auto;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
        text-align: center;
        background-color: #e0e0e0;
    }

    .primary {
        color: #fff;
        background-color: #3395ff;
    }
}

.submit-bar {
    width: 100%;
    padding: 20rpx;
    background: #fff;
    position: fixed;
    left: 0;
    bottom: 0;
    z-index: 5;
    border-top: 1px solid #eee;
}

.submit-btn {
    width: 100%;
    height: 88rpx;
    background-color: #3395ff;
    color: #fff;
    border-radius: 12rpx;
    font-size: 32rpx;
}

/* 遮罩层样式 */
.popup-mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 0.3s ease;
    pointer-events: none;
    z-index: 5;
}

/* 遮罩层显示状态 */
.mask-visible {
    opacity: 1;
    pointer-events: auto;
}

/* 弹窗内容样式 */
.popup-content {
    position: fixed;
    bottom: 0;
    left: 0;
    // transform: scale(0.8);
    width: 100%;
    min-height: 300rpx;
    background-color: #fff;
    border-radius: 16rpx 16rpx 0 0;
    box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
    opacity: 0;
    transition: all 0.3s ease;
    z-index: 6;
    overflow: hidden;
}

/* 弹窗内容显示状态 */
.content-visible {
    opacity: 1;
    transform: scale(1);
}

.pop-title {
    // display: flex;
    // justify-content: space-between;
    // align-items: center;
    height: 85rpx;
    line-height: 85rpx;
    padding: 0 40rpx;
    text-align: center;
    width: 100%;
    border-bottom: 1px solid #e6e6e6;
    position: relative;
}

/* 关闭按钮样式 */
.close-btn {
    position: absolute;
    top: 17rpx;
    right: 20rpx;
    width: 50rpx;
    height: 50rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background-color: #f5f5f5;
}

.icon {
    font-size: 30rpx;
    color: #666;
}

.item-top {
    display: flex;
    align-items: center;
    padding: 0 30rpx;
    height: 140rpx;
    border-bottom: 1px solid #ececec;
    position: relative;
}

.item-top-center {
    font-size: 26rpx;
    display: inline-flex;
    align-items: center;

    .date {
        color: #9BA1A6;
        line-height: 1;
        font-size: 24rpx !important;
    }
}

.avatar {
    width: 80rpx;
    height: 80rpx;
    overflow: hidden;
    border-radius: 50%;
    margin-right: 20rpx;

    img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }
}

.tips {
    overflow: hidden;
    text-overflow: ellipsis;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    -webkit-box-orient: vertical;
}


.tag-view {
    flex: 1;
    display: flex;
    justify-content: flex-end;
}
</style>
