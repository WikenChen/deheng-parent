<template>
  <view style="padding: 30rpx;">
    联系电话：<span style="color: #287FF9;" @click="toPhone">400-0485388</span>
  </view>
</template>

<script>
import permission from '@/plugins/permission.js';
export default {
  data() {
    return {

    }
  },
  methods: {
    async toPhone() {
      // #ifdef APP-PLUS
      const phoneGranted = await permission.requestCallPhonePermission();
      if (!phoneGranted) return;
      // #endif
      uni.makePhoneCall({
        phoneNumber: "400-0485388", //要拨打的手机号
        success: (res) => {
          // console.log("调用成功")
        },
        fail: (res) => {
          // console.log('调用失败!')
        }
      })
    }
  }
}
</script>