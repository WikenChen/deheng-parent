<template>
  <!-- 列表项 -->
  <view class="list-item">
    <view class="content">
      <view class="line">
        <text>{{ item.student_name || '-' }}</text>
        <view>
          <text style="margin-right: 20rpx;">{{ item.exam_item ? item.exam_item.item_name : '--' }}</text>
          <text class="score">{{ item.score || '-' }} {{ item.exam_item ? item.exam_item.unit : '-' }}</text>
        </view>
      </view>
      <view class="line txt" style="padding-bottom: 0;">{{ item.grade_name }}{{ item.class_name }}</view>
      <view class="line txt" style="padding-top: 0;">{{ item.create_time || '--' }}</view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  }
}
</script>

<style lang="scss" scoped>
.list-item {
  position: relative;
  background: #ffffff;
  border-radius: 10rpx;
  overflow: hidden;
  padding: 20rpx 28rpx;

  .content {
    border-radius: 10rpx;
    background: #fff;

    .line {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 28rpx;
      border-bottom: 1px solid #ececec;
      padding: 20rpx;

      .score {
        color: #0f8bff;
        font-size: 32rpx !important;
      }

      &.txt {
        border-bottom: none;
        color: #acb0b4;
      }
    }
  }
}
</style>