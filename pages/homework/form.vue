<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" className="bodyBg" title="家庭作业">
        <view class="flex-column-content p20">
            <view class="app-card mb20 p20">
                <view class="app-form-item__value">
                    <textarea style="width: 100%;" class="app-form-item__input" type="text" v-model="formData.remark" placeholder="请输入内容" />
                </view>
            </view>
            <view class="app-card p20 pt0">
                <upload-file :fileList="fileList" @handleUpload="handleUploadRes" @handleDelted="handleDelted"></upload-file>
            </view>
        </view>
        <view class="footer" @click="onSubmit">提交作业</view>
    </ui-page>
</template>

<script>
import { eventCananeMixin } from '@/plugins/mixin.js';
import * as homeworkApi from '@/plugins/api/homework.js';

export default {
    mixins: [eventCananeMixin],
    data() {
        return {
            id: '',
            fileList: [],
            formData: {
                remark: '',
                attachments: [],
                voices: [],
                videos: []
            },

            percent: 0,
            compress: true, //开启上传图片前压缩

            resubmit_id: ''
        }
    },
    onLoad(options) {
        this.id = options.id;
        this.resubmit_id = options.resubmit_id || '';
        this.onEventChannel();
        if (this.resubmit_id) {
            this.getDetail();
        }
    },

    methods: {
        async getDetail() {
            const { data } = await homeworkApi.getHomeworkRecord({
                home_work_id: this.id
            });
            if (data.code == 1) {
                this.formData.remark = data.data[0].remark;
                this.formData.attachments = data.data[0].attachments;
                this.formData.videos = data.data[0].videos;
                this.formData.attachments = data.data[0].attachments
                this.fileList = data.data[0].attachments;
            }
        },

        async onSubmit() {
            if (!this.formData.remark && this.fileList.length < 1) {
                return uni.showToast({
                    title: '请先填写作业内容或上传附件',
                    duration: 2000,
                    icon: 'none'
                })
            }
            const obj = {
                home_work_id: this.id,
                remark: this.formData.remark,
                attachments: this.fileList,
            }
            this.resubmit_id && (obj['id'] = this.resubmit_id);
            const { data } = this.resubmit_id ? await homeworkApi.homeworkResubmit(obj) : await homeworkApi.homeworkSubmit(obj);
            uni.showToast({
                title: data.message,
                icon: 'none',
                duration: 2000
            });
            if (data.code === 1) {
                setTimeout(() => {
                    uni.navigateBack({
                        delta: 1,
                        success: () => {
                            uni.$emit('handleSuccess', true)
                        }
                    });
                }, 500);
            }
        },


        handleUploadRes(file) {
            this.fileList.push(file);
        },
        handleDelted(path) {
            const i = this.fileList.findIndex(el => el.file_path === path);
            if (i >= 0) {
                this.fileList.splice(i, 1);
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.footer {
    position: fixed;
    bottom: 0;
    width: 100%;
    height: 88rpx;
    text-align: center;
    line-height: 88rpx;
    color: #fff;
    background-color: #3395ff;
}

.item-btn {
    font-size: 24rpx;
    color: #888;
    text-align: center;
    margin-right: 50rpx;

    .fa {
        display: block;
        font-size: 48rpx;
        margin-bottom: 10rpx;
    }

    &__icon {
        display: block;
        width: 48rpx;
        height: 48rpx;
        margin: 0 auto 10rpx;
    }

    &-wrapper {
        display: flex;
        align-items: center;
    }
}

.record-dialog {
    position: fixed;
    top: 100%;
    left: 0;
    z-index: 1000;
    width: 100%;
    height: 500rpx;
    background: white;
    transform: translateY(20rpx);
    box-shadow: 0 -4rpx 10rpx 0 rgba($color: #000000, $alpha: 0.05);
    padding-top: 60rpx;
    transition: all linear 0.1s;

    &--show {
        transform: translateY(-100%);
    }

    .stop-time,
    .stop-tip {
        text-align: center;
        font-size: $app-font-size-base;
        color: $app-text-color-placeholder;
    }

    .stop-icon {
        display: block;
        border: 6rpx solid #1296db;
        background: white;
        border-radius: 50%;
        margin: 20rpx auto 30rpx;
        width: 140rpx;
        height: 140rpx;
        padding-top: 32rpx;
        position: relative;
        text-align: center;

        image {
            width: 64rpx;
            height: 64rpx;
        }
    }
}
</style>
