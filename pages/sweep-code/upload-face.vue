<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="transparent" color="#fff" :title="'上传相册'" style="position: relative;">
        <view class="header">
            <view class="header-content" style="padding:0">
                <view class="recharge package"></view>
            </view>
        </view>
        <view class="package-operate flex">
            <view class="package-homepage flex align-items" @click="homePageEvent">
                <view class="package-homepage-l">
                    <image class="package-homepage-l-img" src="/static/images/sweep-code/homepage.png" mode="scaleToFill" />
                </view>
                <view class="package-homepage-r">主页</view>
            </view>
            <view class="student-btn">
                <view class="student-btn-img flex space-center align-items">
                    <image src="/static/images/sweep-code/message.png" mode="scaleToFill" />
                </view>
                <view class="student-btn-text">来电提醒</view>
                <!-- #ifdef H5 -->
                <wx-open-launch-weapp
                    id="launch-btn"
                    appid="wx245bb2e38b668b3a"
                    :path="launchAppWithParams(item)"
                    style="width: 100%; height: 100%; position: absolute; top:0; left: 0;">
                    <component :is="'script'" v-bind="{ type: 'text/wxtag-template' }">
                        <view style="position: absolute;
                            width: 100%;
                            height: 100%;
                            top: 0;
                            left: 0;"></view>
                    </component>
                </wx-open-launch-weapp>
                <!-- #endif -->
            </view>
        </view>
        <view class="index-view">
            <view class="upload-face">
                <!-- <view class="upload-face-title">学生人脸采集</view> -->
                <view class="upload-face-box">
                    <view class="title">请选择学生正面清晰的照片上传</view>
                    <view class="illustrate">上传后，需在设备上进行人脸识别方可拨打电话！</view>
                    <ui-image-upload ref="imageUploadRef" v-model="formData.face" />
                    <view class="explain">( 点击可更换照片 )</view>
                    <view class="title" style="margin-bottom: 40rpx">人脸照片采集标准要求说明</view>
                    <view class="flex space-center" style="margin-bottom: 30rpx">
                        <image class="face-detect" src="@/static/images/sweep-code/face_detect.png" mode="aspectFit"></image>
                    </view>
                    <view class="explain">( 照片示例 )</view>
                    <view class="example-explanation">1、露出额头及耳朵，人脸证明免冠近期大头照</view>
                    <view class="example-explanation">2、无逆光、无PS，无过度美颜处理</view>
                    <view class="example-explanation">3、照片保存为JPG格式，大小约150~200KB</view>
                    <button class="confirm-btn" @click="onConfirm">上传相片</button>
                </view>
            </view>
        </view>
    </ui-page>

</template>

<script>
// import eventCananelMixin from '@/plugins/mixins/event-canane-mixin.js';
import * as pickApi from '@/plugins/api/pick.js';
import appPath from '@/plugins/app-path.js';

export default {
    components: {},
    // mixins: [eventCananelMixin],

    data() {
        return {
            // faceDetect: require('@/static/images/sweep-code/face_detect.png'),
            formData: {
                face: ''
            }
        }
    },

    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            let studentInfo = uni.getStorageSync('studentInfo')
            const options = uni.getLaunchOptionsSync();
            return !options.query.sweep_code ? this.$store.getters.studentInfo : studentInfo;
        }
    },

    onLoad() {
        if (this.studentInfo.student_photo) {
            this.formData.face = this.studentInfo.student_photo.file_path || "";
        }
        this.formData.student_ids = this.studentInfo.student_id;
    },

    methods: {
        // 主页
        homePageEvent() {
            uni.reLaunch({
                url: '/pages/home/index'
            });
        },

        launchAppWithParams() {
            return `pages/subscribe/subscribe?uid=${this.userInfo.uid}&token=${this.userInfo.token}&com_id=${this.studentInfo.com_id}&corp_id=${this.studentInfo.corp_id}&student_id=${this.studentInfo.student_id}&room_id=${this.studentInfo.room_id}`;
        },
        // 取消
        onCancel() {
            uni.navigateBack({ delta: 1 });
        },

        // 保存
        onConfirm() {
            const imageData = this.$refs.imageUploadRef.getImageData();
            // 无修改
            // if (imageData.imageURL == this.formData.face) {
            //     this.onCancel();
            //     return;
            // }
            if (imageData.imageURL) {
                this.onUpload(imageData);
            } else {
                uni.showToast({
                    title: '请选择图片',
                    icon: 'none'
                });
            }
        },

        // 上传头像
        onUpload(imageData) {
            console.log(this.studentInfo)
            pickApi.uploadStudentFace({
                id: this.studentInfo.student_id,
                photo: imageData.base64URL,
                file_name: imageData.fileInfo.name
            }).then((res) => {
                uni.showToast({
                    title: res.data.message,
                    icon: 'none'
                });
                if (res.data.code === 1) {
                    this.handleSend(res);
                } else {
                    uni.showToast({
                        title: res.data.message,
                        icon: 'none'
                    });
                }
            });
        },

        handleSend(res) {
            let photo = res.data.data[0];
            const params = {
                data: [{
                    id: 0,
                    student_id: this.studentInfo.student_id,
                    relation_id: this.studentInfo.relation_id,
                    gender: this.studentInfo.gender,
                    photo: photo.file_path,
                    birthday: this.studentInfo.birth,
                    name: this.studentInfo.student_name
                }]
            }
            let studentInfo = { ...this.studentInfo };
            studentInfo.student_photo = photo;
            this.$store.commit('updateStudent', studentInfo);
            // this.onBack(true);
            let query = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
            uni.navigateTo({
                url: query != '' ? appPath.chatServiceIndex + `?${query}` : appPath.chatServiceIndex
            });

        }
    }
}
</script>
<style lang="scss" scoped>
@import '~@/static/styles/sweep.scss';

.index-view {
    padding: 35rpx 35rpx;
    height: auto !important;
    min-height: 100%;
    position: absolute;
    top: 170rpx;
    z-index: 99;

    .upload-face {
        &-title {
            width: 100%;
            height: 96rpx;
            border-radius: 10rpx 10rpx 0rpx 0rpx;
            background-color: #5dc970;
            color: #fff;
            font-size: 34rpx !important;
            text-align: center;
            line-height: 96rpx;
        }

        &-box {
            text-align: center;
            width: 100%;
            background-color: #fff;
            border-radius: 10rpx 10rpx;
            padding: 30rpx 30rpx;
            border: 2rpx solid #e7e7e7;
        }

        .title {
            color: $default-color;
            font-size: 30rpx !important;
            font-weight: 600;
            margin-bottom: 10rpx;
        }

        .illustrate {
            color: #6a7177;
            font-size: 24rpx;
            margin-bottom: 40rpx;
        }

        .explain {
            text-align: center;
            margin-bottom: 30rpx;
        }

        ::v-deep .holder-wrap,
        .face-detect {
            background-color: #f4f4f4;
            border-radius: 10rpx;
        }

        .face-detect {
            width: 240rpx;
            height: 360rpx;
        }

        ::v-deep .img-mian {
            padding-bottom: 30rpx !important;
        }

        .example-explanation {
            color: #9e9e9e;
            margin-bottom: 10rpx;

            &:last-of-type {
                margin-bottom: 20rpx;
            }
        }
    }

    .confirm-btn {
        background-color: $btn-color;
        color: #fff;
        padding: 26rpx 0;
        line-height: normal;
        font-size: 30rpx !important;
    }
}

::v-deep .ui-page {
    // background-color: #f4f4f4;
    background-image: url('@/static/images/sweep-code/bg.png');
    background-repeat: no-repeat;
    background-size: cover;
    overflow: auto;
}

.package {
    width: 100%;
    height: 300rpx;
    // background: linear-gradient(0deg, #d8e3f6, #3265f9);
    background-image: url('@/static/images/sweep-code/bg-header.png');
    background-repeat: no-repeat;
    background-size: cover;
}

.ui-page-body {
    position: relative;
}

.package-operate {
    position: absolute;
    width: 100%;
    left: 0;
    top: 0;
    justify-content: flex-end;
    padding: 40rpx 42rpx 0 56rpx;

    .student-btn {
        background-color: transparent;
        flex-direction: column;
        height: auto;
        position: relative;
        top: 0;
        right: 0;
        padding: 0 28rpx;
    }

    .student-btn-img {
        width: 56rpx;
        height: 56rpx;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 50%;
        margin: 0;

        image {
            width: 38rpx;
            height: 36rpx;
        }
    }
}

.package-homepage {
    position: absolute;
    left: 56rpx;
    top: 52rpx;
    z-index: 999;
    color: #fff;
    font-size: 40rpx !important;

    &-l {
        width: 70rpx;
        height: 70rpx;
        margin-right: 13rpx;

        &-img {
            width: 70rpx;
            height: 70rpx;
        }
    }

    &-r {
        font-size: 24rpx !important;
        letter-spacing: 4rpx;
        line-height: normal;
    }
}

.student {
    &-info {
        display: flex;
        width: 100%;
        height: 100%;
        padding: 200rpx 28rpx 0 48rpx;
        position: relative;
        z-index: 2;
        align-items: center;
    }

    &-head {
        width: 120rpx;
        height: 120rpx;
        border-radius: 50%;
        margin-right: 20rpx;
        background: $app-bg-color;
        flex-shrink: 0;
    }

    &-content {
        flex-grow: 1;
    }

    &-name {
        font-size: 32rpx;
        color: white;
        margin-bottom: 6rpx;
        margin-bottom: 10rpx;
    }

    &-class {
        font-size: 26rpx;
        color: white;
    }

    &-btn {
        display: flex;
        align-items: center;
        // flex-shrink: 0;
        // width: 121rpx;
        height: 50rpx;
        // line-height: 50rpx;
        background: rgba($color: white, $alpha: 0.1);
        border-radius: 26rpx;
        color: white;
        // text-align: center;
        font-size: 24rpx;
        position: absolute;
        top: 80rpx;
        right: 40rpx;
        z-index: 999;
        padding: 0 20rpx;

        &-img {
            width: 39rpx;
            height: 39rpx;
            margin-right: 12rpx;
        }
    }
}
</style>
