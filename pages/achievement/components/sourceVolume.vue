<template>
  <view class="achievement-module source">
    <view class="flex">
      <view class="title">原卷批阅</view>
      <view class="btn" v-if="btnType === 'look'" @click="handleOriginPaper">查看原卷</view>
      <!-- <view class="btn" v-if="btnType === 'download'" @click="handleDownload">下载原卷</view> -->
    </view>
    <view class="img-wrap">
      <image v-for="item in imageUrl" :key="item" :src="item" mode="aspectFit" class="img" @click="handlePreview(item)"></image>
      <!-- <img v-for="item in imageUrl" :key="item" :src="item" mode="aspectFit" class="img" @click="handlePreview(item)" /> -->
    </view>
    <custom-preview-image ref="previewImage" :imgs="imgs" :rotateBtn="false" :windowWidth="windowWidth" :windowHeight="windowHeight">
      <!-- <template v-slot:other>
        <view class="refresh" @click.stop="handleRefresh"><uni-icons color="#fff" type="reload" size="30rpx" style="margin-right: 10rpx;"></uni-icons>刷新</view>
      </template> -->
    </custom-preview-image>
  </view>
</template>

<script>
export default {
  props: {
    btnType: {
      type: String,
      default: 'look'
    },
    imageUrl: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      windowHeight: 0,
      windowWidth: 0,
      imgs: [],
    }
  },
  onLoad() {
    uni.getSystemInfo({
      success: function (res) {
        _this.windowHeight = res.windowHeight;
        _this.windowWidth = res.windowWidth;
      },
      fail: function (err) {
        undefined.showToast('获取屏幕分辨率失败');
      }
    });
  },
  methods: {
    handleOriginPaper() {
      this.$emit('handleOriginPath');
    },
    //下载图片
    handleDownload() {
      this.imageUrl.forEach(el => {
        // 新建图片对象
        let image = new Image();
        image.src = el.file_path;
        // 解决跨域 Canvas 污染问题
        image.setAttribute("crossOrigin", "anonymous");
        image.onload = function () {
          let canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          let context = canvas.getContext("2d");
          context.drawImage(image, 0, 0, image.width, image.height);
          // 得到图片的 base64 编码
          let url = canvas.toDataURL("image/png");
          let a = document.createElement("a");
          a.setAttribute("download", "photo");
          let event = new MouseEvent("click");
          a.href = url;
          // 触发点击事件
          a.dispatchEvent(event);
        };
      });
    },
    //查看大图
    handlePreview(url) {
      this.imgs = this.imageUrl;
      setTimeout(() => {
        this.$refs.previewImage.open(url);
      });
    },
    handleRefresh() {
      this.$emit('handleScanImg');
    }
  }
}
</script>

<style scoped lang="scss">
.flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn {
  width: 128rpx;
  height: 48rpx;
  line-height: 48rpx;
  text-align: center;
  background: #42A4FF;
  border-radius: 4rpx;
  font-size: 24rpx !important;
  color: #fff;
}

.img-wrap {
  margin-top: 20rpx;

  .img {
    width: 100%;
    margin-bottom: 10rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.refresh {
  position: fixed;
  display: flex;
  align-items: center;
  vertical-align: middle;
  background-color: rgba($color: #000000, $alpha: 0.1);
  color: #fff;
  border-radius: 8rpx;
  bottom: 100rpx;
  left: 50%;
  transform: translateX(-50%);
  padding: 20rpx 24rpx;
  line-height: 1;
}
</style>