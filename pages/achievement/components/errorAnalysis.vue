<template>
    <view class="achievement-module">
        <view class="title">错题解析</view>
        <view class="wrap">
            <uni-icons type="back" size="30rpx" class="icon" @click="handlePage('prev')"></uni-icons>
            <swiper class="scroll-wrap" :current="curDot">
                <swiper-item class="item-wrap" v-for="(el, index) in topicList" :key="index">
                    <view class="topic" v-for="item in el" :key="item.topic_id" :class="[(item.topic_id === currentTopic) ? 'active' : item.noShow ? 'opacity' : '']" @click="handleChangeTopic(item)">{{ item.question_number }}</view>
                </swiper-item>
            </swiper>
            <uni-icons type="forward" size="30rpx" class="icon" @click="handlePage('next')"></uni-icons>
        </view>
        <div v-if="rowDetail && rowDetail.content" class="over-auto" v-html="rowDetail.content"></div>
        <view v-else>暂无题干</view>
        <block v-if="rowDetail && [1, 2].includes(rowDetail.question_type)">
            <view v-for="(el, i) in rowDetail.options" :key="el" class="flex-box">
                <text>{{ optionsTitle[i] || i }}：</text>
                <div class="answer-option over-auto" v-html="el"></div>
            </view>
        </block>
        <view style="font-weight: 700;border-top:1px solid #e6e6e6;margin-top: 12px;padding-top: 6px;">试题解析</view>
        <div class="over-auto" v-html="rowDetail.topic_answer"></div>
        <view class="examine">
            <view class="examine-title">
                <!-- <text class="tag">{{rowDetail ? courseList.find(item=>item.course_id === rowDetail.course_id).course_name : '-'}}</text>
        <text class="title-txt">周期函数，函数的对称性周期函数，函数的对称性周期函数，函数的对称性</text> -->
            </view>
            <table class="table">
                <tr>
                    <th>本次错题</th>
                    <th>班级得分率</th>
                </tr>
                <tr v-if="rowDetail">
                    <td>第{{ rowDetail ? rowDetail.question_number || '-' : '-' }}题</td>
                    <td>{{ rowDetail ? rowDetail.class_correct_ratio : '-' }}%</td>
                </tr>
                <tr v-else>
                    <td colspan="2">暂无数据</td>
                </tr>
            </table>
        </view>
    </view>
</template>

<script>
import * as api from '@/plugins/api/achievement.js';
export default {
    props: {
        errorAnalysisData: {
            type: Array,
            default: () => []
        },
        courseList: {
            type: Array,
            default: () => []
        },
        studentId: {
            type: [Number, String],
            default: ''
        },
    },
    data() {
        return {
            topicList: [],
            optionsTitle: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],

            currentTopic: 0,
            rowDetail: {},

            curDot: 0
        }
    },
    methods: {
        // 切换错题
        handleChangeTopic(item) {
            if (item.noShow) return;
            this.currentTopic = item.topic_id;
            this._erroranalysisDetail(item);
        },
        // 获取错题详情
        _erroranalysisDetail(row) {
            const req = {
                exam_id: row.exam_id,
                course_id: row.course_id,
                student_id: this.studentId,
                topic_id: this.currentTopic
            }
            api.erroranalysisDetail(req).then(res => {
                this.rowDetail = res.data.data;
            })
        },
        // 切换页数
        handlePage(type) {
            if (type === 'prev') {
                if (this.curDot <= 0) {
                    this.curDot = 0;
                } else {
                    this.curDot--;
                }
            } else if (type === 'next') {
                if (this.curDot >= this.topicList.length - 1) {
                    this.curDot = this.topicList.length - 1;
                } else {
                    this.curDot++;
                }
            }
        },
        // 数组切割成二维数组，每组N个
        groupArray(array, n) {
            let index = 0;
            let newArray = [];

            //为了确保每个数组的长度统一N个，计算最后一个数组差的个数进行补足N个
            const comp = (n - (array.length % n)) < n ? (n - (array.length % n)) : 0;
            // let otherArr = new Array(comp).fill({topic_id: parseInt(new Date().getTime() * Math.random()), noShow: true});
            let otherArr = [];
            for (let i = 0; i < comp; i++) {
                otherArr.push({ topic_id: parseInt(new Date().getTime() * Math.random()), noShow: true });
            }
            let arr = array.concat(otherArr);

            while (index < arr.length) {
                newArray.push(arr.slice(index, index += n));
            }

            return newArray;
        }
    },
    watch: {
        errorAnalysisData(list) {
            if (list.length) {
                this.currentTopic = list[0].topic_id;
                this.curDot = 0;
                this._erroranalysisDetail(list[0]);
                this.topicList = this.groupArray(list, 6);
            } else {
                this.topicList.splice(0);
                this.rowDetail = null;
            }
        }
    }
}
</script>

<style scoped lang="scss">
.wrap {
    display: flex;
    align-items: center;

    .icon {
        margin-top: 10rpx;
    }
}

.scroll-wrap {
    flex: 1;
    background: #fff;
    margin: 20rpx 10rpx;
    height: 80rpx;

    ::v-deep .uni-scroll-view {
        padding-bottom: 8rpx;
    }

    ::v-deep .item-wrap {
        display: flex !important;
        align-items: flex-end;
        justify-content: center;
    }

    .topic {
        display: inline-block;
        width: 64rpx;
        height: 64rpx;
        line-height: 64rpx;
        border-radius: 4rpx;
        font-size: 28rpx;
        margin-right: 30rpx;
        text-align: center;
        vertical-align: bottom;
        background: #e6e6e6;

        &:last-child {
            margin-right: 0;
        }

        &.active {
            width: 80rpx;
            height: 80rpx;
            line-height: 80rpx;
            background: linear-gradient(256deg, #45aeff, #0f8bff);
            color: #fff;
        }

        &.opacity {
            opacity: 0;
        }
    }
}

.examine {
    margin-top: 20rpx;
    padding-top: 20rpx;
    border-top: 1px solid #e6e6e6;

    .examine-title {
        .tag {
            display: inline-block;
            text-align: center;
            margin-right: 10rpx;
            width: 80rpx;
            height: 48rpx;
            background: #4cd964;
            color: #fff;
            border-radius: 4rpx;
        }

        .title-txt {
            color: #353e47;
            font-size: 28rpx;
        }
    }
}

.flex-box {
    display: flex;
    align-items: center;

    .answer-option {
        flex: 1;
    }
}

.over-auto {
    overflow-x: auto;
}
</style>
<style>
@import '../style/style.css';
</style>