<template>
    <!-- 课堂表现 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="transparent" title="课堂表现">
        <view class="test main-content">
            <view class="main-content-top">
                <image class="bg" src="/static/images/top_bg_1.png"></image>
                <view class="classmethods-page ph20">
                    <view class="card">
                        <view class="card-top">
                            <image class="user-head" mode="aspectFit" :src="studentInfo.student_photo.file_path || '/static/images/default_head.png'"></image>
                            <text class="user-name">{{ studentInfo.student_name }}</text>
                            <view class="select-btn" @click="openCalendar">{{ fullTime || '请选择日期' }}
                                <image v-if="fullTime" src="@/static/images/icons/close.png" class="upload-show-img-close" aria-hidden="true" @tap.stop="refresh()"></image>
                                <view v-else class="triangle">></view>
                            </view>
                        </view>
                        <view class="card-bottom">
                            <view class="left">
                                <text class="title">+{{ summerInfo.plus_score || 0 }}</text>
                                <view class="value">
                                    <view class="circle circle--success"></view>
                                    表扬
                                </view>
                            </view>
                            <view class="center">
                                <view :class="[summerInfo.score >= 0 ? 'bd-green' : 'bd-yellow']" class="center-pie" style="width: 180rpx; height: 180rpx;">
                                    <view class="center-pie-bg">
                                        {{ summerInfo.score }}
                                    </view>
                                </view>
                                <text class="title">总分</text>
                            </view>
                            <view class="right">
                                <text class="title">{{ summerInfo.minus_score || 0 }}</text>
                                <view class="value">
                                    <view class="circle circle--error"></view>
                                    批评
                                </view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
            <scroll-view v-if="tableData.length" :style="{ height: scrollHeight + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container pl20 pr20">
                    <WorkbenchItem v-for="(item, index) in tableData" :key="index" :item="item" class="list-page-item" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
        <uni-calendar ref="calendar" :insert="false" :showMonth="false" :range="true" @confirm="onDateChange">
        </uni-calendar>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js'
import * as performanceApi from '@/plugins/api/performance.js';
import WorkbenchItem from './components/workbench-item.vue';

export default {
    components: {
        WorkbenchItem
    },
    mixins: [commonMixin],
    data() {
        return {
            postUrl: '/parent/student/performance/pager',
            summerInfo: {},
            date: { // 展示用的
                start_time: '',
                end_time: ''
            }
        };
    },
    computed: {
        fullTime() {
            if (!this.date.start_time) {
                return '';
            }
            return this.date.start_time + ' - ' + this.date.end_time;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },

    onLoad() {
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });
        this.getSummary()
    },
    methods: {
        async refresh(callback) {
            this.tableData = []
            this.searchData.page = 1
            this.searchData.start_time = ''
            this.searchData.end_time = ''
            this.date.start_time = ''
            this.date.end_time = ''
            await this.getData()
            await this.getSummary()
            if (callback) callback()
        },

        async getSummary() {
            const data = await performanceApi.getPerformanceSummary({
                start_time: this.searchData.start_time,
                end_time: this.searchData.end_time
            });
            this.summerInfo = data;
        },

        openCalendar() {
            this.$refs.calendar.open();
        },

        onDateChange(e) {
            if (e.range.before && e.range.after) {
                this.tableData = []
                this.searchData.page = 1
                this.searchData.start_time = e.range.before + ' 00:00:00';
                this.searchData.end_time = e.range.after + ' 23:59:59';
                this.date.start_time = e.range.before;
                this.date.end_time = e.range.after;
                this.getData();
                this.getSummary();
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.classmethods-page {
    position: relative;
    z-index: 1;
    padding: 0rpx 28rpx 40rpx;
    padding-top: 40rpx;

    .card {
        background: #FFFFFF;
        border-radius: 10rpx;

        &-top {
            padding: 20rpx 28rpx;
            display: flex;
            align-items: flex-start;

            .user-head {
                width: 122rpx;
                height: 122rpx;
                background: #F1F1F1;
                border-radius: 50%;
                margin-right: 18rpx;
            }

            .user-name {
                flex-grow: 1;
                font-size: 32rpx;
                font-family: Source Han Sans CN;
                font-weight: 400;
                color: #2D3137;
                padding-top: 24rpx;
            }

            .select-btn {
                position: relative;
                display: flex;
                align-items: center;
                top: 30rpx;
                margin-right: 30rpx;
                font-size: 24rpx;
                font-family: Source Han Sans CN;
                font-weight: 400;
                color: #48A1FF;
            }
        }

        &-bottom {
            padding: 0 28rpx 40rpx;
            display: flex;
            justify-content: space-between;

            .title {
                font-size: 36rpx;

                font-weight: 500;
                color: #353E47;
            }

            .value {
                font-size: 26rpx;
                font-family: Source Han Sans CN;
                font-weight: 400;
                color: #A0A4A9;
                margin-top: 30rpx;
            }

            .left {
                display: flex;
                align-items: flex-start;
                justify-content: flex-end;
                flex-direction: column;
            }

            .right {
                display: flex;
                align-items: flex-end;
                justify-content: flex-end;
                flex-direction: column;
            }

            .center {
                box-sizing: border-box;
                text-align: center;

                &-pie {
                    border-radius: 50%;
                    background-color: #fff;

                    display: flex;
                    align-items: center;
                    justify-content: center;

                    &-bg {
                        width: 130rpx;
                        height: 130rpx;
                        border-radius: 50%;
                        background-color: #F5F5F5;
                        color: #353E47;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 36rpx;
                    }
                }
            }
        }
    }

    .circle {
        display: inline-block;
        width: 14rpx;
        height: 14rpx;
        border-radius: 50%;
        margin-right: 8rpx;

        &--success {
            background: $app-color-success;
        }

        &--error {
            background: $app-color-error;
        }
    }

    .bd-green {
        border: 14rpx solid #00C086;
    }

    .bd-yellow {
        border: 14rpx solid #FAAD14;
    }
}

.test {
    position: relative;
}

.bg {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 0;
    width: 100%;
    height: 400rpx;
}

.upload-show-img-close {
    position: absolute;
    right: -40rpx;
    width: 30rpx;
    height: 30rpx;
    image-rendering: -webkit-optimize-contrast;
}

.triangle {
    position: absolute;
    right: -40rpx;
    top: 0;
    bottom: 0;
    line-height: 1;
    font-size: 34rpx;
}
</style>
