<template>
  <ui-page ref="uiPage" backgroundColor="#D9E9FF" class="trust-page" pageType="ui-page" className="pageBg">
    <view class="pl20 pr20 pt20" style="box-sizing: border-box;">
      <view class="list-page-container" v-if="listData.length > 0">
        <notification-item v-for="(item, index) in listData" :item="item" :key="index" class="list-page-item" @on-detail="onDetail" />
        <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
      </view>
      <ui-empty v-if="listData.length === 0" style="border-radius: 0 10rpx 10rpx 10rpx;" />
    </view>
  </ui-page>
</template>
<script>

import notificationItem from './components/notification-item.vue';
import { getNotesPager } from '@/plugins/api/message.js'
export default {
  components: {
    notificationItem
  },
  data() {
    return {
      listCount: 0,
      listData: [],
      searchData: {
        keywords: '',
        page: 1,
        limit: 20,
        is_parents: 1,
        status: 4,
        grade_id: '',
        class_id: ''
      },

      scrollTop: 0,
      oldScrollTop: 0,
      loadingType: 0,
    }
  },
  onLoad() {
    this.searchData.grade_id = this.studentInfo.grade_id;
    this.searchData.class_id = this.studentInfo.class_id;
  },
  onShow() {
    this.refresh()
  },
  watch: {
    listData(lists) {
      if (lists.length < 1) {
        this.searchData.page = Math.max(--this.searchData.page, 1);
      }
    },
  },
  computed: {
    studentInfo() {
      return this.$store.getters.studentInfo;
    },
    listPage() {
      return Math.ceil(this.listCount / this.searchData.limit);
    }
  },
  onPullDownRefresh() {
    this.refresh(() => {
      setTimeout(function () {
        uni.stopPullDownRefresh();
      }, 200);
    })
  },
  onReachBottom() {
    this.nextPage();
  },
  methods: {
    onDetail(item) {
      uni.navigateTo({
        url: `/pages/message/notification-detail?id=${item.id}&is_sign=${item.is_sign}`
      })
    },
    getList() {
      return getNotesPager(this.searchData);
    },
    async getData() {
      try {
        this.loadingType = 1;
        const { data } = await this.getList();
        if (data.code !== 1) {
          uni.showModal({
            title: '温馨提示',
            content: data.message,
            showCancel: false
          });
          return;
        };
        //如果没有总数
        if (!data.data.count && data.data.count !== 0) return this.listData = data.data;
        this.listCount = data.data.count;
        if (this.listCount === 0) {
          this.loadingType = 2;
          return this.listData = []
        };
        this.loadingType = 0;
        this.listData = [...this.listData, ...data.data.rows];
      } catch (error) {
        console.log('error', error);
      }
    },
    async nextPage() {
      console.log(this.listPage, this.searchData.page)
      if (this.listPage > this.searchData.page) {
        this.searchData.page++;
        await this.getData();
      } else {
        this.loadingType = 2;
        uni.showToast({
          title: '没有更多数据了',
          icon: 'none'
        })
      }
    },
    async refresh(callback) {
      this.listData = []
      this.searchData.page = 1;
      await this.getData();
      if (callback) callback();
    },

    scroll(e) {
      //记录scroll  位置
      this.oldScrollTop = e.detail.scrollTop
    },
  }
};
</script>

<style lang="scss" scoped>
::v-deep .ui-navCustom {
  width: 100%;
  height: 100%;
  position: fixed;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  z-index: 999999;
  background-color: #deebfe;
}

.list-page-item {
  margin-bottom: 50rpx !important;
}
</style>