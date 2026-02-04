<template>
    <view class="container">
        <view class="cropper">
            <bt-cropper v-if="imageSrc" ref="croper" :ratio="ratio" :dWidth="dWidth" :rotate="rotate" :fileType="fileType" :quality="0.9" showGrid @change="onChange" :imageSrc="imageSrc" :mask="mask">
            </bt-cropper>
        </view>
        <view class="footer">
            <scroll-view :scroll-x="true" class="scroller" v-if="false">
                <view class="scrollerContainer">
                    <view @click="ratio=0" class="item" :class="{
						active: ratio==0
					}">
                        <view class="itemContent ratio-1-1">
                            自由
                        </view>
                    </view>
                    <view v-for="(item,index) in ratioList" :key="index" @click="chooseRatio(index)" class="item" :class="{
						active:activeIndex===index && ratio!==0
					}">
                        <view :class="'itemContent ratio-' + item.width + '-' + item.height">
                            {{item.width}}:{{item.height}}
                        </view>
                    </view>
                </view>
            </scroll-view>
            <!-- <view class="rotate-style">
                <view class="word">旋转</view>
                <slider class="slider" @changing="onRotate"></slider>
            </view> -->
            <view class="btnGroup">
                <view class="btn close" @click="onClose">
                    取消
                </view>
                <view class="btn choose" @click="chooseImage">
                    选择图片
                </view>
                <view class="btn" @click="onCrop">
                    开始裁切
                </view>
            </view>

        </view>
    </view>
</template>

<script>
import { base64ToBlob } from '@/plugins/image-tools.js';
export default {
    data() {
        return {
            imageSrc: "",
            // 蒙版，非黑色区域会裁剪为透明
            mask: "",
            dWidth: 320,
            rotate: 0,
            // 输出的宽高比例
            // ratio: 3 / 2,
            ratio: 5 / 7,
            activeIndex: 0,
            ratioList: [
                {
                    width: 5,
                    height: 7,
                },
                // {
                //     width: 1,
                //     height: 1,
                // }, {
                //     width: 16,
                //     height: 9,
                // }, {
                //     width: 9,
                //     height: 16,
                // }, {
                //     width: 4,
                //     height: 3,
                // }, {
                //     width: 3,
                //     height: 4,
                // }, {
                //     width: 3,
                //     height: 2,
                // }, {
                //     width: 2,
                //     height: 3,
                // }
            ],
            style: null,
            Canvas: 'll_canvas_img',
            type: null,
            num: 0,
            count: -1,
            fileType: ''
        }
    },
    onLoad(options) {
        // this.imageSrc = decodeURIComponent(options.src)
    },
    props: {
        tempPath: {
            type: String,
            default: ''
        },
        fileInfo: {
            type: Object,
            default: {}
        }
    },
    watch: {
        tempPath: {
            handler(newValue) {
                this.imageSrc = newValue
            },
            immediate: true,
            deep: true
        }
    },
    mounted() {
    },
    methods: {
        onChange(ev) {
            console.log(ev, 89)
        },
        chooseRatio(index) {
            this.activeIndex = index
            let item = this.ratioList[index]
            this.ratio = item.width / item.height
        },
        chooseImage() {
            this.$emit('noticeEvent')
        },
        onRotate(ev) {
            this.rotate = 360 * (ev.detail.value / 100)
        },
        onClose() {
            this.$emit('onChangeShow', false);
        },

        onCrop() {
            console.log(this.fileInfo.file_size / 1024);
            if (this.fileInfo.file_size / 1024 > 100) {
                console.log('图片超过100KB');
                this.fileType = 'png'
                this.$refs.croper.crop().then(path => {
                    console.log('压缩前的base64', path);
                    this.compressImage(path).then(compress_res => {
                        console.log('压缩后的base64', compress_res);
                        this.$emit('on-change', compress_res);
                        this.$emit('onChangeShow', false);
                    })
                })
            } else {
                console.log('图片未超过100KB');
                this.fileType = 'jpeg'
                this.$refs.croper.crop().then(path => {
                    console.log('压缩前的base64', path);
                    this.$emit('on-change', path);
                    this.$emit('onChangeShow', false);
                })
            }
        },
        // 图片压缩
        compressImage(imagePath, maxSizeKB = 100) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.src = imagePath;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    // 设置 canvas 的宽高为图片的宽高
                    canvas.width = img.width;
                    canvas.height = img.height;
                    // 将图片绘制到 canvas 上
                    ctx.drawImage(img, 0, 0);
                    let quality = 0.9; // 初始压缩质量
                    let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                    // 检查压缩后的图片大小
                    const sizeLimit = maxSizeKB * 1024; // 将 KB 转换为字节
                    let imageSize = (compressedDataUrl.length * 3) / 4; // 计算 base64 字符串的字节数
                    // 动态调整质量直到文件大小小于 maxSizeKB
                    while (imageSize > sizeLimit && quality > 0) {
                        quality -= 0.05; // 每次降低 0.05 的质量
                        compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                        imageSize = (compressedDataUrl.length * 3) / 4; // 重新计算字节数
                    }
                    resolve(compressedDataUrl);
                };
                img.onerror = (error) => {
                    reject(error);
                };
            });
        },
        //blob转base64
        blobUrlToBase64(blobUrl) {
            return fetch(blobUrl)
                .then(response => response.blob()) // 获取 Blob
                .then(blob => {
                    return new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            // reader.result 是包含 Base64 的字符串
                            resolve(reader.result);
                        };
                        reader.onerror = (error) => {
                            reject(error);
                        };
                        reader.readAsDataURL(blob); // 读取 Blob 并将其转换为 Data URL
                    });
                });
        },
    },
}
</script>

<style lang="scss" scoped>
.container {
    width: 100%;
    height: 100%;
    position: fixed;
    top: 0;
    border: 0;
    left: 0;
    right: 0;
    z-index: 1000;
    touch-action: none;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    // #ifndef H5
    height: 100vh;
    // #endif
    // #ifdef H5
    height: 100%;
    // #endif
    background-color: #000;
    .cropper {
        flex: 1;
    }
}

uni-page-body {
    height: 100%;
}

.footer {
    z-index: 666;
    .scroller {
        // align-items: center;
        width: 100vw;
        height: 150rpx;
        touch-action: none;
        margin-bottom: 30rpx;
        .scrollerContainer {
            display: flex;
            flex-wrap: nowrap;
            height: 150rpx;
            align-items: center;
            padding-bottom: 20rpx;
        }

        .item {
            display: flex;
            justify-content: center;
            align-items: center;
            margin-left: 40rpx;
            width: 70rpx;
            height: 70rpx;
            flex-shrink: 0;
            color: #ffffff;

            &.active {
                color: #0070f3;

                .itemContent {
                    border: 1px solid #0070f3;
                }
            }

            .itemContent {
                border-radius: 10rpx;
                padding: 10rpx;
                border: 1px solid #ffffff;
                font-size: 16rpx;
                display: flex;
                justify-content: center;
                align-items: center;
                white-space: nowrap;
            }

            .ratio-1-1 {
                width: 70%;
                height: 70%;
            }

            .ratio-16-9 {
                width: 100%;
                height: 56.25%;
            }

            .ratio-9-16 {
                width: 56.25%;
                height: 100%;
            }

            .ratio-4-3 {
                width: 100%;
                height: 75%;
            }

            .ratio-3-4 {
                width: 75%;
                height: 100%;
            }

            .ratio-3-2 {
                width: 100%;
                height: 66.6%;
            }

            .ratio-2-3 {
                width: 66.6%;
                height: 100%;
            }
        }
    }

    .btnGroup {
        display: flex;
        align-items: center;
        justify-content: space-around;
        background-color: #000000;
        height: calc(100rpx + env(safe-area-inset-bottom));
        width: 100%;
        padding: 0 20rpx 20rpx 20rpx;
        box-sizing: border-box;

        .btn {
            width: 300rpx;
            background-color: #007aff;
            color: #ffffff;
            border-radius: 99px;
            text-align: center;
            color: #ffffff;
            line-height: 70rpx;
            letter-spacing: 4rpx;

            &.choose {
                margin-right: 20rpx;
                background-color: #f0ad4e;
            }
            &.close {
                margin-right: 20rpx;
                background-color: #ee5439;
            }
        }
    }
    .rotate-style {
        display: flex;
        align-items: center;
        justify-content: space-between;
        .word {
            width: 150rpx;
            color: #fff;
            text-align: center;
        }
        .slider {
            width: 520rpx;
        }
    }
}
</style>
