<template>
  <view class="achievement-module diagnosis">
    <view class="title">发挥水平学科诊断</view>
    <view class="charts-box">
      <qiun-data-charts
        type="radar"
        :opts="radarOpts"
        :chartData="radarChartData" />
    </view>
  </view>
</template>

<script>
export default {
  props: {
    diagnosiseData: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      radarChartData: {},
      radarOpts: {
        color: ["#E0623C", "#6D73FF", "#E5E5EA", "#EE6666", "#73C0DE", "#3CA272", "#FC8452", "#9A60B4", "#ea7ccc"],
        padding: [5, 5, 5, 5],
        dataLabel: false,
        enableScroll: false,
        dataPointShapeType: 'hollow',
        legend: {
          show: true,
          position: "top"
        },
        extra: {
          radar: {
            gridType: "radar",
            gridColor: "#D8D8D8",
            gridCount: 3,
            opacity: 0,
            max: 150,
            labelShow: true,
            border: true
          }
        }
      }
    }
  },
  methods: {
  },
  watch: {
    diagnosiseData(val) {
      let res = {
        categories: val.map(el => el.course_name),
        series: [{
          name: "本次水平",
          data: val.map(el => el.score)
        },
        {
          name: "平时水平",
          data: val.map(el => el.avg_score)
        },
        {
          name: "班级中等水平",
          data: val.map(el => el.class_avg_score)
        }
        ]
      };
      setTimeout(() => {
        this.radarChartData = JSON.parse(JSON.stringify(res));
      }, 300)
    }
  }
}
</script>

<style scoped lang="scss"></style>