<template>
  <view class="course-wrap">
    <view class="course-row" :class="[courseId != '' && 'radius']">
      <view class="course-col" v-if="powers.includes('is_score')">
        <view class="num"><text class="fs-big">{{ (courseId ? collectData.score : collectData.total_score) || 0 }}</text>/{{ collectData.full_score || 0 }}</view>
        <view class="txt">总分 / 满分</view>
      </view>
      <view class="course-col" v-if="powers.includes('is_class_rank')">
        <view class="num">{{ collectData.class_rank || '-' }}</view>
        <view class="txt">班级排名</view>
      </view>
      <view class="course-col" v-if="powers.includes('is_grade_rank')">
        <view class="num">{{ collectData.school_rank || '-' }}</view>
        <view class="txt">年级排名</view>
      </view>
      <view class="course-col" v-if="powers.includes('is_level')">
        <view class="num">{{ collectData.score_level || '-' }}</view>
        <view class="txt">等级</view>
      </view>
    </view>
    <view class="mark-list" v-if="courseId == '' && powers.includes('is_score')">
      <view class="mark-item" v-for="item in collectData.exam_course" :key="item.course_id">
        <text class="course">{{ item.course_name }}</text>
        <view class="mark-wrap">
          <block v-if="item.is_missing == 0">
            <text class="mark">{{ item.score }}</text>
            <text class="full-mark">/{{ item.full_score }}</text>
          </block>
          <view v-else>{{ item.is_missing_text }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    courseId: {
      type: [Number, String],
      default: 0
    },
    collectData: {
      type: Object,
      default: () => { }
    },
    powers: {
      type: Array,
      default: () => []
    }
  },
  onLoad() {

  },
}
</script>

<style scoped lang="scss">
.course-wrap {

  .course-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 30rpx;
    background: linear-gradient(268deg, #45AEFF, #0F8BFF);
    color: #fff;
    border-radius: 10rpx 10rpx 0 0;

    &.radius {
      border-radius: 10rpx !important;
    }

    .course-col {
      box-sizing: border-box;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      padding: 20rpx 0;
      font-size: 28rpx !important;

      .num {
        font-size: 30rpx !important;
        line-height: 1 !important;
        font-weight: 500;
        height: 60rpx;
        display: flex;
        align-items: flex-end;

        .fs-big {
          font-size: 44rpx !important;
        }
      }

      .txt {
        font-size: 20rpx !important;
        height: 60rpx;
        display: flex;
        align-items: center;
      }
    }
  }

  .mark-list {
    background: #fff;
    border-radius: 0 0 10rpx 10rpx;

    .mark-item {
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 30rpx;
      border-bottom: 1px solid #ECECEC;
      font-size: 28rpx;

      &:last-child {
        border-bottom: none;
        border-radius: 0 0 10rpx 10rpx;
      }

      .full-mark {
        font-size: 20rpx;
        color: #9FA6AC;
      }
    }
  }
}
</style>