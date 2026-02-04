<template>
  <view class="achievement-module diagnosis">
    <view class="title">本次学情诊断</view>
    <table class="table">
      <tr>
        <th>知识点</th>
        <th>知识点权重</th>
        <th>我的掌握程度</th>
      </tr>
      <block v-if="tbData.length">
        <tr v-for="item in tbData" :key="item.name">
          <td>{{ item.name }}</td>
          <td>{{ item.weight }}</td>
          <td>{{ item.mastery_level }}</td>
        </tr>
      </block>
      <tr v-else>
        <td colspan="3">暂无数据</td>
      </tr>
    </table>
    <!-- <view>本知识点综合掌握情况58%，其中利用交集运算、 并集运算、等2个知识点急需巩固，建议你进行针 对性巩固练习。</view> -->
    <view class="more" v-if="list.length > 5" @click="hangeleChangeMore('')">{{ isShowMore ? '收起' : '查看更多' }}</view>
  </view>
</template>

<script>
export default {
  props: {
    list: {
      tyep: Object,
      default: () => []
    }
  },
  mounted() {

  },
  data() {
    return {
      isShowMore: false,

      tbData: []
    }
  },
  methods: {
    // 展开/查看 更多
    hangeleChangeMore(val) {
      this.isShowMore = val !== "" ? val : !this.isShowMore;
      if (this.isShowMore) {
        this.tbData = this.list;
      } else {
        this.tbData = this.list.slice(0, 5);
      }
    }
  },
  watch: {
    list(val) {
      this.hangeleChangeMore(this.isShowMore);
    }
  }
}
</script>

<style scoped lang="scss">
.more {
  text-align: center;
  padding: 5px 0;
  color: #42A4FF;
}
</style>