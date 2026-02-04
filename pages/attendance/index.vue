<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" title="学生考勤">
        <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
        <view class="attendance ph20">
            <view class="attendance-top">
                <view class="attendance-top-time">
                    <view class="attendance-top-time-left">日期</view>
                    <view class="attendance-top-time-right" @click.stop="handleSelectDate">
                        <view class="attendance-top-time-right-text">{{ form.date || '请点击选择日期' }}</view>
                        <image v-if="form.date" src="@/static/images/icons/close.png" class="upload-show-img-close" aria-hidden="true" @tap.stop="onRemove()"></image>
                        <view v-else class="triangle"></view>
                    </view>
                </view>
            </view>
            <scroll-view v-if="tableData.length" :style="{ height: 'calc(100vh - ' + (absenceTabHeight + absenceTopHeight + 16) + 'px)' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container">
                    <attendance-item v-for="item in tableData" :key="item.id" :item="item" :activeName="activeName" class="list-page-item"></attendance-item>
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
        <uni-calendar ref="calendar" :insert="false" :showMonth="false" :range="false" @confirm="onDateChange">
        </uni-calendar>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin';
import attendanceItem from './components/attendance-item.vue'
import utils from '@/plugins/utils.js'; // 封装的工具集

export default {
    mixins: [commonMixin],
    components: {
        attendanceItem
    },
    data() {
        return {
            postUrl: '/parent/pick/record/pager',
            tabs: [
                {
                    name: '进出宿舍',
                    active: 0
                },
                {
                    name: '进出校门',
                    active: 1
                }
            ],
            activeName: 0,
            form: {
                date: ''
            },
            absenceTabHeight: '',
            absenceTopHeight: ''
        }
    },
    mounted() {
        utils.getLabelData.call(this, '.absence-tab').then(res => {
            this.absenceTabHeight = Math.ceil(res.height)
        })
        utils.getLabelData.call(this, '.attendance-top').then(res => {
            this.absenceTopHeight = Math.ceil(res.height)
        })
    },
    onLoad(option) {
        if (option.tab) {
            this.activeName = Number(option.tab)
        }
        // this.form.date = this.getToday(new Date())
        this.getList()
    },
    methods: {
        handleSelectDate() {
            this.$refs.calendar.open();
        },
        onDateChange(e) {
            this.form.date = e.fulldate;
            this.$nextTick(() => {
                this.tableData = []
                this.searchData.page = 1
                this.getList()
            })
        },
        onTab(index) {
            this.tableData = []
            this.searchData.page = 1

            this.getList();
        },
        getList() {
            this.searchData.person_type = 2;
            this.searchData.data_from = this.activeName === 0 ? 'dormitory' : 'school';
            if (this.form.date) {
                this.searchData.start_time = `${this.form.date} 00:00:00`
                this.searchData.end_time = `${this.form.date} 23:59:59`
            }
            this.getData()
        },
        //获取今天日期
        getToday(date) {
            let y = date.getFullYear()
            let m = date.getMonth() + 1
            m = m < 10 ? '0' + m : m
            let d = date.getDate()
            d = d < 10 ? '0' + d : d
            return `${y}-${m}-${d}`
        },
        onRemove() {
            this.form.date = ''
            this.searchData.start_time = ''
            this.searchData.end_time = ''
            this.getList()
        }
    }
}
</script>

<style lang="scss" scoped>
.attendance {
    padding: 0 30rpx;
    background: #f6f6f6;

    &-top {
        background-color: #fff;
        width: 100%;
        // height: 200rpx;
        border-radius: 10rpx;
        display: flex;
        flex-direction: column;
        margin-bottom: 24rpx;

        &-time,
        &-name {
            flex: 1;
            display: flex;
            align-items: center;
            padding: 24rpx 35rpx;
            justify-content: space-between;
            color: #252d34;

            &-left {
                font-size: 32rpx;
            }

            &-right {
                display: flex;
                align-items: center;
                position: relative;

                &-text {
                    font-size: 32rpx;
                    color: #252d34;
                    font-weight: 700;
                    margin-right: 60rpx;
                }
            }
        }

        .border {
            border-bottom: 1px solid #ededed;
        }
    }
}

::v-deep .triangle {
    width: 0px;
    height: 0px;
    border: 15rpx solid transparent;
    border-top-color: rgba(37, 45, 52, 0.6);
    position: absolute;
    right: 0;
    top: 16rpx;

    &::after {
        content: '';
        display: inline-block;
        width: 100rpx;
        height: 30rpx;
        position: absolute;
        left: -166rpx;
        top: -25rpx;
        transform: scale(3);
    }
}

::v-deep .ui-page-body {
    padding-bottom: 0 !important;
}

.upload-show-img-close {
    position: absolute;
    right: 0;
    width: 30rpx;
    height: 30rpx;
    image-rendering: -webkit-optimize-contrast;
}
</style>