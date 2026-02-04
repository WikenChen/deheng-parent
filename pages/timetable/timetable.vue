<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="transparent" title=" " marginTop="0">
        <view class="main-content">
            <view class="main-content-top">
                <!-- <image class="timetable-bg" src="@/static/images/timetable/bg_timetable_top.png" mode="widthFix"></image> -->
                <view class="timetable-tab" v-if="weekList.length">
                    <view class="timetable-tab__item" :class="{ 'timetable-tab__item--active': item.week == weekItem.week }" v-for="(item, index) in weekList" :key="index" @click="onTabChange(item)">
                        {{ item.week_name }}
                    </view>
                </view>
            </view>

            <view class="pl20 pr20">
                <scroll-view v-if="tableData.length" :style="{ height: (scrollHeight - 20) + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore" class="timetable-content border-box">
                    <view class="list-page-container">
                        <TimetableItem v-for="(item, index) in tableData" :key="index" :item="item" :index="index" />
                    </view>
                </scroll-view>
                <ui-empty v-else></ui-empty>
            </view>
        </view>
    </ui-page>
</template>

<script>
import * as timetableApi from '@/plugins/api/timetable.js';
import { commonMixin } from '@/plugins/mixin.js';

import TimetableItem from './components/timetable-item.vue';

export default {
    components: { TimetableItem },
    mixins: [commonMixin],
    data() {
        return {
            allData: [],
            weekItem: null,
            weekList: []
        }
    },

    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },

    onLoad() {
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });;
    },

    methods: {
        onTabChange(weekItem) {
            this.weekItem = weekItem;
            let tableData = [];
            for (let i = 0; i < this.allData.length; i++) {
                let item = this.allData[i];
                let weekData = item.course_arrange.find(v => v.week == weekItem.week);
                if (weekData) {
                    let data = {
                        ...item,
                        course: weekData.course[0],
                        week: {
                            week: weekData.week,
                            week_date: weekData.week_date,
                            week_name: weekData.week_name
                        }
                    }
                    delete data.course_arrange;
                    tableData.push(data);
                }
            }
            this.tableData = tableData;
        },
        // 获取学生成绩列表
        async getData() {
            const studentInfo = this.$store.getters.studentInfo;
            const { data } = await timetableApi.getTimetableList({
                table_id: 0,
                template_id: 0,
                class_id: this.studentInfo.class_id,
                grade_id: this.studentInfo.grade_id,
                semester_id: this.studentInfo.semester_id
            });
            this.formatData(data.data);
        },

        formatData(data = []) {
            let weekList = [];
            for (let i = 0; i < data.length; i++) {
                if (data[i].course_arrange.length >= weekList.length) {
                    weekList = data[i].course_arrange;
                }
            }
            this.weekList = weekList;
            this.allData = data;
            // 下拉刷新的时候，取this.weekItem
            this.onTabChange(this.weekItem || this.weekList[0]);
        }
    }
}
</script>

<style lang="scss" scoped>
.timetable-header {
    font-size: 0;
    padding-bottom: 20rpx;
}

.timetable-bg {
    width: 100%;
    height: 376rpx;
}

.timetable-tab {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 16rpx;
    margin-bottom: 24rpx;

    &__item {
        width: 100rpx;
        height: 80rpx;
        padding-top: 28rpx;
        border-radius: 0px 0px 10px 10px;
        font-size: 28rpx;
        font-family: PingFang SC;
        font-weight: 400;
        text-align: center;
        margin: 0 8rpx;

        &--active {
            color: white;
            background-color: #76B1FF;
        }
    }
}

.timetable-content {
    background: #FFFFFF;
    border-radius: 10rpx;
    padding: 20rpx 24rpx;
}
</style>
