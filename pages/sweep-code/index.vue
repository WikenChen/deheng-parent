<template>
    <view class="index-view">
        <view class="index-view-title">校讯安视频电话</view>
        <view class="index-view-introduce">支持语音留言，语音通话，高清视频通话</view>
        <view class="index-view-img flex align-items">
            <img src="@/static/images/sweep-code/icon_phone.png" alt="" />
        </view>
        <view class="index-view-btn index-view-phone flex " @click="onPhoneEvent">
            <img src="@/static/images/sweep-code/phone.png" alt="" />
            手机号登录
        </view>
    </view>
</template>

<script>
import * as wxUtils from '@/plugins/wxutils.js';
import * as loginApi from '@/plugins/api/login.js';
export default {
    data() {
        return {
            isWeiXinBrower: false,
            loginData: {
                code: '',
                platform: 'parent'
            },
            formData: {
                openid: "",
                unionid: "",
            },
            isProcessing: false, // 添加：防止重复处理
            processed: false,    // 添加：标记是否已处理
            authRetryCount: 0    // 添加：授权重试计数
        }
    },
    onLoad(options) {
        console.log('页面加载，参数:', options);

        // 先检查是否已有登录信息，有则直接跳转
        const userInfo = uni.getStorageSync('userInfo');
        if (userInfo) {
            this.handleJump(userInfo);
            return;
        }

        // #ifdef H5
        this.isWeiXinBrower = wxUtils.isWeiXinBrower();
        if (this.isWeiXinBrower) {
            const params = wxUtils.getAuthCode();
            console.log('获取授权参数:', params);

            // 添加状态检查，防止重复处理
            if (params.code && !this.processed && !this.isProcessing) {
                this.loginData.code = params.code;
                this.wxLogin(params);
            } else if (!this.processed) {
                console.log('无有效code，发起授权');
                wxUtils.wxAuth2();
            }
        }
        // #endif
    },
    methods: {
        // 公众号登录
        async wxLogin(params) {
            // 防止重复调用
            if (this.isProcessing) {
                console.log('登录处理中，跳过重复调用');
                return;
            }

            this.isProcessing = true;

            try {
                console.log('开始微信登录，code:', this.loginData.code);
                const { data } = await loginApi.wxLogin({
                    ...this.loginData,
                });
                console.log(data, '微信授权信息');

                // code无效，重新授权（带重试限制）
                if ([40163, 40029].includes(data.code)) {
                    this.authRetryCount++;

                    if (this.authRetryCount > 2) {
                        console.error('授权重试次数过多，停止授权');
                        uni.showToast({
                            title: '授权失败，请稍后重试',
                            icon: 'none'
                        });
                        return;
                    }

                    console.log(`code无效，第${this.authRetryCount}次重新授权`);

                    // 清理URL参数后再授权
                    this.cleanUrlParams();

                    setTimeout(() => {
                        wxUtils.wxAuth2();
                    }, 1000);
                    return;
                }

                // 重置重试计数
                this.authRetryCount = 0;

                // 未绑定账号，转为账号登录
                if (data.code == 10087) {
                    this.formData.openid = data.data?.openid || '';
                    this.formData.unionid = data.data?.unionid || '';
                    uni.setStorageSync('wxInfo', {
                        openid: this.formData.openid,
                        unionid: this.formData.unionid,
                        session_key: data.data.session_key
                    });
                    console.log('未绑定账号，跳转手机号登录');
                    this.onPhoneEvent();

                } else {
                    // 授权成功
                    this.handleJump(data.data);
                }
            } catch (err) {
                console.error('登录失败:', err);
            } finally {
                this.processed = true;
                this.isProcessing = false;
            }
        },

        // 清理URL参数
        cleanUrlParams() {
            // #ifdef H5
            try {
                const url = new URL(window.location.href);
                if (url.searchParams.has('code') || url.searchParams.has('state')) {
                    // 创建新URL，移除code和state参数
                    const newUrl = `${url.origin}${url.pathname}`;
                    window.history.replaceState({}, '', newUrl);
                    console.log('已清理URL授权参数');
                }
            } catch (e) {
                console.warn('清理URL参数失败:', e);
            }
            // #endif
        },

        // 登录跳转
        handleJump(data) {
            // 标记为已处理，防止重复跳转
            this.processed = true;

            // 记住密码
            uni.setStorageSync('rememberData', this.remember ? {
                mobile: this.formData.mobile,
                password: this.formData.password,
                remember: this.remember
            } : null);

            // 修改用户头像信息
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
                // 使用 redirectTo 避免返回时重新授权
                let queryObj = {};

                // #ifdef H5
                const queryStr = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
                // #endif

                if (queryStr) {
                    queryStr.split('&').forEach(item => {
                        const [key, val] = item.split('=');
                        if (key && val) {
                            queryObj[key] = val;
                        }
                    });
                }
                const fullQuery = Object.entries(queryObj)
                    .map(([key, val]) => `${key}=${val}`)
                    .join('&');
                uni.redirectTo({
                    url: fullQuery ? `${this.$path.studentList}?${fullQuery}` : `${this.$path.studentList}`
                });
            } else {
                this.$store.commit('setUserInfo', data);
                let queryObj = {};

                // #ifdef H5
                const queryStr = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
                // #endif

                if (queryStr) {
                    queryStr.split('&').forEach(item => {
                        const [key, val] = item.split('=');
                        if (key && val) {
                            queryObj[key] = val;
                        }
                    });
                }
                const fullQuery = Object.entries(queryObj)
                    .map(([key, val]) => `${key}=${val}`)
                    .join('&');
                uni.redirectTo({
                    url: fullQuery ? `${this.$path.studentList}?${fullQuery}` : `${this.$path.studentList}`
                });

            }
        },

        // 手机号登录
        async onPhoneEvent() {
            // 标记为已处理
            this.processed = true;

            let queryObj = {};

            // #ifdef H5
            const queryStr = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
            // #endif

            // 解析查询字符串为对象
            if (queryStr) {
                queryStr.split('&').forEach(item => {
                    const [key, val] = item.split('=');
                    if (key && val) {
                        queryObj[key] = val;
                    }
                });
            }

            if (this.formData.openid) {
                queryObj.openid = this.formData.openid;
            }
            if (this.formData.unionid) {
                queryObj.unionid = this.formData.unionid;
            }

            const fullQuery = Object.entries(queryObj)
                .map(([key, val]) => `${key}=${val}`)
                .join('&');

            console.log('跳转到手机号登录页面');

            // 使用 redirectTo 避免返回时重新授权
            uni.redirectTo({
                url: fullQuery ? `/pages/sweep-code/phone?${fullQuery}` : `/pages/sweep-code/phone`
            });
        }
    }
}
</script>

<style lang="scss" scoped>
/* 样式保持不变 */
@import '~@/static/styles/sweep.scss';

.index-view {
    padding: 125rpx 65rpx 0 65rpx;

    &-title {
        color: $default-color;
        font-size: 40rpx !important;
        margin-bottom: 33rpx;
    }

    &-introduce {
        color: $default-color;
        font-size: 28rpx !important;
        margin-bottom: 124rpx;
    }

    &-img {
        flex-direction: column;
        margin-bottom: 142rpx;

        img {
            width: 316rpx;
            height: 390rpx;
            position: relative;
            z-index: 2;
        }

        &-base {
            width: 116rpx;
            height: 22rpx;
            background: #ccdaea;
            border-radius: 50%;
            margin-top: -10px;
            position: relative;
            z-index: 1;
        }
    }

    &-btn {
        border-radius: 10rpx;
        color: #fff;
        font-size: 30rpx;
        text-align: center;
        padding: 18rpx 0 18rpx 208rpx;
    }

    &-wechat {
        background-color: #5dc970;
        margin-bottom: 34rpx;

        img {
            width: 46rpx;
            margin-right: 12rpx;
        }
    }

    &-phone {
        background-color: $btn-color;
        margin-bottom: 34rpx;
        height: 80rpx;

        img {
            width: 46rpx;
            height: 44rpx;
            margin-right: 12rpx;
        }
    }

    &-illustrate {
        color: $default-color;
        font-size: 24rpx;
        border-radius: 50rpx;
        background-color: #fff;
        display: inline-block;
        padding: 10rpx 35rpx;

        a {
            text-decoration: none;
            color: #000;
        }
    }
}
</style>
