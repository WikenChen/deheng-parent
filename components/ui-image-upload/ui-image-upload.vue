<template>
    <!-- 图片上传组件 -->
    <view class="img-mian">
        <view @click="chooseImage" class="holder-wrap" :style="{ width: size + 'rpx', height: (size / scale[0]) * scale[1] + 'rpx' }">
            <image v-if="imageURL" class="view-image" :src="imageURL" mode="aspectFit" />
            <template v-else>
                <image class="holder-img" src="/static/images/blank_1@2x.png" />
                <text class="holder-text">点击上传图片</text>
            </template>
        </view>
        <!-- #ifdef MP-WEIXIN -->
        <ui-yankai-cropper ref="cropper" :aspectRatio="scale[0] / scale[1]" :width="scale[0]" :height="scale[1]" @on-change="onCropperChange" @complete="onCropperChange" />
        <!-- #endif -->
        <!-- #ifdef H5 -->
        <!-- <ui-cropper ref="cropper" :aspectRatio="scale[0] / scale[1]" :width="scale[0]" :height="scale[1]" @on-change="onCropperChange" @complete="onCropperChange" /> -->
        <FullScreen v-if="fullScreenShow" :tempPath="tempPath" :fileInfo="fileInfo" @onChangeShow="onChangeShow" @on-change="onCropperChange" @complete="onCropperChange" @noticeEvent="chooseImage" />
        <!-- #endif -->
    </view>
</template>

<script>
import { pathToBase64, base64ToPath } from '@/plugins/image-tools.js';

// #ifdef H5
import FullScreen from '@/components/full-screen/full-screen.vue';
import mixins from './h5.js';
// #endif

// #ifdef MP-WEIXIN
import mixins from './applet.js';
// #endif

// #ifdef APP-PLUS
import mixins from './app-plus.js';
import permission from '@/plugins/permission.js';
// #endif

export default {
    components: {
        // #ifdef H5
        FullScreen
        // #endif
    },
    props: {
        value: String,
        modelValue: String,
        size: {
            type: Number,
            default: 240
        },
        scale: {
            type: Array,
            default: () => [320, 480]
        },
        disabled: Boolean,
    },

    mixins: [mixins],

    data() {
        return {
            fileInfo: '',
            imageURL: this.value || this.modelValue || '',
            base64URL: '',
            tempPath: '',
            fullScreenShow: false
        };
    },

    watch: {
        value(newValue) {
            this.imageURL = newValue || '';
        },
        modelValue(newValue) {
            this.imageURL = newValue || '';
        }
    },

    methods: {
        /**
         * 获取文件信息
         * @param {Object} file 文件信息
         */
        getFileInfo(file) {
            let path = file.path; // 本地路径
            let name = path;
            // #ifdef H5
            name = file.name;
            // #endif

            let spArr = name.split('.');
            let fileExt = spArr[spArr.length - 1]; // 文件后缀名

            let timestamp = new Date().valueOf();
            let fileName = `${timestamp}.${fileExt}`;

            return {
                name: fileName,
                file_ext: fileExt,
                file_size: file.size,
                source: 1
            };
        },
        // FullScreen组件显示状态
        onChangeShow(val) {
            this.fullScreenShow = val
        },
        // 选择图片
        async chooseImage() {
            // #ifdef APP-PLUS
            const cameraGranted = await permission.requestCameraPermission();
            const storageGranted = await permission.requestStoragePermission();
            if (!(cameraGranted && storageGranted)) return;
            // #endif
            if (this.disabled) return;
            uni.chooseImage({
                // 只有在APP中才有作用
                crop: {
                    quality: 80,
                    width: this.scale[0],
                    height: this.scale[1]
                },
                sourceType: ['camera', 'album'],
                sizeType: ['original', 'compressed'],
                success: res => {
                    let file = res.tempFiles[0];
                    // #ifdef MP-WEIXIN || APP-PLUS 
                    let tempPath = file.path;
                    this.fileInfo = this.getFileInfo(file);
                    this.onOpen(tempPath);
                    // #endif

                    // #ifdef H5
                    this.fileInfo = this.getFileInfo(file);
                    this.fullScreenShow = true
                    this.tempPath = file.path
                    // #endif
                }
            });
        },

        // 图片压缩
        compressImage(filePath) {
            return new Promise((resolve, reject) => {
                uni.compressImage({
                    src: filePath,
                    quality: 80,
                    width: this.scale[0],
                    success: res => {
                        resolve(res.tempFilePath);
                    },
                    fail: reject
                });
            });
        },

        getImageData() {
            return {
                imageURL: this.imageURL,
                base64URL: this.base64URL,
                fileInfo: this.fileInfo
            };
        },

        onChange() {
            this.$emit('on-change', this.getImageData());
        }
    }
};
</script>

<style scoped lang="scss">
.img-mian {
    position: relative;
    display: block;
    background: #fff;
    position: relative;
    margin: auto;
    border-radius: 6rpx;
    font-size: 0;
    overflow: hidden;
    padding-bottom: 40rpx;
}

.holder-wrap {
    margin: auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    // background-color: #f8f8f8;
}

.view-image {
    width: 100%;
    height: 100%;
    border-radius: 5rpx;
}

.holder-img {
    width: 100rpx;
    height: 100rpx;
    margin-bottom: 20rpx;
}

.holder-text {
    display: block;
    font-size: 24rpx;
    font-family: PingFang SC;
    font-weight: 400;
    color: #dbdbdb;
}
</style>
