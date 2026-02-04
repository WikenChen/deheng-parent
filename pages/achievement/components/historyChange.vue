<template>
  <view class="achievement-module">
    <view class="history-top">
      <view class="title">历次成绩变化</view>
    </view>
    <view class="schedule">
      <view v-for="item in levelList" :key="item.value" class="schedule-div" :style="{ width: '25%' }">
        <text :class="item.value === current_level ? 'active' : 'schedule-text'">{{ item.name }}</text>
      </view>
    </view>
    <view class="chart-title">{{ exam_name }}</view>
    <view class="charts-box">
      <qiun-data-charts
        ref="charts"
        style="height: 300rpx; width: 100%;"
        type="line"
        :chartData="chartData"
        :opts="opts"
        :canvas2d="true"
        @getIndex="getIndex"
        tooltipFormat="levelTooltipFormat"
        canvasId="lineChart"
        canvasIdBar="lineChartBar" />
    </view>
    <view class="desc">*参考教育部门登记划分规则呈现成绩<text class="instructions" @click="handleExplain">（查看说明）</text></view>
  </view>
</template>

<script>
const GRADE_CONFIG = {
  'A': { value: 4, text: 'A等' },
  'B': { value: 3, text: 'B等' },
  'C': { value: 2, text: 'C等' },
  'D': { value: 1, text: 'D等' }
};
export default {
  props: {
    historylevelData: {
      type: Array,
      default: () => []
    },
    courseId: {
      type: [Number, String],
      default: ''
    }
  },
  mounted() {
  },
  data() {
    return {
      type: 'class',
      levelList: [
        { name: 'A等', value: 'A' },
        { name: 'B等', value: 'B' },
        { name: 'C等', value: 'C' },
        { name: 'D等', value: 'D' },
      ],
      current_level: '',
      exam_name: '',

      chartData: {},
      opts: {},
    }
  },
  methods: {
    // 查看说明
    handleExplain() {
      this.$emit('handleExplain');
    },

    initChart() {
      // 模拟数据
      const categories = this.historylevelData.map(el => el.exam_time);
      const series = [
        {
          name: '销售额',
          data: this.historylevelData.map(el => GRADE_CONFIG[el.score_level].value),
          color: '#3498db'
        }
      ];

      // 图表配置
      this.opts = {
        color: ["#1890FF", "#91CB74", "#FAC858", "#EE6666", "#73C0DE", "#3CA272", "#FC8452", "#9A60B4", "#ea7ccc"],
        padding: [15, 15, 0, 15],
        enableScroll: false,
        legend: {
          show: false,
        },
        dataLabel: false,
        xAxis: {
          disableGrid: true,
          boundaryGap: 'justify',
          format: 'levelXFormat',
          calibration: true,
        },
        yAxis: {
          disableGrid: true,
          splitNumber: 4,
          data: [{
            format: 'levelFormat',
            min: 0,
            max: 4,
            calibration: true,
          }]
        },
        extra: {
          otherData: this.historylevelData,
          courseId: this.courseId,
          line: {
            type: "curve",
            width: 2,
          },
          tooltip: {
            legendShow: false,
            initialIndex: this.historylevelData.length - 1
          },
          markLine: {
            type: "dash"
          }
        }
      };

      // 设置图表数据
      this.chartData = {
        categories: categories,
        series: series
      };
      setTimeout(() => {
        this.getIndex({ currentIndex: { index: this.historylevelData.length - 1 } });

      }, 300);
    },

    // 获取点击的索引
    getIndex(e) {
      const { index } = e.currentIndex;
      this.current_level = this.historylevelData[index].score_level;
      this.exam_name = this.historylevelData[index].exam_name;
    },
  },
  watch: {
    historylevelData: {
      handler(val) {
        this.initChart();
      },
      deep: true
    }
  }
}
</script>

<style scoped lang="scss">
.history-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 70rpx;

  .hierarchy {
    height: 60rpx;
    width: 250rpx;
    border-radius: 30rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #F1F1F1;

    .hierarchy-item {
      height: 50rpx;
      line-height: 50rpx;
      width: 120rpx;
      text-align: center;
      font-size: 28rpx;
      transition: all .3s ease;

      &.active {
        color: #42A4FF;
        background: #fff;
        border-radius: 30rpx
      }
    }
  }
}

.schedule {
  width: 100%;
  height: 30rpx;
  display: flex;
  border-radius: 20rpx;
  margin: 110rpx 0;
  box-sizing: border-box;
  background: linear-gradient(91deg, rgba(236, 78, 91, 0.96), rgba(243, 131, 63, 0.96), rgba(244, 202, 28, 0.96), rgba(117, 195, 119, 0.96), rgba(94, 179, 187, 0.96), rgba(69, 161, 255, 0.96));

  .schedule-div {
    height: 100%;
    box-sizing: border-box;
    border-left: 1px solid #fff;
    position: relative;

    &:first-child {
      border-left: none;
    }

    .schedule-text {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: -50rpx;
      color: #353E47;
      font-size: 20rpx;
    }

    .active {
      position: absolute;
      top: -60rpx;
      left: 50%;
      transform: translateX(-50%);
      font-size: 20rpx;
      width: 78rpx;
      height: 44rpx;
      line-height: 44rpx;
      background: #64C585;
      border-radius: 10rpx;
      text-align: center;
      color: #fff;

      &:after {
        content: '';
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        bottom: -12rpx;
        height: 0;
        border-left: 12rpx solid transparent;
        border-right: 12rpx solid transparent;
        border-top: 22rpx solid #64C585;
      }
    }
  }
}

.chart-title {
  text-align: center;
  font-size: 28rpx;
  color: #353E47;
  margin-bottom: 30rpx;
  font-weight: 500;
}

.desc {
  font-size: 20rpx;
  margin-top: 30rpx;

  .instructions {
    color: #42A4FF;
  }
}
</style>