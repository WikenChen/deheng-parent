/**
 * 动态权限申请
 * 支持：电话、存储、录音、相机（视频）权限
 */
export default {
    PERMISSIONS: {
        CALL_PHONE: {
            name: 'android.permission.CALL_PHONE',
            desc: '调用您的电话功能，以便您快速拨打指定的电话号码？'
        },
        STORAGE: {
            read: 'android.permission.READ_EXTERNAL_STORAGE',
            write: 'android.permission.WRITE_EXTERNAL_STORAGE',
            desc: '读写您的存储，以便您添加或保存文档、照片、音视频等附件？'
        },
        RECORD_AUDIO: {
            name: 'android.permission.RECORD_AUDIO',
            desc: '调用您的麦克风，以便您添加音频附件？'
        },
        CAMERA: {
            name: 'android.permission.CAMERA',
            desc: '调用您的相机，以便您添加视频或照片附件？'
        }
    },

    // 检查单个权限是否授权
    checkSinglePermission(permission) {
        const Activity = plus.android.runtimeMainActivity();
        // Android 原生常量数值（PERMISSION_GRANTED = 0，PERMISSION_DENIED = -1）
        return Activity.checkSelfPermission(permission) === 0;
    },

    // 申请单个权限
    requestSinglePermission(permission) {
        return new Promise((resolve) => {
            if (uni.getSystemInfoSync().platform === 'ios') {
                resolve(true);
                return;
            }

            const Activity = plus.android.runtimeMainActivity();
            const permissionName = permission.name;
            const requestCode = this.getRequestCode(permissionName);

            // 监听权限申请结果
            Activity.onRequestPermissionsResult = (code, permissions, grantResults) => {
                if (code === requestCode) {
                    resolve(grantResults[0] === 0); // 0=授权，-1=拒绝
                }
            };

            // 发起权限申请
            plus.android.invoke(Activity, 'requestPermissions', [permissionName], requestCode);
        });
    },

    // 公共权限申请方法
    async _requestPermission(permission, checkFn) {
        if (uni.getSystemInfoSync().platform === 'ios') return true; // iOS 无需检查
        // 检查是否已授权（默认使用通用检查方法，可传入自定义检查函数）
        if (checkFn ? checkFn() : this.checkSinglePermission(permission.name)) {
            return true;
        }

        return new Promise((resolve) => {
            uni.showModal({
                title: '权限申请',
                content: `是否允许App${permission.desc}`,
                confirmText: '允许',
                cancelText: '拒绝',
                success: async (res) => {
                    if (res.confirm) {
                        const result = await this.requestSinglePermission(permission);
                        if (!result) {
                            this.showPermissionTips(permission.desc);
                        }
                        resolve(result);
                    } else {
                        resolve(false);
                    }
                }
            });
        });
    },

    // 存储权限
    requestStoragePermission() {
        const storagePerm = this.PERMISSIONS.STORAGE;
        // 存储权限的检查逻辑作为参数传入
        return this._requestPermission(
            { name: storagePerm.write, desc: storagePerm.desc },
            () => this.checkSinglePermission(storagePerm.read) || this.checkSinglePermission(storagePerm.write)
        );
    },

    // 电话权限
    requestCallPhonePermission() {
        return this._requestPermission(this.PERMISSIONS.CALL_PHONE);
    },

    // 录音权限
    requestRecordAudioPermission() {
        return this._requestPermission(this.PERMISSIONS.RECORD_AUDIO);
    },

    // 相机权限
    requestCameraPermission() {
        return this._requestPermission(this.PERMISSIONS.CAMERA);
    },

    // 申请失败后，引导去设置页
    showPermissionTips(desc) {
        uni.showToast({ title: '申请权限失败，请在系统应用设置中允许', icon: 'none' })
        // uni.showModal({
        //     title: '权限不足',
        //     content: `需要开启权限，请在系统设置中允许。`,
        //     confirmText: '去设置',
        //     cancelText: '取消',
        //     success: (res) => {
        //         if (res.confirm) {
        //             plus.runtime.openURL('app-settings:');
        //         }
        //     }
        // });
    },

    // 生成唯一请求码，避免冲突
    getRequestCode(permission) {
        let code = 1000;
        for (let i = 0; i < permission.length; i++) {
            code += permission.charCodeAt(i);
        }
        return code % 65535;
    }
};