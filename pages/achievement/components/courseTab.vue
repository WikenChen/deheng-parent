<template>
  <scroll-view class="scroll-wrap" enableBackToTop="true" scroll-x>
    <view class="tab-item" :class="[(item.course_id === courseId) && 'active']"
      v-for="item in courseList" :key="item.course_id" @click="handleChangeTab(item)">{{ item.course_name }}</view>
  </scroll-view>
</template>

<script>

export default {
  props: {
    courseId: {
      type: [Number, String],
      default: ""
    },
    courseList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {

    }
  },
  methods: {
    handleChangeTab(item) {
      this.$emit('handleCourse', item.course_id);
    },
  }
}
</script>

<style scoped lang="scss">
.scroll-wrap {
  white-space: nowrap;
  background: #fff;

  .tab-item {
    height: 80rpx;
    line-height: 80rpx;
    padding: 0 35rpx;
    display: inline-block;
  }

  .active {
    position: relative;
    color: #42A4FF;

    &::before {
      content: '';
      position: absolute;
      bottom: 8rpx;
      left: 50%;
      transform: translateX(-50%);
      width: 36rpx;
      height: 1rpx;
      background: #42A4FF;
      border: 1px solid #42A4FF;
      border-radius: 3rpx;
    }
  }
}
</style>