<template>
  <view>
    <view class="main-content">
      <view class="main-content-top" style="background-color: #fff;">
        <!-- <view class="flex space-between index-module-head"> -->
        <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
        <!-- <searchForm v-model="searchData" :datas="inputList" @on-change="onSearch" @isOpen="computeHeight" /> -->
        <!-- </view> -->
      </view>
      <view class="index-module-list">
        <scroll-view v-if="!isNull" @scroll="scroll" :scroll-top="scrollTop" class="index-module-list-scroll" :style="{ height: scrollHeight + 'px' }" enableBackToTop="true" scroll-y @scrolltolower="loadMore">
          <view v-for="(item) in tableData" :key="item.id">
            <view class="list-item">
              <view class="content-wrap" @click="handleOpe(item)">
                <view class="title">
                  {{ item.title }}
                </view>
                <view class="box">
                  <view class="line">
                    <view class="line-label">发送时间：</view>
                    <view class="line-value">{{ item.create_time }}</view>
                  </view>
                  <view class="line">
                    <view class="line-label">截止时间：</view>
                    <view class="line-value">{{ item.end_time }}</view>
                  </view>
                  <view class="line" v-if="item.show_result">
                    <view class="line-label">提交进度：</view>
                    <view class="line-value">
                      <progress :percent="getPercent(item)" :activeColor="'#7BD16D'" show-info stroke-width="10" class="progress" />
                      <span>{{ item.join_number }}/<span class="gray">{{ item.total_number }}</span></span>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
        <view v-else :style="{ height: scrollHeight + 'px' }">
          <ui-empty />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
export default {
  components: {
  },
  mixins: [commonMixin],
  data() {
    return {
      tabs: [
        {
          name: '进行中',
          active: 0
        },
        {
          name: '已截止',
          active: 1
        }
      ],
      activeName: 0,
      postUrl: '/parent/oa/relay/pager',
      inputList: [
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
    this.searchData['status'] = 0;
    this.getData().then(() => {
      this.initHeight('.main-content', '.main-content-top');
    });
  },
  onLoad() {
    // this.getData()
  },

  methods: {
    getPercent(item) {
      return !item.total_number ? 0 : ((item.join_number / item.total_number) * 100).toFixed(2);
    },
    onTab(i) {
      this.tableData = []
      this.searchData.page = 1;
      this.searchData['status'] = this.tabs[i].active;
      this.getData()
    },
    computeHeight() {
      this.initHeight('.main-content', '.main-content-top')
    },
    handleOpe(row) {
      if (this.activeName == 1 && !row.is_join) return;
      uni.navigateTo({
        url: this.$path.goRelay + `?id=${row.id}`
      });
    },
    handleDetail(row) {
      // uni.navigateTo({
      //   url: `/pages/relay/detail?id=${row.id}`
      // });
    },
    getStatus(row) {
      return new Date(row.end_time).getTime() > new Date().getTime() ? 1 : 0;
    },
    getTag(row) {
      return this.getStatus(row) === 1 ? '生效中' : '已截止';
    },
    getStyle(row) {
      return {
        backgroundColor: this.getStatus(row) === 1 ? '#ecf5ff' : '#fdf6ec',
        color: this.getStatus(row) === 1 ? '#409eff' : '#e6a23c'
      };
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
}

.list-item {
  position: relative;
  background: #f6f6f6 !important;
  border-radius: 10rpx;
  overflow: hidden;
  padding: 20rpx 28rpx 10rpx;

  .content-wrap {
    border-radius: 10rpx;
    background: #fff;

    .title {
      display: flex;
      align-items: center;
      font-size: 28rpx;
      padding: 0 30rpx;
      border-bottom: 1px solid #eaeaea;
      min-height: 100rpx;
    }

    .box {
      padding: 30rpx;
    }

    .line {
      display: flex;
      margin-bottom: 24rpx;
      width: 100%;

      .line-label {
        color: #69717a;
        margin-right: 6rpx;
        white-space: nowrap;
      }

      .line-value {
        flex: 1;
        color: #40372e;
        word-break: break-all;
        word-wrap: break-word;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    }


    .sub {
      text-align: right;

      .btn {
        padding: 6rpx 20rpx;
        margin-left: 16rpx;
        border-radius: 10rpx;
        text-align: center;
        border-radius: 6rpx;
        background: #42A4FF;
        color: #fff;
        font-size: 24rpx;
      }
    }
  }

  .tag {
    display: inline-block;
    padding: 0 10rpx;
    color: #fff;
    margin-right: 8rpx;
    border-radius: 5rpx;
  }
}

::v-deep .uni-progress-bar {
  border-radius: 20rpx;
}

::v-deep .uni-progress-inner-bar {
  border-radius: 20rpx;
}

::v-deep .uni-progress-info {
  font-size: 28rpx;
  color: #7BD16D;
}

.gray {
  color: #69717A;
}

.progress {
  width: 70%;
  display: inline-flex !important;
}
</style>
