<template>
    <!-- 视频通话 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="transparent" color="#fff" :title="title" style="position: relative;">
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
            <view class="student-btn" @click="uploadFace">
                <view class="student-btn-img flex space-center align-items">
                    <image src="/static/images/sweep-code/user.png" mode="scaleToFill" />
                </view>
                <view class="student-btn-text">人脸采集</view>
            </view>
        </view>
        <view class="content package-content" :class="{ 'is-full': tabIndex != 0 }">
            <view v-if="chatPaymentType == 1">
                <view class="package-balance">
                    <view class="package-balance-t">可用余额（元）</view>
                    <view class="package-balance-num">{{ walletInfo.total_money || '0.00' }}</view>
                    <view class="package-balance-give flex align-items">
                        <image class="package-balance-give-species" src="/static/images/sweep-code/species.png" mode="scaleToFill" />
                        <text>含赠送{{ walletInfo.gift_money || '0.00' }}元</text>
                    </view>
                </view>
            </view>
            <view v-if="chatPaymentType == 2 && isNotEmpty(giftInfo.package)">
                <view class="package-residue">
                    <view class="duration flex align-items">
                        <text class="duration-l">套餐剩余时长</text>
                        <view class="duration-r" v-if="giftInfo.package_duration != '-1'">
                            <text>{{ giftInfo.package && giftInfo.package.package_duration }}</text>
                            分钟
                        </view>
                        <view class="duration-no-limit" v-if="giftInfo.package_duration == '-1'">: 不限时长</view>
                    </view>
                    <view class="mature">【{{ giftInfo.package && giftInfo.package.package_name }}】将于{{ giftInfo.package && giftInfo.package.end_time }}过期 </view>
                </view>
            </view>
            <view v-if="chatPaymentType == 2 && !isNotEmpty(giftInfo.package) && isNotEmpty(giftInfo.package_end_time)">
                <view class="package-residue">
                    <view class="duration flex align-items">
                        <text class="duration-l">套餐剩余时长</text>
                        <view class="duration-no-limit">: 不限时长</view>
                    </view>
                    <view class="mature">
                        <view class="package-buy-b-bottom-list">将于{{ giftInfo.package_end_time }}过期</view>
                    </view>

                </view>
            </view>
            <view v-if="chatPaymentType == 2 && !isNotEmpty(giftInfo.package) && !isNotEmpty(giftInfo.package_end_time)">
                <view class="package-none">
                    <view class="package-none-box flex space-center align-items">
                        <image class="package-none-box-image" src="/static/images/sweep-code/none.png" mode="scaleToFill" />
                        <view class="package-none-box-tc">暂无订阅套餐</view>
                        <view class="package-none-box-dy">可选择合适套餐进行订阅</view>
                    </view>
                </view>
            </view>
            <view :style="{
                'padding-bottom': chatPaymentType == 2 && tabIndex == 0 ? '40rpx' : '0'
            }" style="height:auto">
                <!-- 充值 -->
                <PayComponent :servicePay="walletInfo.call_price" v-if="chatPaymentType == 1 && tabIndex == 0" :config="payConfig" />
                <Recharge v-if="chatPaymentType == 1 && tabIndex == 1" :config="payConfig" />
                <!-- 充值 -->
                <!-- 套餐 -->
                <SetMeal v-if="chatPaymentType == 2 && tabIndex == 0" :config="payConfig" @successBuy="successBuy"></SetMeal>
                <!-- 套餐 -->
                <!-- 购买记录 -->
                <BuyRecord v-if="chatPaymentType == 2 && tabIndex == 1" :config="payConfig"></BuyRecord>
                <!-- 购买记录 -->
                <!-- <ui-empty v-if="chatPaymentType == 0" content="暂停开通套餐" /> -->
            </view>
            <view v-if="chatPaymentType == 1 && tableData.length > 0">
                <view class="recharge-buy">
                    <view class="recharge-buy-record flex space-center align-items">
                        <image class="recharge-buy-record-img" src="/static/images/sweep-code/record.png" mode="scaleToFill" />
                        <text>充值记录</text>
                    </view>
                    <view class="recharge-buy-log">
                        <view class="recharge-buy-log-list flex" v-for="(item, index) in tableData" :key="index">
                            <view class="recharge-buy-log-list-l flex space-center align-items">
                                <image class="recharge-buy-log-list-l-img" src="/static/images/sweep-code/info.png" mode="scaleToFill" />
                            </view>
                            <view class="recharge-buy-log-list-c">
                                <view class="recharge-buy-log-list-c-t">订单号：{{ item.order_sn }}</view>
                                <view class="recharge-buy-log-list-c-b" v-if="item.pay_time">{{ item.pay_time || '--' }}</view>
                            </view>
                            <view class="recharge-buy-log-list-r flex space-center align-items">
                                <view class="recharge-buy-log-list-r-t">{{ item.total_fee || '0.00' }}</view>
                                <view class="recharge-buy-log-list-r-b" v-if="item.pay_status_text">{{ item.pay_status_text || '--' }}</view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
            <view v-if="chatPaymentType == 2 && tableData.length > 0" :style="{
                'padding-bottom': chatPaymentType == 2 && tabIndex == 0 ? '40rpx' : '0'
            }">
                <view class="package-buy">
                    <view class="package-buy-t">已订阅套餐</view>
                    <view class="package-buy-b" v-for="(item, index) in tableData" :key="index">
                        <view class="package-buy-b-top flex align-items">
                            <image src="/static/images/sweep-code/supreme.png" mode="scaleToFill" />
                            <view class="package-buy-b-top-title">{{ item.content.package_name }}</view>
                        </view>
                        <view class="package-buy-b-bottom">
                            <view class="package-buy-b-bottom-list">通话时长：{{ item.content.package_duration == -1 ? '不限时长' : item.content.package_duration + '分钟' }}</view>
                            <view class="package-buy-b-bottom-list">留言数量：{{ item.content.package_number == -1 ? '不限量' : item.content.package_number + '条' }}</view>
                            <view class="package-buy-b-bottom-list">有效期限：{{ item.expires_time }}</view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
        <tooltip ref="tooltip" />
    </ui-page>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';
import * as chatApi from '@/plugins/api/chatService.js';
import PayComponent from './pay.vue';
import Recharge from './recharge.vue';
// import Consume from './consume.vue';
import SetMeal from './set-meal.vue';
import BuyRecord from './buy-record.vue';
// import uiPageMixin from '@/plugins/mixins/ui-page-mixin.js';
import { payMixin, commonMixin } from '@/plugins/mixin.js';

export default {
    mixins: [payMixin, commonMixin],
    components: {
        PayComponent,
        Recharge,
        // Consume,
        SetMeal,
        BuyRecord,
    },
    onLoad(option) {
        if (option.tabIndex) {
            this.tabIndex = option.tabIndex;
            this.sweep_code = option.sweep_code;
        }
    },
    data() {
        return {
            postUrl: '/parent/chat/order/pager',
            tabIndex: 0,
            walletInfo: {},
            userParams: {},
            title: '亲情电话',
            chatPaymentType: 0, // 0 禁用 1 充值 2 套餐
            call_type: null, // 拨打类型
            giftInfo: {}, // 套餐余额
            isLaunch: false,
            userParams: {},

            sweep_code: ''
        };
    },

    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            let studentInfo = uni.getStorageSync('studentInfo')
            return !this.sweep_code ? this.$store.getters.studentInfo : studentInfo;
        }
    },

    async mounted() {
        // #ifdef H5
        await this.getWxConfig(() => {
            this.isLaunch = true;
        });
        // #endif
        await this.setUserParams();
        await this.getSchoolSetting()
        await this.getWalletInfo();
        await this.getGiftInfo()
        await this.setChatorder();
        await this.onSearch(this.userChatorder);
    },

    methods: {
        async getSchoolSetting() {
            let obj = {
                com_id: this.studentInfo.com_id
            }
            if (this.sweep_code) {
                obj = {
                    ...obj,
                    student_id: this.studentInfo.student_id
                }
            }
            // 购买方式
            const res = await commonApi.getSchoolSetting(obj)
            this.chatPaymentType = res.data.data.find((ele) => ele.name === 'chat_payment_type').value;
            // this.chatPaymentType = 1;
            const callTypeElement = res.data.data.find((ele) => ele.name === 'call_type');
            this.call_type = callTypeElement ? callTypeElement.value : 'trtc';
        },
        setUserParams() {
            let obj = {
                user_type: '2',
                user_id: this.studentInfo.student_id,
                user_name: this.studentInfo.student_name
            }
            if (this.sweep_code) {
                obj = {
                    ...obj,
                    student_id: this.studentInfo.student_id
                }
            }
            this.userParams = {
                ...obj
            }
        },

        // 获取数据
        async getWalletInfo() {
            const {
                data
            } = await chatApi.getWalletInfo({
                ...this.userParams
            });
            this.walletInfo = data.data;
        },
        // 判断给定字段是否不是空对象、空数组或空字符串
        isNotEmpty(value) {
            if (value === null || value === undefined) {
                return false;
            } else if (typeof value === 'object' && !Array.isArray(value)) {
                // 如果是对象，检查是否有属性
                return Object.keys(value).length > 0;
            } else if (Array.isArray(value)) {
                // 如果是数组，检查长度是否大于0
                return value.length > 0;
            } else {
                // 其他情况下，判断是否为空字符串
                return value !== '';
            }
        },

        // 获取套餐余额
        async getGiftInfo() {
            const {
                data
            } = await chatApi.getGiftInfo({
                ...this.userParams
            });
            this.giftInfo = data.data
            let buyServe = this.isNotEmpty(this.giftInfo.package) // 是否购买套餐
            // this.isNotEmpty(this.studentInfo.student_photo) 是否上传照片
            // chatPaymentType == 1 金额  chatPaymentType == 2 套餐
            if (!this.giftInfo.has_photo && buyServe && this.chatPaymentType == 2) {
                this.successBuy()
            }
            if (!this.giftInfo.has_photo && this.chatPaymentType == 1) {
                this.successBuy()
            }
        },
        successBuy() {
            this.$refs.tooltip.open(
                {
                    msg: "请上传学生人脸相片，相片用于话机人脸识别！", showCancel: false,
                    confirm: () => {
                        const options = uni.getLaunchOptionsSync();
                        let query = new URLSearchParams(options.query).toString();
                        uni.navigateTo({
                            url: query != '' ? this.$path.uploadFace + `?${query}` : this.$path.uploadFace
                        });
                    }
                }
            )
        },
        onTabChange(index) {
            this.tabIndex = index;
        },
        launchAppWithParams() {
            return `pages/subscribe/subscribe?uid=${this.userInfo.uid}&token=${this.userInfo.token}&com_id=${this.studentInfo.com_id}&corp_id=${this.studentInfo.corp_id}&student_id=${this.studentInfo.student_id}&room_id=${this.studentInfo.room_id}`;
        },
        uploadFace() {
            const options = uni.getLaunchOptionsSync();
            let query = new URLSearchParams(options.query).toString();
            uni.navigateTo({
                url: query != '' ? this.$path.uploadFace + `?${query}` : this.$path.uploadFace
            });
        },
        setChatorder() {
            if (this.chatPaymentType == 1) {
                this.userChatorder = {
                    order_type: '0',
                    pay_status: 1,
                    refund_status: 0,
                    must_filed: 'content'
                }
            } else if (this.chatPaymentType == 2) {
                this.userChatorder = {
                    order_type: '2',
                    pay_status: 1,
                    refund_status: 0,
                    must_filed: 'content'
                }
            }

        },


        // async getList() {
        //     // 获取数据( chatPaymentType == 1 金额  chatPaymentType == 2 套餐)
        //     return chatApi.getChatorderList({
        //         ...this.searchData,
        //         ...this.userChatorder
        //     });
        // },
        // 主页
        homePageEvent() {
            uni.reLaunch({
                url: '/pages/home/index'
            });
        }

    }
};
</script>

<style scoped lang="scss">
@import '~@/static/styles/sweep.scss';

@font-face {
    font-family: 'MEDIUM';
    src: url('@/static/wxfont/DIN-MEDIUM.OTF');
    font-weight: normal;
    font-style: normal;
    font-display: swap;
}

.header {
    position: relative;
    height: 280rpx;
    font-size: 0;

    &-bg {
        position: fixed;
        left: 0;
        top: 0;
        width: 100%;
        height: 100%;
        z-index: 1;
    }

    &-content {
        width: 100%;
        height: 100%;
        position: relative;
        z-index: 10;
        display: flex;
        flex-direction: column;
        color: white;
        line-height: 1;
        padding: 80rpx 0 0 66rpx;
        flex-flow: row;

        .label {
            font-size: 28rpx !important;
            opacity: 0.9;
            margin-bottom: 20rpx;
        }

        .value {
            font-size: 26rpx;
            display: flex;
            align-items: center;
        }
    }
}

.content {
    position: absolute;
    width: 700rpx;
    top: 240rpx;
    left: 50%;
    transform: translateX(-50%);
    z-index: 20;
    overflow: hidden;
    border-radius: 10rpx;
    display: flex;
    flex-direction: column;
    background-color: white;
    padding-bottom: 28rpx;

    &.is-full {
        // bottom: 50rpx;
    }

    &-1 {}
}

.tab {
    padding: 16rpx 20rpx 12rpx;
    display: flex;
    background-color: white;
    align-items: center;
    margin-bottom: 28rpx;

    .tab-item {
        width: 33.33%;
        flex-shrink: 0;
        flex-grow: 1;
        text-align: center;
        color: #4b525d;
        position: relative;
        line-height: 68rpx;

        &.active {
            font-size: 32rpx;
            font-weight: bold;
            color: #2e3540;

            &::after {
                content: '';
                position: absolute;
                left: 50%;
                bottom: 0;
                width: 50rpx;
                height: 6rpx;
                border-radius: 4rpx;
                background-color: rgb(51, 149, 255);
                transform: translateX(-50%);
            }
        }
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

::v-deep .ui-page {
    // background-color: #f4f4f4;
    background-image: url('@/static/images/sweep-code/bg.png');
    background-repeat: no-repeat;
    background-size: cover;
    overflow: auto;
}

.package {
    width: 100%;
    height: 476rpx;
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

.package-content {
    top: 152rpx;
    background-color: transparent;
    padding-bottom: 0;

    .package-residue {
        width: 690rpx;
        border-radius: 10rpx;
        border: 1rpx solid #ffffff;
        background-color: rgba(255, 255, 255, 0.4);
        line-height: normal;
        padding-bottom: 30rpx;
        margin-top: 27rpx;

        .duration {
            width: 485rpx;
            height: 114rpx;
            background: #5dc970;
            border-radius: 10rpx 0px 100rpx 0px;
            font-size: 28rpx !important;
            padding-left: 35rpx;
            color: #fff;
            margin-bottom: 30rpx;

            &-l {
                line-height: normal;
                font-size: 32rpx !important;
            }

            &-r {
                margin-left: 40rpx;
                font-size: 30rpx !important;

                text {
                    font-size: 42rpx;
                    line-height: normal;
                }
            }
        }

        .mature {
            // padding-left: 24rpx;
            color: $default-color;
            font-size: 30rpx !important;
        }
    }

    .package-none {
        width: 690rpx;
        border-radius: 10rpx;
        border: 1rpx solid #ffffff;
        background-color: #ebf2fe;
        padding: 25rpx 0 31rpx 0;
        margin-top: 27rpx;

        &-box {
            flex-direction: column;

            &-image {
                width: 181rpx;
                height: 157rpx;
            }

            &-tc {
                font-size: 26rpx !important;
                color: $default-color;
                margin: 32rpx 0 19rpx 0;
            }

            &-dy {
                font-size: 26rpx !important;
                color: #6a7177;
            }
        }
    }

    .package-buy {
        // margin-top: 47rpx;
        color: $default-color;

        &-t {
            font-size: 32rpx !important;
            padding-left: 17rpx;
            margin-bottom: 24rpx;
        }

        &-b {
            width: 690rpx;
            // height: 248rpx;
            background: linear-gradient(268deg, #c1e5f0, #58a3f0);
            border-radius: 10rpx;
            padding: 17rpx 8rpx 8rpx 8rpx;
            margin-bottom: 26rpx;

            image {
                width: 50rpx;
                height: 45rpx;
                margin-right: 10rpx;
            }

            &:last-of-type {
                margin-bottom: 0;
            }

            &-top {
                padding: 0 0 21rpx 17rpx;

                &-title {
                    display: inline-block;
                    line-height: normal;
                    font-size: 32rpx !important;
                    color: #fff;
                }
            }

            &-bottom {
                // height: 160rpx;
                background: #ffffff;
                border-radius: 10rpx;
                padding: 26rpx 0 25rpx 34rpx;

                &-list {
                    line-height: normal;
                    margin-bottom: 24rpx;

                    &:last-of-type {
                        margin-bottom: 0;
                    }
                }
            }
        }
    }

    .package-balance {
        width: 690rpx;
        border-radius: 10rpx;
        border: 1rpx solid #fff;
        background-color: #10d187;
        line-height: normal;
        padding-bottom: 30rpx;
        margin-top: 27rpx;
        padding: 30rpx 26rpx 42rpx 55rpx;
        position: relative;

        &-t {
            font-size: 24rpx !important;
            color: #fff;
        }

        &-num {
            width: 150rpx;
            font-size: 68rpx !important;
            color: #fff;
            font-family: 'MEDIUM';
        }

        &-give {
            font-size: 24rpx !important;
            color: #fff;
            position: absolute;
            right: 26rpx;
            bottom: 42rpx;

            &-species {
                width: 28rpx;
                height: 28rpx;
                margin-right: 6rpx;
            }
        }
    }

    .recharge-buy {
        width: 688rpx;
        background: #ffffff;
        border-radius: 10rpx;

        &-record {
            width: 222rpx;
            background: linear-gradient(269deg, #fff4ea, #ffd6b8);
            padding: 17rpx 0 20rpx 0;
            border-radius: 10rpx 0rpx 58rpx 0rpx;

            text {
                color: #a76b3a;
                margin-left: 13rpx;
                font-size: 28rpx !important;
                line-height: normal;
            }

            &-img {
                width: 30rpx;
                height: 36rpx;
            }
        }

        &-log {
            &-list {
                padding: 26rpx 28rpx 26rpx 13rpx;
                border-bottom: 1rpx solid #d9e1e9;

                &:last-of-type {
                    border: none;
                }

                &-l {
                    // flex: 1;
                    width: 64rpx;
                    // height: 64rpx;
                    margin-right: 15rpx;

                    &-img {
                        width: 64rpx;
                        height: 64rpx;
                    }
                }

                &-c {
                    flex: 5;

                    &-t {
                        font-size: 26rpx !important;
                        color: $default-color;
                        margin-bottom: 16rpx;
                        line-height: normal;
                        font-weight: bold;
                    }

                    &-b {
                        font-size: 20rpx !important;
                        color: #8e949a;
                        line-height: normal;
                    }
                }

                &-r {
                    flex: 1;
                    flex-direction: column;

                    &-t {
                        font-size: 26rpx !important;
                        color: $default-color;
                        margin-bottom: 16rpx;
                        line-height: normal;
                        font-weight: bold;
                    }

                    &-b {
                        font-size: 20rpx !important;
                        color: #8e949a;
                        line-height: normal;
                    }
                }
            }
        }
    }
}
</style>