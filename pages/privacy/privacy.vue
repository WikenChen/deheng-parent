<template>
  <view class="privacy-wrap">
    <div class="wrap" v-html="htmlStr"></div>
    <!-- <rich-text class="wrap" :nodes="htmlStr"></rich-text> -->
  </view>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';
export default {
  onLoad(options) {
    this.getPrivacy(options.key);
    // #ifdef APP-PLUS
    const obj = {
      'parent_privacy_agreement': '隐私协议',
      'parent_user_agreement': '用户协议',
      'parent_personal_agreement': '个人信息收集清单',
      'parent_thirdpartyshare_agreement': '第三方共享信息清单',
    }
    uni.setNavigationBarTitle({
      title: obj[options.key]
    })
    // #endif
  },
  data() {
    return {
      htmlStr: ''

    }
  },
  methods: {
    getPrivacy(name) {
      commonApi.settingSystem({ name }).then(res => {
        if (res.data.code === 1) {
          this.htmlStr = res.data.data[0].value;
        } else {
          uni.showToast({
            title: res.message,
            duration: 3000,
            icon: 'none'
          });
        }
      });
    }
  }
}
</script>

<style scoped lang="scss">
.privacy-wrap {
  background: #fff;
  padding: 30rpx;
  min-height: 100vh;

  .wrap {
    // padding: 10rpx 30rpx 30rpx;
    background: #fff;
    border-radius: 10rpx;
  }

  ::v-deep p {
    min-height: 1.2em;
  }

  // .title{
  //   width: 100%;
  //   height: 90rpx;
  //   line-height: 90rpx;
  //   font-size: 32rpx !important;
  //   font-weight: bold;
  //   text-align: center;
  // }

  // .content{
  //   background: #fff !important;

  //   .txt{
  //     text-indent: 2em;
  //   }

  //   .sub-title{
  //     font-size: 32rpx !important;
  //     font-weight: bold;
  //     margin: 30rpx 0 15rpx 0;
  //   }

  //   .underline{
  //     text-decoration: underline;
  //     font-weight: 600;
  //   }
  // }
}
</style>
