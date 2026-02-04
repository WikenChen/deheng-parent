<template>
    <view class="upload">
        <view class="app-title app-title--line" v-if="!isView && isTitleText">
            <text class="app-title__text">附件</text>
        </view>
        <view class="choose-wrap" v-if="!isView">
            <view class="choose-item" @click="chooseImage">
                <view class="icon">+</view>
                <view class="txt">图片</view>
            </view>
            <view class="choose-item" @click="chooseVideo" v-if="isVedio">
                <view class="icon">+</view>
                <view class="txt">视频</view>
            </view>
            <!-- #ifdef APP-PLUS -->
            <view class="choose-item" @click="chooseAudio" v-if="isAudio">
                <view class="icon">+</view>
                <view class="txt">录音</view>
            </view>
            <!-- #endif -->
            <view class="choose-item" @click="chooseFile">
                <view class="icon">+</view>
                <view class="txt">文档</view>
            </view>
        </view>

        <view class="horizontal-line" v-if="!isView && fileList.length > 0"></view>

        <view class="document-list" v-if="documentList.length">
            <view class="document-item" v-for="(item, index) in documentList" :key="item.file_path">
                <ui-download :downloadObj="item" class="download-name"></ui-download>
                <view style="width: 30rpx" v-if="!isView"></view>
                <view class="remove" @click.stop="deleteFile(item.file_path)" v-if="!isView">×</view>
            </view>
        </view>
        <view class="document-list" v-if="audioList.length">
            <view class="document-item" v-for="(item, index) in audioList" :key="item.file_path">
                <view class="audio" @click.stop="handleVoicePlay(index)">
                    <image class="audio-img" src="./image/audio-play.gif" mode="aspectFit" v-if="currentPlayingIndex === index"></image>
                    <image class="audio-img" src="./image/pause.png" mode="aspectFit" v-else></image>
                    {{ item.duration }}
                </view>
                <view style="width: 30rpx;"></view>
                <view class="remove" @click.stop="deleteFile(item.file_path)" v-if="!isView">×</view>
            </view>
        </view>
        <view class="file-list" v-if="vedioImgList.length">
            <view class="file-item" v-for="(item, index) in vedioImgList" :key="item.file_path">
                <block v-if="utils.isVedioExt(item.file_ext)">
                    <view class="video-wrap" @click.stop="previewVideo(item)">
                        <view class="play">
                            <image :disabled="false" :controls='false' :autoplay='false' class="play-img" :src="item.file_path + '?x-oss-process=video/snapshot,t_0,f_jpg'" mode=""></image>
                        </view>
                    </view>
                    <view class="close" @click.stop="deleteFile(item.file_path)" v-if="!isView">×</view>
                </block>

                <block v-if="utils.isImageExt(item.file_ext)">
                    <image class="img" :src="item.file_path" @click.stop="previewImage(item)" />
                    <view class="close" @click.stop="deleteFile(item.file_path)" v-if="!isView">×</view>
                </block>
            </view>
        </view>

        <audioModal ref="audioModal" @handleSubmit="handleAudio" />
        <!-- 播放视频 -->
        <ui-player-video ref="playerVideo" />
        <ui-progress ref="uploadProgress" :showCancel="true" :percent="percent" @handleCancel="handleCancel"></ui-progress>
    </view>
</template>

<script>
import utils from '@/plugins/utils.js';
import config from '@/plugins/config.js';
import store from '@/store';
import md5 from 'js-md5';
import audioModal from './audio-modal.vue';
import * as commonApi from '@/plugins/api/common.js';
import permission from '@/plugins/permission.js';

export default {
    components: {
        audioModal
    },
    props: {
        isTitleText: {
            type: Boolean,
            default: true
        },
        isVedio: {
            type: Boolean,
            default: true
        },
        isAudio: {
            type: Boolean,
            default: true
        },
        isView: {
            type: Boolean,
            default: false
        },
        fileList: {
            type: Array,
            default: () => []
        },
        isCompressImg: {    //上传是否压缩图片
            type: Boolean,
            default: false
        },
        chunkSize: { //视频上传分片大小
            type: Number,
            default: 2 * 1024 * 1024
        }
    },
    data() {
        return {
            utils,
            percent: 0,
            isCancelUpload: false,

            audioContext: null, // 音频上下文对象
            currentPlayingIndex: -1, // 当前正在播放的语音索引
        }
    },
    beforeDestroy() {
        this.destroyAudioContext();
    },
    computed: {
        documentList() {
            return this.fileList.filter(el => utils.isDocumentExt(el.file_ext));
        },
        vedioImgList() {
            return this.fileList.filter(el => utils.isVedioExt(el.file_ext) || utils.isImageExt(el.file_ext));
        },
        audioList() {
            return this.fileList.filter(el => utils.isAudioExt(el.file_ext));
        }
    },
    methods: {
        // 请求头
        getHeader() {
            let timestamp = Date.parse(new Date()).toString();
            return {
                'User-Corp-Id': store.getters.studentInfo.corp_id || 0,
                'User-Token': store.getters.userInfo.token || 0,
                'User-Timestamp': timestamp,
                'User-Sign': md5(config.appId + md5(config.appSecret) + timestamp),
                'User-App-Id': config.appId
            };
        },
        /**图片上传------start */
        async chooseImage() {
            // #ifdef APP-PLUS
            const cameraGranted = await permission.requestCameraPermission();
            const storageGranted = await permission.requestStoragePermission();
            if (!(cameraGranted && storageGranted)) return;
            // #endif
            uni.chooseImage({
                success: (res) => {
                    res.tempFiles.forEach(async file => {
                        let file_path = file.path;
                        if (this.isCompressImg) {
                            try {
                                uni.showLoading({
                                    mask: true,
                                    icon: 'none',
                                    title: '图片压缩中...'
                                });

                                const compressedPath = await this.compressImage(file.path);
                                let file_size = 0;
                                if (compressedPath.startsWith('data:')) {
                                    file_size = (atob(compressedPath.split(',')[1])).length;
                                }

                                file_path = compressedPath;
                                console.log(`图片压缩完成，原始大小: ${file.size}B，压缩后大小: ${file_size}B`);
                            } catch (err) {
                                console.error('图片压缩失败:', err);
                                uni.showToast({
                                    mask: true,
                                    icon: 'none',
                                    title: '图片压缩失败...'
                                });
                            } finally {
                                uni.hideLoading();
                            }
                        }
                        uni.showLoading({
                            mask: true,
                            icon: 'none',
                            title: '上传中...'
                        });
                        uni.uploadFile({
                            url: config.apiUrl + '/upload/file',
                            filePath: file_path,
                            header: this.getHeader(),
                            name: 'file',
                            formData: {},
                            success: (val) => {
                                let uploadFileRes = JSON.parse(val.data).data;
                                this.$emit('handleUpload', uploadFileRes);
                            },
                            complete: () => {
                                uni.hideLoading();
                            }
                        })
                    });
                }
            });
        },
        // 压缩图片
        compressImage(imgPath, maxSizeKB = 100) {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.src = imgPath;
                img.onload = () => {
                    try {
                        const canvas = document.createElement('canvas');
                        const ctx = canvas.getContext('2d');

                        // 计算压缩尺寸
                        let { width, height } = img;
                        const scale = Math.min(
                            this.compressMaxWidth / width,
                            this.compressMaxHeight / height
                        );
                        canvas.width = width * scale;
                        canvas.height = height * scale;

                        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

                        let quality = this.compressQuality;
                        let compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                        resolve(compressedDataUrl);
                    } catch (e) {
                        reject(e);
                    }
                };
                img.onerror = (error) => reject(error);
            });
        },
        /**图片上传------end */

        /******************************************************* */
        /**视频上传------start */
        async chooseVideo() {
            // #ifdef H5
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'video/*';
            input.onchange = async (e) => {
                const videoFile = e.target.files[0];
                console.log(videoFile)
                console.log("压缩前:", videoFile.size)
                if (videoFile.size > 500 * 1024 * 1024) {
                    uni.showToast({
                        title: `视频大小超过500MB，请重新上传`,
                        icon: 'none'
                    });
                    return;
                }
                if (!videoFile) return;
                this.handleUploadCompress(URL.createObjectURL(videoFile), videoFile.name)
            };
            input.click();
            // #endif 

            // #ifdef APP-PLUS
            const cameraGranted = await permission.requestCameraPermission();
            const storageGranted = await permission.requestStoragePermission();
            if (!(cameraGranted && storageGranted)) return;
            uni.chooseVideo({
                count: 1,
                sourceType: ['camera', 'album'],
                compressed: false, // 是否压缩视频
                success: async (res) => {
                    let compressRes = {};
                    if (res.size > this.size) {
                        uni.showToast({
                            mask: true,
                            icon: 'none',
                            title: `只能上传${this.size / 1024 / 1024}MB以内的视频`
                        });
                        return;
                    }
                    try {
                        uni.showToast({
                            mask: true,
                            icon: 'none',
                            title: '视频压缩中...'
                        });
                        // 调用uni视频压缩API
                        compressRes = await new Promise((resolve, reject) => {
                            uni.compressVideo({
                                src: res.tempFilePath, // 原始视频路径
                                quality: 'low', // 压缩质量：low/medium/high
                                success: resolve,
                                fail: reject
                            });
                        });
                        console.log('选中的视频:', res);
                        console.log('压缩后的视频:', compressRes)
                        this.handleUploadCompress(compressRes.tempFilePath)
                    } catch (err) {
                        uni.hideLoading();
                        uni.showToast({
                            title: '视频压缩失败，请重新选择',
                            icon: 'none'
                        });
                        console.error('视频压缩错误:', err);
                        return; // 压缩失败则终止后续流程
                    }
                }
            });
            // #endif
        },
        // 从后端获取阿里云上传凭证
        getAliyunUploadAuth(fileName, fileSize) {
            return new Promise((resolve, reject) => {
                // 调用后端接口获取上传凭证
                uni.request({
                    url: config.apiUrl + '/parent/oss/multipart_upload_id',
                    method: 'POST',
                    header: this.getHeader(),
                    data: {
                        name: fileName,
                        fileSize,
                        fileType: 'video',
                        student_id: store.getters.studentInfo.student_id
                    },
                    success: (res) => {
                        if (res.data.code === 1) {
                            // 凭证信息通常包含: uploadAddress, uploadAuth, videoId等
                            resolve(res.data.data);
                        } else {
                            reject(new Error(res.data.msg || '获取上传凭证失败'));
                        }
                    },
                    fail: (err) => {
                        reject(err);
                    }
                });
            });
        },
        // 视频分片
        handleUploadCompress(tempFilePath, n) {
            let fileName = n;
            // #ifdef APP-PLUS
            let name = tempFilePath.substring(tempFilePath.lastIndexOf('/') + 1);
            fileName = Date.now() + '_' + name;
            // #endif

            // 获取文件信息
            uni.getFileInfo({
                filePath: tempFilePath,
                success: (fileInfo) => {
                    // #ifdef H5
                    const fileSize = fileInfo.size;
                    const totalChunks = Math.ceil(fileSize / this.chunkSize);

                    // 从后端获取凭证
                    this.getAliyunUploadAuth(fileName, fileSize).then(auth => {
                        this.authObj = { ...auth, name: fileName };
                        this.$forceUpdate();
                        //打开进度条
                        this.percent = 0;
                        this.openProgress();
                        // 开始分片上传
                        this.uploadChunksToAliyun({
                            tempFilePath,
                            fileSize,
                            totalChunks,
                            fileName,
                            auth
                        }).then(result => {
                            console.log('上传完成:', result);
                            this.$emit('handleUpload', result);
                        }).catch(err => {
                            console.error('上传失败:', err);
                        }).finally(() => {
                            this.closeProgress();
                        });
                    }).catch(err => {
                        console.error('获取上传凭证失败:', err);
                    });
                    // #endif
                    // #ifdef APP-PLUS
                    this.openProgress();
                    const uploadTask = uni.uploadFile({
                        url: config.apiUrl + '/upload/file',
                        filePath: tempFilePath,
                        name: 'file',
                        header: this.getHeader(),
                        success: (uploadRes) => {
                            const res = JSON.parse(uploadRes.data)
                            if (res.code === 1) {
                                this.$emit('handleUpload', res.data)
                            }
                        },
                        fail: (err) => {
                            uni.showToast({
                                mask: true,
                                icon: 'none',
                                title: err
                            })
                        },
                        complete: () => {
                            this.closeProgress()
                        }
                    });

                    // 监听上传进度
                    uploadTask.onProgressUpdate((res) => {
                        console.log('上传进度', res.progress);
                        this.percent = res.progress;
                    });
                    // #endif
                },
                fail: (err) => {
                    console.error('获取文件信息失败:', err);
                }
            });
        },
        // 分片上传到阿里云
        uploadChunksToAliyun(params) {
            const { tempFilePath, fileSize, totalChunks, fileName, auth } = params;
            return new Promise((resolve, reject) => {
                // 上传分片的递归函数
                const uploadChunk = (chunkIndex) => {
                    if (this.isCancelUpload) return;
                    const start = (chunkIndex - 1) * this.chunkSize;
                    const end = Math.min(start + this.chunkSize, fileSize);
                    // 读取分片
                    fetch(tempFilePath)
                        .then(response => response.blob())
                        .then(blob => {
                            // 切割出当前分片
                            const chunkBlob = blob.slice(start, end);
                            // 使用FileReader读取分片内容
                            const reader = new FileReader();
                            reader.onload = (e) => {
                                // 读取完成后上传分片
                                this.uploadSingleChunk({
                                    chunkData: e.target.result,
                                    chunkIndex,
                                    totalChunks,
                                    fileName,
                                    fileSize,
                                    auth
                                }).then((data) => {
                                    if (!data.is_complate) {
                                        // 继续上传下一个分片
                                        const n = Number((100 / totalChunks).toFixed(2));
                                        this.percent = Number(Math.min(this.percent + n, 100).toFixed(2));
                                        uploadChunk(chunkIndex + 1);
                                    } else {
                                        this.percent = 100;
                                        resolve(data)
                                    }
                                }).catch(err => {
                                    reject(err)
                                    console.error(`分片 ${chunkIndex + 1} 上传失败:`, err);
                                });
                            };

                            // 读取分片（转换为ArrayBuffer）
                            reader.readAsArrayBuffer(chunkBlob);
                        })
                        .catch(err => {
                            console.error('读取文件失败:', err);
                        });
                };

                // 开始上传第一个分片
                uploadChunk(1);
            });
        },

        // 上传单个分片的具体实现
        uploadSingleChunk(params) {
            const { chunkData, chunkIndex, totalChunks, fileName, fileSize, auth } = params;
            return new Promise((resolve, reject) => {
                // 创建FormData对象
                const formData = new FormData();
                const blob = new Blob([chunkData])
                blob.name = fileName;
                formData.append('file', blob);
                formData.append('upload_id', auth.upload_id);
                formData.append('tag', auth.tag);
                formData.append('chunk_size', this.chunkSize);
                formData.append('file_size', fileSize);
                formData.append('chunk', chunkIndex);
                formData.append('chunks', totalChunks);
                formData.append('name', fileName);
                formData.append('student_id', store.getters.studentInfo.student_id);
                console.log(`正在上传分片 ${chunkIndex}/${totalChunks}`);

                fetch(config.apiUrl + '/parent/oss/multipart', {
                    method: 'POST',
                    headers: this.getHeader(),
                    body: formData
                }).then(response => response.json())
                    .then(result => {
                        if (result.code === 1) {
                            resolve(result.data || {});
                        } else {
                            reject(new Error(result.msg || `分片 ${chunkIndex} 上传失败`));
                        }
                    })
                    .catch(err => {
                        reject(err);
                    });
            });
        },
        // 打开进度条弹窗
        openProgress() {
            this.$refs.uploadProgress.openDialog()
        },
        // 关闭进度条弹窗
        closeProgress() {
            this.$refs.uploadProgress.closeDialog()
        },
        handleCancel() {
            this.isCancelUpload = true;
            commonApi.abortMultipart(this.authObj).then(res => {
                if (res.data.code === 1) {
                    this.isCancelUpload = false;
                }
            })
        },
        /**视频上传------end */

        /******************************************************* */

        /**录音上传------start */
        /**录音上传 --只支持app------start */
        async chooseAudio() {
            const audioGranted = await permission.requestRecordAudioPermission();
            if (!audioGranted) return;
            this.$refs.audioModal.onOpen();
        },
        // 上传音频
        handleAudio(file, callback) {
            console.log('回调', file)
            uni.showLoading({
                mask: true,
                icon: 'none',
                title: '上传中...'
            });
            uni.uploadFile({
                url: config.apiUrl + '/upload/file',
                filePath: file.file_path,
                header: this.getHeader(),
                name: 'file',
                formData: {},
                success: (val) => {
                    let res = JSON.parse(val.data);
                    this.$emit('handleUpload', { ...res.data, duration: this.formatTime(file.duration) });
                },
                complete: () => {
                    callback();
                    uni.hideLoading();
                }
            })
        },
        // 初始化音频
        initAudioContext() {
            // 销毁之前的音频上下文
            if (this.audioContext) {
                this.audioContext.destroy();
            }

            // 创建新的音频上下文
            this.audioContext = uni.createInnerAudioContext();

            // 监听音频事件
            this.audioContext.onPlay(() => {
                console.log('开始播放');
            });

            this.audioContext.onEnded(() => {
                console.log('播放结束');
                this.stopVoice();
            });

            this.audioContext.onError((err) => {
                console.error('音频播放错误:', err);
                uni.showToast({
                    title: '播放失败',
                    icon: 'none'
                });
                this.stopVoice();
            });

            this.audioContext.onWaiting(() => {
                console.log('音频加载中...');
            });

            this.audioContext.onCanplay(() => {
                console.log('音频可以播放');
            });
        },
        // 卸载音频上下文
        destroyAudioContext() {
            if (this.audioContext) {
                this.audioContext.stop();
                this.audioContext.destroy();
                this.audioContext = null;
            }
        },
        // 播放音频
        handleVoicePlay(index) {
            try {
                const audio = this.audioList[index];
                console.log('尝试播放音频:', audio);
                // 如果点击的是正在播放的语音，则停止播放
                if (this.currentPlayingIndex === index) {
                    this.stopVoice();
                    return;
                }

                // 如果有其他正在播放的语音，先停止
                if (this.currentPlayingIndex !== -1) {
                    this.stopVoice();
                }

                // 开始播放当前语音
                this.currentPlayingIndex = index;

                if (!this.audioContext) {
                    this.initAudioContext();
                }

                this.audioContext.src = audio.file_path;

                // 播放音频
                this.audioContext.play();
                // 更新UI
                this.$forceUpdate();

            } catch (error) {
                console.error('播放音频失败:', error);
                uni.showToast({
                    title: '播放失败',
                    icon: 'none'
                });
                this.stopVoice();
            }
        },
        //停止当前播放的语音
        stopVoice() {
            if (this.currentPlayingIndex !== -1) {
                // 停止播放
                this.audioContext.stop();

                // 更新状态
                this.currentPlayingIndex = -1;
            }
        },
        // 格式化时间（秒转 分:秒）
        formatTime(seconds) {
            const min = Math.floor(seconds / 60);
            const sec = Math.floor(seconds % 60);
            return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
        },
        /**录音上传------end */

        /******************************************************* */
        /**文档上传------start */
        async chooseFile() {
            // #ifdef APP-PLUS
            const storageGranted = await permission.requestStoragePermission();
            if (!storageGranted) return;
            plus.io.chooseFile({
                title: '选择文件',
                filter: '*',  // 允许的文件类型  
                multiple: false, // 是否允许多选  
            }, (res) => {
                if (res.files.length > 0) {
                    const file = res.files[0];
                    // 拿到文件路径后，可用 uni.uploadFile 上传
                    this.handleUploadFiles(file);
                }
            });

            // #endif
            // #ifdef H5
            uni.chooseFile({
                count: 9,
                extension: utils.documentExt(),
                success: async (res) => {
                    const files = res.tempFiles;
                    if (files.length === 0) return;

                    uni.showLoading({
                        mask: true,
                        icon: 'none',
                        title: '正在上传文件...'
                    });

                    try {
                        for (let i = 0; i < files.length; i++) {
                            uni.showLoading({
                                mask: true,
                                icon: 'none',
                                title: `正在上传第 ${i + 1}/${files.length} 个文件...`
                            });

                            // 等待当前文件上传完成
                            await this.handleUploadFiles(files[i].path);
                        }

                    } catch (err) {
                        console.error('上传过程出错:', err);
                        uni.showToast({
                            title: '上传失败',
                            icon: 'none'
                        });
                    } finally {
                        uni.hideLoading();
                    }
                },
                fail: (err) => {
                    console.error('App 选择文件失败：', err);
                    uni.showToast({ title: '选择文件失败', icon: 'none' });
                }
            });
            // #endif
        },

        // 单个文件上传
        handleUploadFiles(filePath) {
            return new Promise((resolve, reject) => {
                uni.uploadFile({
                    url: config.apiUrl + '/upload/file',
                    name: 'file',
                    filePath: filePath,
                    header: this.getHeader(),
                    formData: {},
                    success: (uploadRes) => {
                        const res = JSON.parse(uploadRes.data)
                        if (res.code === 1) {
                            this.$emit('handleUpload', res.data);
                            resolve(res.data);
                        } else {
                            uni.showToast({
                                mask: true,
                                icon: 'none',
                                title: res.message,
                                duration: 2000
                            });
                            resolve(); // 失败继续处理下一个
                            //  reject(res.message) //失败停止上传
                        }
                    },
                    fail: (err) => {
                        console.log(err);
                        uni.showToast({
                            mask: true,
                            icon: 'none',
                            title: err.message || '上传失败',
                            duration: 2000
                        });
                        reject(res.message) //失败停止上传
                    }
                })
            });
        },
        /**文档上传------end */

        // 删除文件
        deleteFile(filePath) {
            this.$emit('handleDelted', filePath);
        },
        // 视频播放
        previewVideo(data) {
            this.$refs.playerVideo.open({
                url: data.file_path,
                poster: data.poster
            });
        },
        // 查看大图
        previewImage(data) {
            uni.previewImage({
                current: 1,
                urls: [data.file_path]
            });
        },
    }
}
</script>

<style lang="scss" scoped>
.upload {
    background-color: #fff;
}

.choose-wrap {
    display: flex;
    background: #F6F6F6;
    border-radius: 5rpx;
    height: 80rpx;
    align-items: center;
    justify-content: space-between;
    color: #0F8BFF;
    margin-bottom: 33rpx;

    .choose-item {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: 1;
        border-right: 1px solid #D7D7D7;

        &:last-child {
            border-right: none;
        }
    }

    .icon {
        width: 30rpx;
        height: 30rpx;
        line-height: 26rpx;
        text-align: center;
        margin-right: 7rpx;
        font-size: 30rpx !important;
        color: #fff;
        background-color: #0F8BFF;
        border-radius: 50%;
        margin-top: 2rpx;
        box-sizing: border-box;
    }
}

.horizontal-line {
    height: 1px;
    background-color: #f1f1f1;
}


.file-list {
    display: flex;
    flex-wrap: wrap;
    margin-top: 30rpx;

    .file-item {
        position: relative;
        margin-right: 30rpx;
        height: 120rpx;
        margin-bottom: 30rpx;
    }

    .img,
    .video-wrap {
        width: 120rpx;
        height: 120rpx;
        border-radius: 10rpx;
        background: #f0f0f0;
        overflow: hidden;
        position: relative;

        .video {
            width: 100%;
            height: 100%;
        }

        .play {
            position: absolute;
            left: 0;
            bottom: 0;
            right: 0;
            top: 0;
            z-index: 1;

            &::before {
                content: '';
                position: absolute;
                border-top: 25rpx solid transparent;
                border-bottom: 25rpx solid transparent;
                border-left: 40rpx solid white;
                top: 50%;
                left: 55%;
                transform: translate(-50%, -50%);
                transition: all 0.3s ease;
                z-index: 3;
            }
        }
    }

    .close {
        position: absolute;
        width: 28rpx;
        height: 28rpx;
        line-height: 28rpx;
        border-radius: 50%;
        font-size: 24rpx !important;
        background: #F6F6F6;
        color: #D5D5D5;
        text-align: center;
        right: -14rpx;
        top: -14rpx;
        width: 30rpx;
        height: 30rpx;
        z-index: 5;
    }

    .audio {
        margin-right: 10rpx;
        font-size: 20rpx;
        color: $app-color-primary;
        display: flex;
        align-items: center;

        .bg {
            position: relative;
            width: 160rpx;
            background: $app-color-primary;
            padding: 8rpx 16rpx;
            margin-right: 10rpx;
            border-radius: 10rpx;
            display: flex;
            align-items: center;

            .player {
                height: 30rpx;
                flex-shrink: 0;
                margin: 10rpx;
            }

            text {
                flex-grow: 1;
                color: white;
            }

            .close {
                right: 0;
                top: 0;
                flex-shrink: 0;
            }
        }
    }
}

.document-list {
    margin-top: 30rpx;

    .document-item {
        position: relative;
        margin-bottom: 30rpx;
        display: flex;
        align-items: center;

        .audio {
            width: 340rpx;
            height: 74rpx;
            display: flex;
            align-items: center;
            padding-left: 30rpx;
            background: #9BFE88;
            border-radius: 5rpx;

            .audio-img {
                width: 28rpx;
                height: 28rpx;
                margin-right: 7rpx;
            }
        }

        .download-name {
            flex: 1;
        }

        &:last-child {
            margin-bottom: 0;
        }
    }
}

.remove {
    width: 38rpx;
    height: 38rpx;
    line-height: 38rpx;
    border-radius: 50%;
    font-size: 32rpx !important;
    background: #F6F6F6;
    color: #D5D5D5;
    text-align: center;
}
</style>