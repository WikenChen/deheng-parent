<template>
  <!-- 成绩查询 -->
  <view class="main-content">
    <view class="main-content-top">
      <view class="flex space-between index-module-head">
        <search-form v-model="searchData" :datas="inputList" @on-change="onSearch" @isOpen="computeHeight" />
      </view>
    </view>

    <scroll-view v-if="tableData.length" :style="{ height: scrollHeight + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore" class="p20 border-box">
      <view class="list-page-container">
        <sportsItem v-for="(item, index) in tableData" :key="index" :item="item" class="list-page-item" />
      </view>
      <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
    </scroll-view>
    <ui-empty v-else></ui-empty>
  </view>
</template>

<script>
import sportsItem from './components/sports-item.vue';
import { commonMixin } from '@/plugins/mixin.js';
export default {
  components: {
    sportsItem
  },
  mixins: [commonMixin],
  data() {
    return {
      postUrl: '/parent/oa/sports/examrecord/pager',
      inputList: [
        {
          placeholder: '请选择考试时间',
          type: 'date',
          mode: 'range',
          key: 'etime',
          key1: 'start_time',
          key2: 'end_time',
          defaultData: [],
          data: []
        },
        {
          placeholder: '请选择体育项目',
          type: 'select',
          key: 'item_id',
          searchkey: 'item_id',
          dataLabelKey: 'item_name',
          // multiple: true,
          searchType: 'string',
          defaultData: [
            // { label: '全部', value: '' },
          ],
          data: [],
          url: '/parent/oa/sports/examitems/lists'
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
