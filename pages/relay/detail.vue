<template>
  <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="参加接龙">
    <view class="p20">
      <view class="app-card p0 pl20 pr20">
        <view class="app-title app-title--line" style="background: #fff">{{ detailData.title }}</view>
        <view class="app-form leaveAdd">
          <view>
            <view class="form-list-wrap" v-for="(el, index) in detailData.infoConfig">
              <view class="uni-title-label">
                <view class="required" v-if="el.required == 1">*</view>
                {{ index + 1 }}、{{ el.label || '名称' }}
              </view>
              <block v-if="el.type === 'input'">
                <view class="uni-list">
                  <view class="uni-list-cell">
                    <view class="option">{{ el.result }}
                      <span class="result-value">
                        {{ detailData.config[index].summary[el.result] || 0 }}人
                      </span>
                    </view>
                  </view>
                </view>
              </block>
              <block v-if="el.type === 'radio'">
                <view class="uni-list">
                  <view class="uni-list-cell">
                    <view class="option" v-for="item in el.values">
                      {{ item }}
                      <span class="result-value">
                        {{ detailData.config[index].summary[item] || 0 }}人
                      </span>
                    </view>
                  </view>
                </view>
              </block>
              <block v-if="el.type === 'checkbox'">
                <view class="uni-list">
                  <view class="uni-list-cell">
                    <view class="option" v-for="item in el.values">
                      {{ item }}
                      <span class="result-value">
                        {{ detailData.config[index].summary[item] || 0 }}人
                      </span>
                    </view>
                  </view>
                </view>
              </block>
            </view>
          </view>
        </view>
      </view>
    </view>
  </ui-page>
</template>

<script>
import * as relayApi from "@/plugins/api/relay.js";

export default {
  mixins: [],
  data() {
    return {
      detailData: {}
    };
  },
  onLoad(options) {
    this.getDetail(options);
  },
  methods: {
    getDetail(row) {
      relayApi.getRelayDetail(row).then(res => {
        if (res.data.code == 1) {
          this.detailData = {
            ...res.data.data,
            infoConfig: JSON.parse(JSON.stringify(res.data.data.config))
          };
          this.$nextTick(() => {
            if (this.detailData.result) { //表示接龙过，需要回显
              this.detailData.infoConfig.splice(0, this.detailData.infoConfig.length, ...this.detailData.result.config_result);
            }
          })
        }
      });
    }
  },
};
</script>

<style lang="scss" scoped>
.form-list-wrap {
  padding: 20rpx;
  background: white;
  margin-top: 1px;
}

.required {
  color: red;
  display: inline-block;
  margin-right: 10rpx;
}

.uni-title-label {
  margin-bottom: 10rpx;
  font-size: 30rpx !important;
  color: #333;
  font-weight: 500;
}

.option {
  display: block;
  margin: 10rpx 0;
  padding: 0 20rpx 10rpx 10rpx;
  border-bottom: 1px solid #ddd;
}

.result-value {
  color: #999;
  margin-left: 10px;
}
</style>
