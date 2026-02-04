<template>
    <view class="download-item" @tap="download(downloadObj.file_path)">
        {{ downloadObj.name }}
    </view>
</template>

<script>
export default {
    props: {
        downloadObj: Object
    },
    methods: {
        download(url, header = {}) {
            uni.showToast({
                title: `正在下载“ ${this.downloadObj.name} ”`,
                duration: 1000,
                icon: 'none'
            })
            // 调用下载方法
            this.downloadAttachment(url, this.downloadObj.name);
        },
        /**
         * 通用附件下载方法
         * @param {string} url 附件下载链接
         * @param {string} fileName 文件名（可选）
         * @param {string} savePath 保存路径（可选）
         */
        async downloadAttachment(url, fileName, savePath) {
            // #ifdef MP-WEIXIN
            // 微信小程序
            uni.downloadFile({
                url: url,
                success: function (res) {
                    if (res.statusCode === 200) {
                        const fileSystemManager = uni.getFileSystemManager();
                        fileSystemManager.saveFile({
                            tempFilePath: res.tempFilePath,
                            filePath: savePath || `${wx.env.USER_DATA_PATH}/${fileName || 'download'}`,
                            success: function (saveRes) {
                                console.log('文件保存成功', saveRes.savedFilePath);
                                // 打开文件
                                uni.openDocument({
                                    filePath: saveRes.savedFilePath,
                                    success: function () {
                                        console.log('文件打开成功');
                                    },
                                    fail: function () {
                                        console.error('文件打开失败');
                                    }
                                });
                            },
                            fail: function () {
                                console.error('文件保存失败');
                            }
                        });
                    } else {
                        console.error('文件下载失败');
                    }
                },
                fail: function () {
                    console.error('文件下载失败');
                }
            });
            // #endif

            // #ifdef H5
            // H5 不支持直接指定下载路径，浏览器会将文件下载到用户默认的下载位置
            const arr = url.split('.');
            const ext = arr[arr.length - 1];
            if (ext === 'pdf') {
                try {
                    // 微信环境下优先尝试打开预览（避免下载拦截）
                    if (navigator.userAgent.includes('MicroMessenger')) {
                        // 直接跳转URL，微信会尝试内置预览
                        window.location.href = url;
                    } else {
                        // 非微信环境，走下载逻辑
                        const response = await fetch(url);
                        if (!response.ok) throw new Error('文件请求失败');

                        const blob = await response.blob();
                        const newUrl = window.URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = newUrl;
                        link.download = fileName || 'download.pdf'; // 明确后缀
                        link.click();

                        // 清理创建的URL对象
                        window.URL.revokeObjectURL(newUrl);
                    }
                } catch (error) {
                    console.error('PDF处理失败：', error);
                    // 提示用户（如：文件无法打开，请复制链接在浏览器中打开）
                    alert('文件加载失败，请尝试在外部浏览器打开链接');
                }
            } else {
                const link = document.createElement('a');
                link.href = url;
                link.download = fileName || 'download';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
            // #endif

            // #ifdef APP-PLUS
            // App
            let dtask = plus.downloader.createDownload(url, {
                filename: "file://storage/emulated/0/校讯安/" + this.downloadObj.name //利用保存路径，实现下载文件的重命名
            }, (d, status) => {
                //d为下载的文件对象
                if (status == 200) {
                    uni.hideLoading();
                    //下载成功,d.filename是文件在保存在本地的相对路径，使用下面的API可转为平台绝对路径
                    let fileSaveUrl = plus.io.convertLocalFileSystemURL(d.filename);
                    uni.showToast({
                        icon: 'none',
                        mask: true,
                        title: '已保存到文件夹：/校讯安/' + this.downloadObj.name, //保存路径
                        duration: 2000,
                    });
                    setTimeout(() => {
                        plus.runtime.openFile(d.filename); //选择软件打开文件
                    }, 2000);
                } else {
                    //下载失败
                    uni.hideLoading();
                    plus.downloader.clear(); //清除下载任务
                    uni.showToast({
                        icon: 'none',
                        mask: true,
                        title: '下载失败，请稍后重试',
                    });
                }
            })
            dtask.start();
            // #endif
        }

    }
}
</script>

<style scoped lang="scss">
.download-item {
    display: flex;
    align-items: center;
    padding: 0 30rpx;
    height: 88rpx;
    line-height: 1;
    background: #F6F6F6;
    border-radius: 5rpx;
    color: #69717A;
}
</style>
