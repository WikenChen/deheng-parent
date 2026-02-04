<template>
    <view class="home">
        <ui-page ref="uiPage" pageType="ui-page" marginTop="0">
            <view class="home-page">
                <!-- 基本信息 -->
                <view class="info">
                    <!-- 学生信息 -->
                    <view class="student-info">
                        <navigator url="/pages/student-list/student-list">
                            <image class="student-head" mode="aspectFit" :src="studentInfo.student_photo.file_path || '/static/images/default_head.png'" />
                        </navigator>
                        <view class="student-content">
                            <view class="student-name">{{ studentInfo.student_name }}</view>
                            <!-- 班级信息 -->
                            <view class="student-class">{{ studentInfo.grade_name }}{{ studentInfo.class_name }} {{ building_name }} {{ room_name }}
                            </view>
                        </view>
                        <navigator class="student-btn" url="/pages/student-list/student-list">
                            <image class="student-btn-img" src="/static/images/home/change.png" mode="scaleToFill" />
                            <view class="student-btn-text">切换</view>
                        </navigator>
                    </view>
                </view>
                <view class="app-card mb20">
                    <uni-swiper-dot :dots-styles="dotsStyles" :info="info" :current="current" mode="default">
                        <swiper class="swiper-box" @change="changeDot">
                            <swiper-item v-for="(page, num) in pageCount" :key="num">
                                <!-- 菜单列表 -->
                                <view class="home-menu">
                                    <view v-for="(item, index) in navList[num]" :key="index" class="home-menu-item" @click="handleJump(item)">
                                        <image class="home-menu-item__icon" :src="menuIconMap[item.code]" mode="widthFix"></image>
                                        <text class="home-menu-item__text">{{ item.text }}</text>
                                        <!-- 判断菜单项是否需要打开小程序 -->
                                        <view v-if="item.needOpenMiniProgram">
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
                                </view>
                            </swiper-item>
                        </swiper>
                    </uni-swiper-dot>
                </view>
                <view v-if="menuCodeList.includes('modules-pick')">
                    <view class="pl20 pr20 mb20">
                        <view class="pickerClass p20">
                            <picker @change="bindPickerChange" range-key="label" :range="messageList">
                                <image style="width:100%;height:140rpx" src="/static/images/home/banner.png" mode="widthFix" />
                            </picker>
                        </view>
                    </view>
                </view>
                <!-- 在校表现 -->
                <view class="pl20 pr20 mb20" v-if="menuCodeList.includes('modules-classmethods')">
                    <view class="app-card ph20">
                        <view class="app-title app-title--line">
                            <text class="app-title__text">在校表现</text>
                        </view>
                        <view class="summary">
                            <view class="summary-item">
                                <text class="summary-value">{{ summerInfo.score || 0 }}</text>
                                <text class="summary-text">本周得分</text>
                            </view>
                            <view class="summary-item">
                                <view style="width: 160rpx; height: 160rpx;">
                                    <ui-traffic-circle class="summary-circle" text-color="#00C086" front-color="#00C086" bg-color="#EDFBF6" font-size="14" unit="%" :value="summerInfo.positive && summerInfo.positive * 100" :max-value="100" />
                                </view>
                                <text>积极表现占比</text>
                            </view>
                            <view class="summary-item">
                                <navigator class="summary-value" url="/pages/classmethods/workbench">***</navigator>
                                <navigator class="summary-text" url="/pages/classmethods/workbench">查看更多</navigator>
                            </view>
                        </view>
                    </view>
                </view>

                <!-- 成绩报告 -->
                <view class="pl20 pr20 mb20" v-if="menuCodeList.includes('modules-achievement')">
                    <view class="app-card ph20">
                        <view class="app-title app-title--line">
                            <text class="app-title__text">成绩报告</text>
                            <navigator class="app-title__right-text" :url="$path.achievementList">更多</navigator>
                        </view>
                        <view class="page-list-wrap">
                            <achievementItem v-for="(item, index) in achievementList" :key="index" :item="item" @tap.stop="handleDetail(item)" />
                            <ui-empty v-if="achievementList.length == 0" />
                        </view>
                    </view>
                </view>

                <!-- 体育 -->
                <view class="pl20 pr20 mb20" v-if="menuCodeList.includes('modules-sports')">
                    <view class="app-card ph20">
                        <view class="app-title app-title--line">
                            <text class="app-title__text">智慧体育</text>
                            <navigator class="app-title__right-text" :url="$path.sportsIndex">更多</navigator>
                        </view>
                        <view class="page-list-wrap">
                            <sportsItem v-for="(item, index) in sportsList" :key="index" :item="item" />
                            <ui-empty v-if="sportsList.length == 0" />
                        </view>
                    </view>
                </view>

            </view>
        </ui-page>
    </view>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';
import * as performanceApi from '@/plugins/api/performance.js';
import * as achievementApi from '@/plugins/api/achievement.js';
import * as sportsApi from '@/plugins/api/sports.js';
import * as pickApi from '@/plugins/api/pick.js';
import * as featureSubscriptionApi from '@/plugins/api/featureSubscription.js';
import achievementItem from '@/pages/achievement/components/achievement-item.vue';
import sportsItem from '@/pages/sports/components/sports-item.vue';
import { payMixin } from "@/plugins/mixin.js";

export default {
    components: {
        achievementItem,
        sportsItem
    },
    mixins: [payMixin],
    data() {
        return {
            summerInfo: {},
            navList: [],
            pageCount: 0,
            info: [],
            menuIconMap: {
                'modules-pick': '/static/images/home/home_icon_1.png',
                'modules-classmethods': '/static/images/home/home_icon_2.png',
                'modules-growup': '/static/images/home/home_icon_3.png',
                'modules-timetable': '/static/images/home/home_icon_4.png',
                'modules-achievement': '/static/images/home/home_icon_5.png',
                'modules-homework': '/static/images/home/home_icon_7.png',
                'modules-absence': '/static/images/home/home_icon_6.png',
                'modules-attendance': '/static/images/home/home_icon_8.png',
                'modules-canteen': '/static/images/home/home_icon_9.png',
                'modules-chat-service': '/static/images/home/home_icon_10.png',
                'chat-room': '/static/images/home/home_icon_13.png',
                'message-notification': '/static/images/home/home_icon_14.png',
                'library-manage': '/static/images/home/home_icon_15.png',
                'modules-pick-parent': '/static/images/home/home_icon_16.png',
                'modules-process': '/static/images/home/home_icon_17.png',
                'modules-relay': '/static/images/home/home_icon_18.png',
                'modules-class-space': '/static/images/home/home_icon_19.png',
                'modules-sports': '/static/images/home/home_icon_20.png',
            },
            achievementList: [],
            sportsList: [],
            current: 0,
            dotsStyles: {
                selectedBackgroundColor: '#3395FF',
                backgroundColor: '#C5C5C5'
            },

            messageList: [{
                label: '家属已到校',
                value: 1
            },
            {
                label: '孩子已到校',
                value: 2
            },
            {
                label: '孩子已接走',
                value: 3
            },
            {
                label: '未接到孩子',
                value: 4
            }
            ],
            building_name: '',
            room_name: '',
            menuCodeList: []

        };
    },

    computed: {
        studentInfo() {
            return this.$store.getters.studentInfo;
        },
        userInfo() {
            return this.$store.getters.userInfo;
        },
    },

    onShow() {
        this.onRefresh();

    },
    async onLoad() {
        // #ifdef H5
        await this.getWxConfig({}, false);
        // #endif
    },
    methods: {
        launchAppWithParams(item) {
            return `${item.href}?uid=${this.userInfo.uid}&token=${this.userInfo.token}&com_id=${this.studentInfo.com_id}&corp_id=${this.studentInfo.corp_id}&student_id=${this.studentInfo.student_id}&room_id=${this.studentInfo.room_id}`;
        },
        async bindPickerChange(e) {
            const message = this.messageList[e.detail.value].label;
            try {
                const { data } = await pickApi.sendMsgTeacher({
                    message
                });
                uni.showModal({
                    showCancel: false,
                    content: data.message,
                })
            } catch (e) {
                console.error(e);
            }
        },
        changeDot(e) {
            this.current = e.detail.current;
        },
        async onRefresh(callback) {
            try {
                uni.showLoading({
                    mask: true,
                    icon: 'none',
                    title: '数据加载中...'
                });
                await this.getModulesList();
                await this.getSummary();
                await this.getAchievementList();
                await this.getSportsList();
                await this.getDormitory();
                callback && callback();
            } finally {
                uni.hideLoading();
            }

        },

        async initList(modules) {
            this.info = []
            this.navList = []
            this.pageCount = Math.ceil(modules.length / 8)
            for (let i = 0; i < this.pageCount; i++) {
                let moduleArr = modules.splice(0, 8);
                for (let index = 0; index < moduleArr.length; index++) {
                    let item = moduleArr[index];
                    // #ifdef H5
                    if (item.code === 'chat-room') {
                        const isPaymentRequired = await this.isPaymentRequired({ module_code: item.code, parent_uid: this.userInfo.uid });
                        if (!isPaymentRequired) {
                            moduleArr[index].needOpenMiniProgram = true
                        }
                    }
                    // #endif
                }
                this.navList.push(moduleArr)
                this.info.push({})
            }
        },

        async getModulesList() {
            try {
                const { data } = await commonApi.getModulesLists({}, false);
                if (data) {
                    if (data.data.length) {
                        this.menuCodeList = data.data.map(ele => ele.code);
                        const list = data.data.map(el => {
                            if (el.href.startsWith('/modules/')) {
                                el.href = el.href.replace('/modules/', '/pages/');
                            }
                            return el;
                        })
                        this.initList(list)
                    }
                }
            } catch (e) { }
        },
        // 获取宿舍
        async getDormitory() {
            try {
                const { data } = await commonApi.getDormitoryInfo({}, false);
                if (data.data.length != 0) {
                    this.building_name = data.data.building_name
                    this.room_name = data.data.room_name
                }
            } catch (e) { }
        },

        // 获取本周表现分数
        async getSummary() {
            try {
                this.summerInfo = await performanceApi.getPerformanceSummary({}, false)
            } catch (e) { }
        },

        // 获取学生成绩列表
        async getAchievementList() {
            try {
                const { data } = await achievementApi.getAchievementLists({ limit: 3, page: 1 }, false);
                this.achievementList = data.data.rows.slice(0, 3);
            } catch (e) { }
        },

        // 获取体育列表
        async getSportsList() {
            try {
                const { data } = await sportsApi.getSportsLists({ limit: 5, page: 1 }, false);
                this.sportsList = data.data.rows.slice(0, 5);
            } catch (e) { }
        },

        toJump(name) {
            return name.replace(/\-(\w)/g, function (all, letter) {
                return letter.toUpperCase();
            });
        },
        async handleJump(menu) {
            const { href, code } = menu;
            const isPaymentRequired = await this.isPaymentRequired({ module_code: code, parent_uid: this.userInfo.uid });
            if (isPaymentRequired) {
                const moduleCode = this.toJump(code);
                if (Object.keys(this.$path).includes(moduleCode)) {
                    const href = this.$path[moduleCode];
                    uni.navigateTo({ url: `${href}?menuCode=${code}` });
                }
            } else {
                // #ifdef H5
                if (code === 'chat-room') {
                    if (!this.payConfigLoading) {
                        uni.showModal({
                            title: "系统提示",
                            content: "加载微信组件失败，点击确定重新加载！",
                            success: (res) => {
                                if (res.confirm) {
                                    location.reload();
                                }
                            }
                        })
                    }
                    return;
                }
                // #endif
                if (href) {
                    // 外链
                    if (/^http:\/\//.test(href)) {
                        // #ifdef H5
                        return location.href = href;
                        // #endif
                    }
                    uni.navigateTo({ url: href })
                } else {
                    uni.showToast({
                        title: '功能开发中···',
                        icon: 'none',
                        duration: 2000
                    });
                }
            }
        },
        // 是否需要收费
        async isPaymentRequired(params) {
            const res = await featureSubscriptionApi.isPaymentRequired(params, false)
            return res.data.data.need_pay

        },
        handleDetail(row) {
            uni.navigateTo({
                url: `${this.$path.achievementDetail}?exam_id=${row.exam_id}&student_id=${this.studentInfo.student_id}`
            });
        }
    }
}
</script>

<style lang="scss" scoped>
@import './style/home.scss';
@import './style/home-bg.scss';

.swiper-box {
    height: 410rpx;
}

.pickerClass {
    box-sizing: border-box;
    background-color: white;
}

.info {
    background: url($home-bg) no-repeat;
}

.home {
    overflow-x: hidden !important;
}

.cover-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: transparent;
    z-index: 999;
}

.app-card {
    padding: 0;
}



.page-list-wrap {

    .list-item {
        border-bottom: 2px solid #ededed;

        &:last-child {
            border-bottom: none;
        }
    }
}
</style>