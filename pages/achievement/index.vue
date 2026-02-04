<template>
    <!-- 成绩查询 -->
    <view class="main-content">
        <view class="main-content-top">
            <view class="flex space-between index-module-head">
                <search-form v-model="searchData" :datas="inputList" @on-change="onSearch" @isOpen="computeHeight" />
            </view>
        </view>
        <view class="index-module-list">
            <scroll-view v-if="!isNull" @scroll="scroll" :scroll-top="scrollTop" class="index-module-list-scroll" :style="{ height: scrollHeight + 'px' }" enableBackToTop="true" scroll-y @scrolltolower="loadMore">
                <view v-for="(item) in tableData" :key="item.course_id" @tap.stop="handleDetail(item)">
                    <achievementItem :item="item" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <view v-else>
                <ui-empty />
            </view>
        </view>
    </view>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
import achievementItem from './components/achievement-item.vue';
export default {
    components: {
        achievementItem
    },
    mixins: [commonMixin],
    data() {
        return {
            postUrl: '/parent/exam/studyreport/exampager',
            inputList: [
                {
                    placeholder: '请选择考试时间',
                    type: 'date',
                    mode: 'range',
                    key: 'examtime',
                    key1: 'gte_exam_time',
                    key2: 'lte_exam_time',
                    defaultData: [],
                    data: []
                },
                {
                    placeholder: '请选择考试类型',
                    type: 'select',
                    key: 'exam_type',
                    defaultData: [],
                    data: [
                        { label: '周考', value: 1 },
                        { label: '月考', value: 2 },
                        { label: '期中考试', value: 3 },
                        { label: '期末考试', value: 4 },
                        { label: '会考', value: 5 },
                        { label: '限时作业', value: 6 }
                    ],
                },
                {
                    placeholder: '请选择学科',
                    type: 'select',
                    key: 'subject_id',
                    searchkey: 'subjects_id',
                    multiple: true,
                    searchType: 'string',
                    defaultData: [
                        // { label: '全部', value: '' },
                    ],
                    data: [],
                    url: '/parent/subjects/lists'
                }
            ],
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
    mounted() {
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });
    },
    onLoad() {
        // this.getData()
    },

    methods: {
        computeHeight() {
            this.initHeight('.main-content', '.main-content-top')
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
.index-module-head {
    margin-bottom: 0 !important;
}

.index-module-list {
    background: #f6f6f6 !important;
    padding: 0 !important;

    .list-item {
        background: #f6f6f6 !important;

        ::v-deep .title {
            .text {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis
            }
        }

        ::v-deep .content {
            background: #fff !important;
        }
    }
}

.achievement {
    &__bg {
        height: 290rpx;
        background: #ddd;
        width: 100%;
    }

    &-list {
        position: relative;
        margin-top: -80rpx;
        padding: 20rpx;

        &__item {
            margin-bottom: 20rpx;
        }
    }
}
</style>
