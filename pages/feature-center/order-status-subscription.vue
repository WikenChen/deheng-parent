<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="分享">
        <view class="main">
            <view class="success-text" v-if="isPeyment">支付成功</view>
            <view class="wrapper">
                <view class="main-body">
                    <view class="welcome">
                        <img src="@/static/images/welcome.png" alt="">
                    </view>
                    <view class="copywriting">
                        <view class="text">{{ parent_name }}邀请您成为
                            <text style="color:orange">
                                “{{ studentInfo.student_name }}”
                            </text>
                            学生的家长
                        </view>
                        <view class="text" v-if="isPeyment">
                            为您已开通亲情电话功能。
                        </view>

                    </view>
                    <view class="qrcode">
                        <img src="@/static/images/feature-center/platform-qr-code.jpg" alt="" :show-menu-by-longpress='true'>
                    </view>
                    <view class="process-box">
                        <view>操作流程：</view>
                        <view> 1、长按图片识别二维码，并添加“智校服务平台”公众号</view>
                        <view> 2、点击“家长端”入口访问小程序</view>
                        <view> 3、向邀请人咨询添加的账号和密码</view>
                    </view>
                </view>

            </view>
            <view class="footer-btn">
                <button class="btn" @click="onShare" open-type="share">分享家长</button>
            </view>
        </view>

    </ui-page>
</template>

<script>
export default {
    data() {
        return {
            isPeyment: false, //是否支付
            parent_uid: '',
            parent_name: '',

        };
    },
    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },
    onLoad(options) {
        this.parent_uid = options.parent_uid
        this.parent_name = options.parent_name
        if (options.isPeyment) {
            this.isPeyment = true
        }
    },

    mounted() {

    },
    methods: {
        onShare() {
            uni.share({
                provider: "weixin",
                scene: "WXSceneSession",
                type: 1,
                title: "分享家长",
                success: function (res) {
                    console.log("success:" + JSON.stringify(res))
                },
                fail: function (err) {
                    console.log("fail:" + JSON.stringify(err))

                }
            });
        }
    }

}
</script>
<style lang="less" scoped>
.main {
    .wrapper {
        padding: 30rpx;

        .main-body {
            background: #FFFFFF;
            border-radius: 10rpx;

            .qrcode {
                margin-top: 106rpx;
                display: flex;
                justify-content: center;
                width: 100%;
                padding-bottom: 138rpx;

                img {
                    width: 216rpx;
                    height: 216rpx;
                }
            }

            .welcome {
                width: 100%;
                height: 214rpx;
                margin-bottom: 53rpx;

                img {
                    width: 100%;
                    height: 100%;
                }
            }

            .copywriting {
                display: flex;
                flex-direction: column;

                .text {
                    font-size: 28rpx;
                    font-weight: 500;
                    color: #2E3540;
                    display: flex;
                    justify-content: center;
                }
            }

            .process-box {
                display: flex;
                flex-direction: column;
                padding-left: 34rpx;
                padding-bottom: 44rpx;

                view {
                    font-size: 24rpx;
                    font-family: PingFang SC;
                    font-weight: 400;
                    color: #2E3540;
                }
            }
        }
    }

    .success-text {
        font-size: 36rpx;
        font-weight: 600;
        color: #4B525D;
        text-align: center;
        margin-top: 64rpx;
        margin-bottom: 56rpx;
    }

    .footer-btn {
        width: 100%;
        display: flex;
        justify-content: center;

        .btn {
            width: 690rpx;
            height: 88rpx;
            background: #3F8FFF;
            border-radius: 10rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 32rpx;
            font-family: PingFang SC;
            font-weight: 500;
            color: #FFFFFF;
        }
    }
}
</style>