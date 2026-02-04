<template>
  <view class="main-content">
    <courseTab :courseList="courseList" :courseId.sync="courseId" @handleCourse="changeCourse" />

    <view class="main">
      <scroll-view class="left-content" scroll-y>
        <sourceVolume ref="sourceVolume" :imageUrl="paperImgList" @handleScanImg="_getScanimg" v-if="rowData.type === 'volume'" :btnType="'download'" />
        <topic v-else :topicData="topicData" />
      </scroll-view>
      <view class="right-content">
        <scroll-view class="topic-wrap" scroll-y>
          <view v-for="item in topicList" :key="item.topic_id" class="topic-item"
            :class="{ 'active': (topicid === item.topic_id) && rowData && rowData.type === 'analyze' }"
            @click="handleQuestion(item)">{{ item.question_number }}</view>
        </scroll-view>
      </view>
    </view>

    <uni-drawer ref="drawer" mode="right" :width="640">
      <view class="drawer-modal">
        <view class="drawer-title">
          <text class="title-txt">原题及答案</text>
          <uni-icons type="closeempty" size="30rpx" @click="closeDrawer"></uni-icons>
        </view>
        <scroll-view class="drawer-content-height" scroll-y @touchmove.stop>
          <view class="drawer-content">
            <topic :topicData="topicData" v-if="topicData" />
          </view>
        </scroll-view>
      </view>
    </uni-drawer>
    <canvas
      v-if="showCanvas"
      canvas-id="watermarkCanvas"
      :key="canvasUpdateKey"
      :style="{ width: imgWidth + 'px', height: imgHeight + 'px' }"
      class="hidden-canvas" />
  </view>
</template>

<script>
import courseTab from './components/courseTab.vue';
import sourceVolume from './components/sourceVolume.vue';
import topic from './components/topic.vue';

import * as api from '@/plugins/api/achievement.js';
import config from '@/plugins/config.js';
import md5 from 'js-md5';
import { watermarkMixin } from '@/plugins/mixin.js';
export default {
  mixins: [watermarkMixin],
  components: {
    courseTab,
    sourceVolume,
    topic
  },
  onLoad(options) {
    this.rowData = options;
    this.courseId = +options.course_id;
    this._getExamCourse();
    this.getData();
  },
  data() {
    return {
      rowData: null,
      courseId: '',
      courseList: [],

      topicid: '',

      topicList: [],
      paperImgList: [],//试卷图片

      topicData: null,

      imgWidth: 400,
      imgHeight: 400,
      showCanvas: false,
      canvasUpdateKey: 0,
    }
  },
  methods: {
    //获取数据
    async getData() {
      if (this.rowData.type !== 'analyze') {
        await this._getPapermarking();
        this._getPapermarkingPic();
      } else {
        this._getPaperanalysis();
      }
    },
    // 获取考试科目
    _getExamCourse() {
      api.getExamCourse(this.rowData).then(res => {
        const list = res.data.data.list;
        this.courseList = list;
        // 将某一项置顶
        list.map((item, index) => {
          if (item.course_id == this.courseId) {
            this.courseList.unshift(this.courseList.splice(index, 1)[0]);
          }
        });
      });
    },
    // 获取原卷批阅
    async _getPapermarking() {
      await api.getPapermarking({ ...this.rowData, course_id: this.courseId }).then(res => {
        this.topicList = res.data.data;
      });
    },
    // 获取试卷图片
    _getPapermarkingPic() {
      // api.getPapermarkingPic({ ...this.rowData, course_id: this.courseId }).then(res => {
      //   if (res.data.code === 1) {
      //     if (res.data.data.length && res.data.data[0].image && res.data.data[0].image.length) {
      //       const timestamp = Date.parse(new Date()).toString();
      //       const sign = md5(config.appId + md5(config.appSecret) + timestamp);
      //       this.paperImgList = res.data.data.map(el => {
      //         return {
      //           ...el,
      //           ...el.image[0],
      //           file_path: el.image[0].file_path + `?sign=${sign}&app_id=${config.appId}&expires_time=${timestamp}`
      //         }
      //       });
      //     } else {
      //       this._getScanimg(false);
      //     }
      //   }
      // });
      api.getWaterMarkPic({ ...this.rowData, course_id: this.courseId }).then(async res => {
        if (res.data.code === 1) {
          this.waterMarkData = res.data.data;
          this.paperImgList.splice(0);
          if (!this.waterMarkData.length) return uni.showToast({ title: '暂无原卷', icon: 'none' });
          try {
            const preImgList = [];
            // 为每张图片添加水印
            for (let i = 0; i < this.waterMarkData.length; i++) {
              const watermarkedImg = await this.addWatermark(this.waterMarkData[i].url, i);
              preImgList.push(watermarkedImg);
            }
            this.paperImgList = preImgList;

          } catch (e) {
            console.error(e)
            uni.showToast({ title: '加载失败', icon: 'none' });
          }
        }
      })
    },
    // 重新生成原卷
    _getScanimg(isOpen = true) {
      api.getScanimg({ student_id: this.rowData.student_id, course_id: this.courseId, redo: 1 }).then(res => {
        const timestamp = Date.parse(new Date()).toString();
        const sign = md5(config.appId + md5(config.appSecret) + timestamp);
        this.paperImgList = res.data.data.map(el => {
          return {
            ...el,
            file_path: el.file_path + `?sign=${sign}&app_id=${config.appId}&expires_time=${timestamp}`
          }
        }) || [];
        if (isOpen) {
          setTimeout(() => {
            this.$refs.sourceVolume.handlePreview(this.paperImgList[0].file_path);
          })
        }
      })
    },
    // 获取原卷批阅解析
    _getPapermarkingDetail() {
      api.getPapermarkingDetail({ ...this.rowData, course_id: this.courseId, topic_id: this.topicid }).then(res => {
        this.topicData = { ...res.data.data, ...res.data.data.topic };
        let reg = /<![^<>]+>/g;
        this.topicData.content = this.topicData.content.replace(reg, '');
        this.topicData['imgList'] = this.topicData.mytopic_path.map(el => el.file_path);
      });
    },
    // 获取试卷解析
    _getPaperanalysis() {
      api.getPaperanalysis({ ...this.rowData, course_id: this.courseId }).then(res => {
        let reg = /<![^<>]+>/g;
        this.topicList = res.data.data.map(el => {
          return {
            ...el,
            ...el.topic,
            content: el.content.replace(reg, ''),
            imgList: el.mytopic_path.map(el => el.file_path)
          }
        });
        this.topicData = this.topicList[0];
        this.topicid = this.topicData.topic_id;
      });
    },

    //切换学科
    changeCourse(courseId) {
      this.courseId = courseId;
      this.getData();
    },
    // 点击右边题目触发事件
    handleQuestion(row) {
      this.topicid = row.topic_id;
      if (this.rowData.type === 'volume') {
        this._getPapermarkingDetail();
        this.showDrawer();
      } else {
        this.topicData = row;
      }
    },
    // 打开窗口
    showDrawer() {
      this.$refs['drawer'].open();
    },
    // 关闭窗口
    closeDrawer() {
      this.$refs['drawer'].close();
    },
  }
}
</script>

<style lang="scss" scoped>
.main-content {
  background: #f6f6f6;

  ::v-deep .achievement-module {
    padding: 15rpx 28rpx;
    background: #fff;
    border-radius: 10rpx;
  }

  ::v-deep .title {
    font-size: 32rpx !important;
    position: relative;
    font-weight: 600;
    color: #353E47;
    text-indent: 5rpx;

    &::after {
      content: "";
      position: absolute;
      left: -10rpx;
      top: 50%;
      transform: translateY(-50%);
      height: 24rpx;
      width: 4rpx;
      background: #42A4FF;
      border: 1rpx solid #42A4ff;
      border-radius: 3rpx;
    }
  }

  .main {
    padding: 20rpx 0;
    display: flex;
    justify-content: space-between;

    .left-content {
      width: calc(100% - 80rpx);
      height: calc(100vh - 125rpx);
    }

    .right-content {
      width: 64rpx;
    }

    .topic-wrap {
      width: 64rpx;
      height: calc(100vh - 125rpx);

    }

    .topic-item {
      width: 64rpx;
      min-height: 64rpx;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      line-height: 1;
      background: #fff;
      margin-bottom: 16rpx;
      border-radius: 4rpx 0px 0px 4rpx;

      &.active {
        background: #42A4FF;
        color: #fff;
      }
    }
  }

  .drawer-modal {
    .drawer-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 88rpx;
      padding: 0 30rpx;
      border-bottom: 1px solid #E6E6E6;

      .title-txt {
        font-size: 28rpx !important;
      }
    }

    .drawer-content-height {
      height: calc(100vh - 90rpx);
    }
  }
}

.hidden-canvas {
  position: fixed;
  left: -9999px;
}
</style>