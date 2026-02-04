<template>
    <!-- growup-item  -->
    <view class="app-card p20">
        <template v-if="activeName === 'moral'">
            <view class="flex space-between align-items mb20">
                <view class="item-text">{{ item.moral_item_title || '--' }}</view>
                <view class="item-score" :class="[item.score > 0 ? 'font-success' : 'font-error']">{{ item.score > 0 ? '+' + item.score : item.score }} 分</view>
            </view>
            <view class="date">{{ item.occurrence_time || '--' }}</view>
            <upload-file :fileList="item.attachments" :isView="true" class="mt20" v-if="item.attachments && item.attachments.length" />
        </template>
        <template v-if="activeName === 'reward'">
            <view class="growup-item-title">
                <view class="growup-item-title-left">获奖等次:</view>
                <view class="growup-item-title-rigth">{{ item.reward_level || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">学生班级:</view>
                <view class="growup-item-text-rigth">{{ (item.grade_name + item.class_name) || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">作品名称:</view>
                <view class="growup-item-text-rigth">{{ item.work_name || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">参赛项目:</view>
                <view class="growup-item-text-rigth">{{ item.reward_name || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">获奖时间:</view>
                <view class="growup-item-text-rigth">{{ item.reward_time || '--' }}</view>
            </view>
        </template>
        <template v-if="activeName === 'job'">
            <view class="growup-item-title">
                <view class="growup-item-title-left">任职名称:</view>
                <view class="growup-item-title-rigth">{{ item.position || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">学生班级:</view>
                <view class="growup-item-text-rigth">{{ (item.grade_name + item.class_name) || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">所属学期:</view>
                <view class="growup-item-text-rigth">{{ item.semester_name || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">负责工作:</view>
                <view class="growup-item-text-rigth">{{ item.description || '--' }}</view>
            </view>
            <view class="growup-item-text">
                <view class="growup-item-text-left">任职日期:</view>
                <view class="growup-item-text-rigth">{{ item.tenure_start || '--' }} 至 {{ item.tenure_end || '--' }}</view>
            </view>
        </template>
    </view>
</template>

<script>
export default {
    props: {
        activeName: {
            type: [String, Number],
            default: ''
        },
        item: {
            type: Object,
            default: () => ({})
        }
    }
}
</script>

<style lang="scss" scoped>
.growup-item {

    // width: 100%;
    // background-color: #fff;
    // border-radius: 10rpx;
    // margin-bottom: 24rpx;
    // padding: 34rpx;
    // font-size: 28rpx;
    &-title,
    &-text {
        display: flex;
        margin-bottom: 24rpx;

        &-left {
            margin-right: 24rpx;
            color: #808a93;
            width: 140rpx;
        }

        &-rigth {
            color: #252d34;
            flex: 1;
        }

        &:last-child {
            margin-bottom: 0;
        }
    }

    &-title {
        margin-bottom: 36rpx;

        &-left,
        &-rigth {
            color: #252d34;
            font-weight: 700;
            font-size: 30rpx;
        }
    }
}

.item-text {
    color: #252d34;
}

.item-score {
    font-size: 36rpx !important;
}

.font-success {
    color: $app-color-success;
}

.font-error {
    color: $app-color-error;
}

.date {
    color: #808a93;
}
</style>