<template>
    <ui-page pageType="ui-page" title="发布动态" style="padding: 24rpx 30rpx;">
        <view class="publish-container">
            <view class="content-area white-box">
                <textarea class="content-input" v-model="content" placeholder="这一刻的想法..." placeholder-class="placeholder" auto-height />
                <view class="image-uploader">
                    <text class="upload-tip">最多可上传9张图片，已上传{{ images.length }}张</text>
                    <view class="image-grid">
                        <view v-for="(img, index) in images" :key="index" class="image-item">
                            <image class="preview-image" :src="img.file_path" mode="aspectFill" @click="previewImage(index)" />
                            <uni-icons class="delete-btn" type="close" size="16" color="#fff" @click="deleteImage(index)" />
                        </view>
                        <view v-if="images.length < 9" class="add-btn" @click="chooseImage">
                            <uni-icons type="plusempty" size="32" color="#ccc"></uni-icons>
                        </view>
                    </view>
                </view>
            </view>
            <view class="sub-btn-box">
                <view class="sub-btn" @click.stop="publishMoment">发布动态</view>
            </view>
        </view>
    </ui-page>
</template>


<script>
import http from '@/plugins/http.js';
import permission from '@/plugins/permission.js';
export default {
    data() {
        return {
            content: '',
            images: [],
            isUploading: false // 上传状态锁，防止重复上传
        }
    },
    computed: {
        canPublish() {
            return this.content.trim() || this.images.length > 0
        }
    },
    methods: {
        previewImage(index) {
            uni.previewImage({
                current: index,
                urls: this.images.map(img => img.file_path)
            })
        },

        async chooseImage() {
            // #ifdef APP-PLUS
            const cameraGranted = await permission.requestCameraPermission();
            const storageGranted = await permission.requestStoragePermission();
            if (!(cameraGranted && storageGranted)) return;
            // #endif
            const maxCount = 9 - this.images.length;
            if (maxCount <= 0) {
                return uni.showToast({ title: '最多上传9张图片', icon: 'none' });
            }
            if (this.isUploading) {
                return uni.showToast({ title: '上传中，请稍候', icon: 'none' });
            }
            uni.chooseImage({
                count: maxCount,
                sourceType: ['album', 'camera'],
                success: async (res) => {
                    this.isUploading = true;
                    const tempPaths = res.tempFilePaths;
                    const totalCount = tempPaths.length;
                    let successCount = 0; // 成功上传数量
                    let failInfo = []; // 失败信息记录

                    uni.showLoading({
                        title: `上传中(0/${totalCount})...`,
                        mask: true
                    });

                    try {
                        // 循环上传，失败不中断，继续传其他图片
                        for (let i = 0; i < tempPaths.length; i++) {
                            const filePath = tempPaths[i];
                            try {
                                const uploadResult = await http.upload(filePath, {});
                                const result = JSON.parse(uploadResult.data);
                                if (result.code === 1) {
                                    successCount++;
                                    this.images.push({ ...result.data }); // 仅添加成功的图片
                                } else {
                                    failInfo.push(`第${i + 1}张：${result.message || '未知错误'}`);
                                }
                            } catch (innerErr) {
                                // 单张图片上传异常（如网络错误）
                                failInfo.push(`第${i + 1}张：${innerErr.message || '上传异常'}`);
                            }
                            // 更新加载提示（实时显示成功进度）
                            uni.showLoading({
                                title: `上传中(${successCount}/${totalCount})...`,
                                mask: true
                            });
                        }

                        // 上传结束后提示结果
                        let tip = `成功上传${successCount}张图片`;
                        if (failInfo.length > 0) {
                            tip += `，${failInfo.length}张失败：\n` + failInfo.join('\n');
                        }
                        uni.showToast({
                            title: tip,
                            icon: successCount > 0 ? 'success' : 'none',
                            duration: failInfo.length > 0 ? 3000 : 2000 // 失败信息显示更久
                        });

                    } finally {
                        this.isUploading = false;
                        uni.hideLoading();
                    }
                }
            })
        },

        deleteImage(index) {
            this.images.splice(index, 1);
        },

        async publishMoment() {
            if (!this.canPublish) {
                return uni.showToast({ title: '请填写内容或上传图片', icon: 'none' });
            }

            const params = {
                content: this.content,
                attachments: this.images
            };
            uni.showLoading({ title: '发布中...', mask: true });

            try {
                const res = await http.post('/parent/class/space/create', params);
                if (res.data?.code === 1) {
                    uni.showToast({
                        title: res.data.message || '发布成功',
                        icon: 'success'
                    });
                    setTimeout(() => {
                        uni.navigateTo({ url: '/pages/class/space' });
                    }, 1500);
                } else {
                    throw new Error(res.data?.message || '发布失败');
                }
            } catch (e) {
                console.error('发布失败：', e);
                uni.showToast({
                    title: e.message || '发布失败',
                    icon: 'none'
                });
            } finally {
                uni.hideLoading();
            }
        }
    }
}
</script>

<style lang="less" scoped>
.publish-container {
    background-color: #f5f5f5;
    min-height: 100vh;
    padding-bottom: 30rpx;

    .content-area {
        background-color: #fff;
        padding: 30rpx;

        .content-input {
            width: 100%;
            min-height: 200rpx;
            font-size: 32rpx;
            line-height: 1.5;
        }

        .placeholder {
            color: #999;
        }
    }

    .sub-btn-box {
        width: 100%;
        height: 78rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 40rpx;
    }

    .sub-btn {
        width: 90%;
        height: 78rpx;
        background: #0f8bff;
        border-radius: 10rpx;
        font-size: 32rpx;
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .image-uploader {
        margin-top: 40rpx;

        .upload-tip {
            display: block;
            font-size: 26rpx;
            color: #999;
            margin-bottom: 20rpx;
        }

        .image-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20rpx;
            margin-bottom: 20rpx;

            .image-item,
            .add-btn {
                aspect-ratio: 1;
                border-radius: 8rpx;
                background-color: #f5f5f5;
                position: relative;
            }

            .preview-image {
                width: 100%;
                height: 100%;
            }

            .delete-btn {
                position: absolute;
                right: 5rpx;
                top: 5rpx;
                background-color: rgba(0, 0, 0, 0.5);
                border-radius: 50%;
                padding: 5rpx;
            }

            .add-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                border: 1rpx dashed #ccc;
            }
        }
    }
}

.white-box {
    border-radius: 10rpx;
}
</style>