<template>
    <view class="index-view">
        <view class="index-view-mobile tab-active">手机号登录</view>
        <view class="index-view-input-box">
            <view class="index-view-input-box-list mobile">
                <input class="uni-input" @input="phoneInput" v-model="form.mobile" placeholder="请输入手机号" />
            </view>
            <view class="index-view-input-box-list code flex align-items">
                <input class="uni-input" style="width: 65%;" v-model="form.code" placeholder="请输入验证码" />
                <button type="primary" @click="getCode" :disabled="codeDisabled">{{ !codeDisabled?'获取':'剩余 '+countdown+' 秒' }}</button>
            </view>
            <button class="confirm-login" @click="confirmLogin">确认登录</button>
        </view>
    </view>
</template>

<script>
import http from '@/plugins/http.js';
import appPath from '@/plugins/app-path.js';
import * as loginApi from '@/plugins/api/login.js';
export default {
    data() {
        return {
            form: {
                mobile: '',
                code: ''
            },
            countdown: 60,
            codeDisabled: false,
            countdownTime: null,
            loginData: {
                openid: '',
                unionid: '',
            }
        }
    },
    onLoad(options) {
        if (options) {
            this.loginData.openid = options.openid || 0
            this.loginData.unionid = options.unionid || 0
        }

    },
    methods: {
        phoneInput(val) {
            if (!!(/^1[23456789]\d{9}$/.test(val.detail.value))) {
                this.codeDisabled = false
            }
        },
        // 获取验证码
        async getCode() {
            if (!/^1[23456789]\d{9}$/.test(this.form.mobile)) {
                uni.showToast({
                    title: '请输入正确的手机号！',
                    icon: 'none'
                });
                return
            }
            this.codeDisabled = true
            this.countdownTime = await setInterval(() => {
                this.countdown--
                if (this.countdown <= 0) {
                    this.countdown = 60
                    this.codeDisabled = false
                    clearInterval(this.countdownTime)
                }
            }, 1000)
            await http.post(`/parent/exempt/bindstudent/send/smscode`,
                {
                    mobile: this.form.mobile,
                }
            ).then(res => {
                if (res.code == 1) {
                   
                } else {
                    uni.showToast({
                        title: res.data.message || '验证码发送失败',
                        icon: 'none'
                    });
                }
            })
        },
        confirmLogin() {
            let query = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
            if (!this.form.mobile) {
                uni.showToast({
                    title: '请输入手机号！',
                    icon: 'none'
                });
                return;
            }
            if (!this.form.code) {
                uni.showToast({
                    title: '请输入验证码！',
                    icon: 'none'
                });
                return;
            }

            http.post(`/passport/login/code`,
                {
                    mobile: this.form.mobile,
                    code: this.form.code,
                    ...this.loginData
                    // wx_code: this.$route.query.code
                }
            ).then(res => {
                let { data, code, message } = res.data
                if (code == 1) {
                    this.codeDisabled = false
                    if (data && data.photo) {
                        data.photo = data.photo[0] || {};
                    } else {
                        data && (data.photo = {});
                    }

                    let studentList = data && data.student_list;
                    data && delete data.student_list;
                    if (studentList && studentList.length) {
                        studentList.forEach(v => {
                            if (v.student_photo) {
                                v.student_photo = v.student_photo[0] || {};
                            } else {
                                v.student_photo = {};
                            }
                        });
                    }
                    this.$store.commit('setStudentList', studentList);
                    this.$store.commit('setUserInfo', data);
                    uni.setStorageSync('userMobile', this.form.mobile);
                    uni.setStorageSync('corpId', this.$route.query.corp_id);
                    if (studentList.length != 0) {
                        uni.navigateTo({
                            url: query != '' ? appPath.studentList + `?${query}` : appPath.studentList
                        });
                    } else {
                        uni.navigateTo({
                            url: query != '' ? appPath.bindingStudent + `?${query}` : appPath.bindingStudent
                        });
                    }
                } else {
                    uni.showToast({
                        title: message,
                        icon: 'none'
                    });
                }
            })
        },
        // 登录跳转
        handleJump(data) {
            // 修改用户头像信息，后端返回的头像是个数组，这里改为对象，方便获取
            if (data && data.photo) {
                data.photo = data.photo[0] || {};
            } else {
                data && (data.photo = {});
            }

            let studentList = data && data.student_list;
            data && delete data.student_list;

            if (studentList && studentList.length) {

                studentList.forEach(v => {
                    if (v.student_photo) {
                        v.student_photo = v.student_photo[0] || {};
                    } else {
                        v.student_photo = {};
                    }
                });

                this.$store.commit('setStudentList', studentList);
                this.$store.commit('setUserInfo', data);
                uni.navigateTo({
                    url: this.$path.studentList
                });

            } else {
                uni.showToast({
                    title: '暂无学生信息',
                    icon: 'none'
                });
            }
        },
    },
}
</script>

<style lang="scss" scoped>
@import '~@/static/styles/sweep.scss';
.index-view {
    padding: 32rpx 35rpx 0 35rpx;
    &-mobile {
        color: $default-color;
        font-size: 40rpx !important;
        position: relative;
        display: inline-block;
        margin-bottom: 55rpx;
        font-weight: 600;
    }
    &-input-box {
        width: 676rpx;
        border-radius: 20rpx;
        border: 2rpx solid #ffffff;
        padding: 81rpx 31rpx 68rpx 25rpx;
        // background-color: rgba(237, 244, 252, 0.6);
        background-color: rgba(255, 255, 255, 0.4);
        &-list {
            width: 620rpx;
            background: #ffffff;
            border-radius: 10rpx;
            font-size: 28rpx !important;
            &:first-of-type {
                margin-bottom: 36rpx;
            }
        }
        .mobile {
            padding: 26rpx 21rpx;
        }
        .code {
            padding: 8rpx 8rpx 8rpx 21rpx;
            justify-content: space-between;
            button {
                line-height: normal;
                margin: 0;
                padding: 23rpx 22rpx 23rpx 21rpx;
                font-size: 28rpx !important;
                // background-color: $btn-color;
                // color: #fff;
            }
        }
    }
    .confirm-login {
        margin-top: 119rpx;
        background-color: $btn-color;
        color: #fff;
        padding: 26rpx 0;
        line-height: normal;
        font-size: 30rpx !important;
    }
}
</style>
