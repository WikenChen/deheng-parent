<template>
  <view class="p20">
    <view class="app-card mb20 wrap">
      <view class="app-title block-title" style="background: #fff">{{ detailData.title }}</view>
      <view class="wrap">
        <div class="form-item">
          <span class="gray">{{ detailData.create_uname }}</span>
          <span class="date" style="margin-left: 40rpx;">{{ detailData.create_time }}</span>
        </div>
        <div style="height: 40rpx;"></div>
        <div class="form-item">
          <view class="label"><span class="gray">截止时间：</span>{{ detailData.end_time }}</view>
        </div>
        <div class="form-item flex align-items flex-center-between" v-if="detailData.show_result">
          <view class="label"><span class="gray">提交进度：</span>
            <progress :percent="getPercent(detailData)" :activeColor="'#7BD16D'" show-info stroke-width="10" class="progress" />
          </view>
          <span>{{ detailData.join_number }}/<span class="gray">{{ detailData.total_number }}</span></span>
        </div>
        <div class="form-item line-pre">
          {{ detailData.description }}
        </div>
      </view>
    </view>
    <view class="app-card mb20 wrap">
      <view class="app-title app-title--line block-title" style="background: #fff">提交选项</view>
      <view class="app-form leaveAdd">
        <view v-if="!isCutOff">
          <view class="form-list-wrap" v-for="(el, index) in detailData.infoConfig">
            <view class="uni-title-label">
              <view class="required" v-if="el.required == 1">*</view>
              {{ index + 1 }}、{{ el.label || '名称' }}
            </view>
            <block v-if="el.type === 'input'">
              <view class="uni-list">
                <view class="uni-list-cell">
                  <input style="border: none;margin-top: 16rpx;" class="uni-input option" v-model="el.result" placeholder="请填写内容" />
                </view>
              </view>
            </block>
            <block v-if="el.type === 'radio'">
              <view class="uni-list">
                <view class="uni-list-cell">
                  <radio-group @change="(e) => radioChange(e, index)" :value="el.result">
                    <label v-for="item in el.values" :key="item" class="option">
                      <radio :value="item" :checked="el.result === item" />{{ item }}
                    </label>
                  </radio-group>
                </view>
              </view>
            </block>
            <block v-if="el.type === 'checkbox'">
              <view class="uni-list">
                <view class="uni-list-cell">
                  <checkbox-group @change="(e) => checkboxChange(e, index)" :value="el.result">
                    <label v-for="item in el.values" :key="item" class="option">
                      <checkbox :value="item" :checked="el.result ? el.result.includes(item) : false" />{{ item }}
                    </label>
                  </checkbox-group>
                </view>
              </view>
            </block>
            <block v-if="el.type === 'image'">
              <view class="uni-list">
                <view class="uni-list-cell option">
                  <!-- <upload ref="uploadFile" @uploadConfirm="(data) => uploadConfirm(data, index)" v-model="el.result">
                    <template #avatar>
                      <view class="file-wrap">+</view>
                    </template>
</upload> -->
                  <upload-file :fileList="el.result" :isVedio="false" :isAudio="false" :isTitleText="false" @handleUpload="(file) => handleUploadRes(file, index)" @handleDelted="(path) => handleDelted(path, index)"></upload-file>
                </view>
              </view>
            </block>
          </view>
          <view class="submit-btn" @click="submit">立即提交</view>
        </view>
      </view>
    </view>
    <view class="app-card mb20 wrap">
      <view class="app-title app-title--line block-title" style="background: #fff">未完成</view>
      <view class="wrap">
        <view class="flex space-between align-items sum">
          <view class="fs-big">{{ notComplateList.length }}人</view>
        </view>
        <view class="tb" v-if="notComplateList.length">
          <view class="tr">
            <view class="td th">班级</view>
            <view class="td th">姓名</view>
          </view>
          <view class="tr" v-for="(item, index) in notComplateList" :key="index">
            <view class="td">{{ item.grade_name }}{{ item.class_name }}</view>
            <view class="td">{{ item.student_name }}</view>
          </view>
        </view>
      </view>
    </view>

    <view class="app-card mb20 wrap" v-if="detailData.show_result">
      <view class="app-title app-title--line block-title" style="background: #fff">已完成</view>
      <view class="wrap">
        <view class="flex space-between align-items sum">
          <view class="fs-big">{{ totalCompleted }}人</view>
        </view>
        <view class="flex complete" v-for="item in complateList" :key="item.id">
          <div class="person">
            <div class="img">
              <image mode="widthFit" style="width: 100%;height: 100%;" :src="item.photo && item.photo[0] ? item.photo[0].file_path : '/static/images/defaultheader.jpg'"></image>
            </div>
          </div>
          <div class="person-detail">
            <div>{{ item.student_name }}</div>
            <view class="date">{{ item.update_time }}</view>
            <view class="options" v-for="(el, i) in item.config_result">
              <view class="label">{{ i + 1 }}、{{ el.label }}</view>
              <view class="answer" v-if="el.type !== 'image'">{{ el.type === 'checkbox' ? el.result.join('、') || '-' : el.result || '-' }}</view>
              <view class="answer" v-else>
                <block v-if="el.result">
                  <upload-file :fileList="el.result" :isView="true"></upload-file>
                </block>
                <view v-else>-</view>
              </view>
            </view>
          </div>
        </view>
      </view>
    </view>
  </view>
</template>

<script>

import * as relayApi from "@/plugins/api/relay.js";
export default {
  mixins: [],
  data() {
    return {
      detailData: {},
      notComplateList: [],
      complateList: [],

      currentData: {},

      currentPage: 1,
      pageSize: 10,
      totalCompleted: 0,
      loading: false,
      hasMore: true
    };
  },
  onLoad(options) {
    this.currentData = options;
    this.getDetail();
    this.getNojoinlist();

    // 绑定滚动事件
    uni.pageScrollTo({
      scrollTop: 0,
      duration: 0
    });
  },
  onReachBottom() {
    if (!this.detailData.show_result) return;
    if (this.hasMore && !this.loading) {
      this.currentPage++;
      this.getJoinpager();
    }
  },
  computed: {
    isCutOff() {
      return new Date(this.detailData.end_time).getTime() < new Date().getTime() ? 1 : 0
    }
  },
  methods: {
    uploadConfirm(data, index) {
      this.detailData.infoConfig[index].result = data;
    },
    getPercent(item) {
      return !item.total_number ? 0 : ((item.join_number / item.total_number) * 100).toFixed(2);
    },
    getDetail() {
      relayApi.getRelayDetail({ id: this.currentData.id }).then(res => {
        if (res.data.code == 1) {
          let config = JSON.parse(JSON.stringify(res.data.data.config));
          let infoConfig = config.map(el => {
            return {
              ...el,
              result: ('checkbox', 'image').includes(el.type) ? [] : ''
            }
          })
          this.detailData = {
            ...res.data.data,
            infoConfig: infoConfig
          };
          this.detailData.show_result && this.getJoinpager();
          this.$nextTick(() => {
            if (this.detailData.result) { //表示接龙过，需要回显
              this.detailData.infoConfig.splice(0, this.detailData.infoConfig.length, ...this.detailData.result.config_result);
            }
          })
        }
      });
    },
    getNojoinlist() {
      relayApi.getNojoinlist({ relay_id: this.currentData.id }).then(res => {
        if (res.data.code == 1) {
          this.notComplateList = res.data.data;
        }
      });
    },
    getJoinpager() {
      if (this.loading) return;

      this.loading = true;
      relayApi.getJoinpager({
        relay_id: this.currentData.id,
        page: this.currentPage,
        limit: this.pageSize
      }).then(res => {
        if (res.data.code == 1) {
          if (this.currentPage === 1) {
            this.complateList = res.data.data.rows;
            this.totalCompleted = res.data.data.count;
          } else {
            this.complateList = [...this.complateList, ...res.data.data.rows];
          }

          this.hasMore = this.complateList.length < res.data.data.count;
        }
      }).finally(() => {
        this.loading = false;
      });
    },
    radioChange(e, i) {
      this.detailData.infoConfig[i].result = e.detail.value;
    },
    checkboxChange(e, i) {
      this.detailData.infoConfig[i].result = e.detail.value;
    },
    submit() {
      if (new Date(this.detailData.end_time).getTime() < new Date().getTime()) {
        uni.showToast({
          title: '已过截止时间',
          duration: 1500,
          icon: 'none'
        });
        return;
      }
      let attachments = [];
      const request_config = JSON.parse(JSON.stringify(this.detailData.infoConfig));
      for (let i = 0; i < request_config.length; i++) {
        let el = request_config[i];
        if (el.required == 1 && (((el.type === 'checkbox' || el.type === 'image') && !el.result.length) || !el.result)) {
          uni.showToast({
            title: '必填项不能为空',
            duration: 1500,
            icon: 'none'
          });
          return;
        }
        if (el.type === 'image') {
          attachments.push(...(el.result || []))
        }
      }
      const obj = {
        relay_id: this.detailData.id,
        config_result: request_config,
        attachments: attachments
      }
      this.detailData.result && (obj['id'] = this.detailData.result.id);
      const request = !this.detailData.result ? relayApi.recordCreate(obj) : relayApi.recordUpdate(obj);
      request.then(res => {
        if (res.data.code == 1) {
          uni.redirectTo({
            url: '/pages/relay/index'
          })
        }
      })
    },
    handleUploadRes(file, index) {
      this.detailData.infoConfig[index].result.push(file);
    },
    handleDelted(path, index) {
      const i = this.detailData.infoConfig[index].result.findIndex(el => el.file_path === path);
      if (i >= 0) {
        this.detailData.infoConfig[index].result.splice(i, 1);
      }
    }
  },
};
</script>

<style lang="scss" scoped>
div {
  line-height: 1;
}

.wrap {
  padding: 20rpx;
  padding-top: 0;
  background-color: #fff;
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

.flex-center-between {
  justify-content: space-between;
}

.rate {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.gray {
  color: #69717A;
}

.progress {
  width: 70%;
  display: inline-flex !important;
}

.mb20 {
  margin-bottom: 20rpx;
}

.block-title {
  font-size: 32rpx !important;
  font-weight: 500;
}

.form-list-wrap {
  padding: 20rpx;
  background: white;
  // border-bottom: 1px solid #D2D9DF;

  &:last-child {
    border-bottom: 0;
  }
}

.option-wrap {
  margin-bottom: 15rpx;

  &:last-child {
    margin-bottom: 5rpx;
  }
}

.required {
  color: red;
  display: inline-block;
  margin-right: 10rpx;
}

.answer {
  padding-left: 40rpx;
}

.uni-title-label {
  margin-bottom: 20rpx;
  font-size: 30rpx !important;
  color: #333;
  font-weight: 500;
}

.option {
  display: block;
  margin: 10rpx 0;
  padding: 0 20rpx 10rpx 40rpx;
  // border-bottom: 1px solid #ddd;
}

.file-wrap {
  width: 98rpx;
  height: 98rpx;
  line-height: 98rpx;
  text-align: center;
  font-size: 40rpx !important;
  border: 1px solid #2C3337;
}

.result-value {
  color: #999;
  margin-left: 10px;
}

.sum {
  margin-bottom: 20rpx;
}

.date {
  margin-bottom: 20rpx;
  color: #aaaeb4;
}


.form-item {
  margin-bottom: 20rpx;
}

.line-pre {
  white-space: pre-line;
  word-break: break-all;
}

.fs-big {
  font-size: 40rpx !important;
  margin-left: 35rpx;
}

.person-wrap {
  display: grid;
  grid-template-columns: repeat(auto-fill, 100rpx);
  justify-content: space-between;
  gap: 20rpx;
}

.person {
  width: 100rpx;
  text-align: center;
  margin-top: 20rpx;
}

.img {
  width: 100rpx;
  height: 100rpx;
  // border: 1px solid #000;
  overflow: hidden;
  border-radius: 12rpx;
  margin: 0 auto;

  img {
    width: 100%;
    height: 100%;
  }
}

.file {
  margin: 20rpx 20rpx 0 0;
  display: inline-block;
}

.name {
  text-align: center;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.person-detail {
  margin-left: 30rpx;
  flex: 1;
  margin-top: 20rpx;
}

.options {
  margin-bottom: 25rpx;

  .label {
    line-height: 1.2;
    margin-bottom: 6rpx;
  }

  .answer {
    padding-left: 40rpx;
  }
}

.complete {
  border-bottom: 1px solid #D2D9DF;

  &:last-child {
    border-bottom: none;
  }
}

.o-btn {
  padding: 4rpx 30rpx;
  border-radius: 40rpx;
  background-color: #0f8bff;
  color: #fff;
}

.progress {
  width: 350rpx;
}

.submit-btn {
  margin-top: 30rpx;
  height: 72rpx;
  line-height: 75rpx;
  background: #0F8BFF;
  border-radius: 36rpx;
  text-align: center;
  color: #fff;
}

.tb {
  border: 1px solid #ebeef5;
  border-right: none;
  border-bottom: none;
  width: 100%;


  .tr {
    display: flex;
    width: 100%;
  }

  .td {
    border-right: 1px solid #ebeef5;
    border-bottom: 1px solid #ebeef5;
    text-align: center;
    flex: 1;
    padding: 16rpx 20rpx;
    color: #606266;
  }

  .th {
    background-color: #fafafa;
    font-size: 28rpx !important;
    font-weight: bold;
    color: #909399;
  }
}
</style>
