<template>
  <view>
    <view class="content">
      <view class="content-bg">
        <view class="content-bg-info">
          <view class="avatar-wrap">
            <image mode="aspectFill" class="content-bg-avatar" :src="userInfo.photo.file_path"></image>
            <view class="content-bg-world">
              <view class="name">{{ studentInfo.parent_name }}</view>
              <view class="school">
                <text>{{ studentInfo.parent_phone }}</text>
              </view>
            </view>
          </view>
        </view>

        <view class="menu">
          <view class="menu-item" v-for="item in menuList" :key="item.key" @click="handleJump(item.url)">
            <image :src="item.icon" class="menu-item-icon"></image>
            <view>{{ item.key }}</view>
          </view>
        </view>
      </view>

      <view class="content-wrap">
        <view class="content-main">
          <text class="desc">隐私说明</text>
          <view class="content-list">
            <view class="content-list-item" v-for="item in explainList" :key="item.key" @click="handleJump(item.url)">
              <view class="flex align-items">
                <image :src="item.icon" class="thumb"></image>
                <view class="text">{{ item.key }}</view>
              </view>
              <uni-icons type="forward" class="right" color="#83868C"></uni-icons>
            </view>
          </view>
        </view>

        <view class="content-main">
          <text class="desc">关于我们</text>
          <view class="content-list">
            <view class="content-list-item" v-for="item in aboutList" :key="item.key" @click="handleJump(item.url)">
              <view class="flex align-items">
                <image :src="item.icon" class="thumb"></image>
                <view class="text">{{ item.key }}</view>
              </view>
              <uni-icons type="forward" class="right" color="#83868C"></uni-icons>
            </view>
          </view>
        </view>

        <view class="content-main" v-if="version">
          <view class="content-list">
            <view class="content-list-item">
              当前版本号：{{ version }}
            </view>
          </view>
        </view>

        <view class="logout text" @click="loginOut">退出登录</view>
      </view>
    </view>
  </view>
</template>

<script>
import user1 from '@/static/images/icons/user/1.png';
import user2 from '@/static/images/icons/user/2.png';
import user3 from '@/static/images/icons/user/3.png';
import user4 from '@/static/images/icons/user/4.png';
import user5 from '@/static/images/icons/user/5.png';
import user6 from '@/static/images/icons/user/6.png';
import addressbook from '@/static/images/icons/user/address-book.png';
import toggleSchool from '@/static/images/icons/user/toggle-school.png';
import photo from '@/static/images/icons/user/photo.png';
import forget from '@/static/images/icons/user/forget.png';

import * as commonApi from '@/plugins/api/common.js';
import { payMixin } from "@/plugins/mixin.js";
export default {
  mixins: [payMixin],
  computed: {
    userInfo() {
      return this.$store.getters.userInfo;
    },
    studentInfo() {
      return this.$store.getters.studentInfo;
    },
    studentList() {
      return this.$store.getters.studentList;
    }
  },
  data() {
    return {
      isSubscribe: '',
      mobile: '',
      showModal: false,
      version: '',
      call_type: null,

      userData: {
        avatar: []
      },
      imageList: [],
      headImg: '',

      fileLists: [],
      default: 5 * 1024 * 1024,
      camera: false,


      menuList: [
        { key: '添加家长', icon: addressbook, url: `${this.$path.parentSetting}?showModal=true` },
        { key: '切换学生', icon: toggleSchool, url: this.$path.studentList },
        { key: '人脸照片', icon: photo, url: this.$path.uploadFace },
        { key: '修改密码', icon: forget, url: this.$path.changePsw },
      ],

      explainList: [
        // #ifdef APP-PLUS
        { key: '个人信息收集清单', icon: user1, url: `${this.$path.privacy}?key=parent_personal_agreement` },
        { key: '第三方共享信息清单', icon: user6, url: `${this.$path.privacy}?key=parent_thirdpartyshare_agreement` },
        // #endif
        { key: '用户协议', icon: user2, url: `${this.$path.privacy}?key=parent_user_agreement` },
        { key: '隐私协议', icon: user5, url: `${this.$path.privacy}?key=parent_privacy_agreement` },
      ],

      aboutList: [
        { key: '联系我们', icon: user4, url: this.$path.contact },
        // { key: '留言反馈', icon: user3 },
      ]
    };
  },
  async onLoad() {
    // #ifdef H5
    await this.getWxConfig();
    // #endif
    // #ifdef APP-PLUS
    this.AndroidCheckUpdate();
    // #endif
  },
  onShow() {
    this.getPhone();
    this.getSchoolSetting()
  },
  methods: {
    launchAppWithParams() {
      const jumpUrl = `pages/subscribe/subscribe?uid=${this.userInfo.uid}&token=${this.userInfo.token}&com_id=${this.studentInfo.com_id}&corp_id=${this.studentInfo.corp_id}&student_id=${this.studentInfo.student_id}&room_id=${this.studentInfo.room_id}`;
      return jumpUrl;
    },
    onLaunchApp() {
      if (!this.payConfigLoading) {
        uni.showModal({
          title: "系统提示",
          content: "加载微信组件失败，点击确定重新加载！",
          success: (res) => {
            if (res.confirm) {
              location.reload();
            }
          }
        })
      }
    },

    async getSchoolSetting() {
      const res = await commonApi.getSchoolSetting(this.studentInfo.com_id)
      const callTypeElement = res.data.data.find((ele) => ele.name === 'call_type');
      this.call_type = callTypeElement ? callTypeElement.value : 'trtc';
    },
    //获取班主任电话
    async getPhone() {
      const { data } = await commonApi.getHeaderTeacher({
        student_id: this.studentInfo.student_id,
        grade_id: this.studentInfo.grade_id,
        class_id: this.studentInfo.class_id
      })
      if (data.code === 1) {
        this.mobile = data.data.mobile
      }
    },
    loginOut() {
      uni.showModal({
        title: '提示',
        content: '确定退出吗？',
        cancelText: '取消',
        confirmText: '确定',
        success: res => {
          if (res.confirm) {
            this.$store.dispatch('toLoginPage', { relogin: 1 });
          }
        }
      });
    },

    handleMenuClick(url) {
      uni.navigateTo({ url });
    },

    AndroidCheckUpdate() {
      plus.runtime.getProperty(plus.runtime.appid, (wgtinfo) => {
        this.version = wgtinfo.version //客户端版本号
      })
    },

    handleJump(url) {
      if (!url) return;
      uni.navigateTo({
        url: url
      });
    },

  },
};
</script>

<style scoped="scoped" lang="scss">
.content {
  position: relative;
}

.content-bg {
  height: 556rpx;
  padding: 0 30rpx;
  background-image: url('@/static/images/user-bg.png');
  background-repeat: no-repeat;
  background-size: cover;
  position: relative;

  .content-bg-info {
    padding-top: 120rpx;
    padding-left: 25rpx;
    display: flex;
    justify-content: space-between;

    .avatar-wrap {
      flex: 1;
      display: flex;
      align-items: center;
    }

    .edit {
      padding: 20rpx;
      width: 40rpx;
      height: 40rpx;
    }

    .content-bg-avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 50%;
      background: #efefef;
      border: 4rpx solid #fff;
    }

    .content-bg-world {
      margin-left: 24rpx;
      color: #fff;

      .name {
        font-size: 36rpx !important;
        font-weight: 500;
        line-height: 1;
        margin-bottom: 20rpx;
      }

      .school {
        font-size: 24rpx !important;
        line-height: 1;
      }
    }
  }

  .menu {
    width: calc(100% - 60rpx);
    height: 200rpx;
    position: absolute;
    left: 30rpx;
    bottom: 36rpx;
    background: #FFFFFF;
    border-radius: 10px;
    display: flex;
    justify-content: space-around;
    align-items: center;

    .menu-item {
      text-align: center;

      .menu-item-icon {
        width: 80rpx;
        height: 80rpx;
      }
    }
  }


  .content-bg-top,
  .content-bg-bottom {
    width: 100vw;
    height: 246rpx;
  }

  .content-bg-top {
    background: #287ff9;

    .content-bg-top-left {
      width: calc(50% - 70rpx);
      height: 100%;
      background: #287ff9;
      border-radius: 0 0 24rpx 0;
    }

    .content-bg-top-middle {
      position: relative;
      width: 140rpx;
      height: 100%;
      background: #287ff9;

      &::before {
        position: absolute;
        bottom: -56rpx;
        left: 0rpx;
        content: '';
        width: 140rpx;
        height: 140rpx;
        background: #fff;
        border-radius: 50% 50% 0 0;
      }
    }

    .content-bg-top-right {
      width: calc(50% - 70rpx);
      height: 100%;
      background: #287ff9;
      border-radius: 0 0 0 24rpx;
    }
  }

  .content-bg-bottom {
    background: #fff;
  }
}

.content-wrap {
  padding: 0 30rpx 50rpx;
}

.content-main {
  position: relative;
  z-index: 3;
  box-sizing: border-box;
  margin-bottom: 40rpx;

  .desc {
    padding-top: 10rpx;
    color: #888E96;
    display: block;
    margin-bottom: 20rpx;
  }

  .content-list {
    border-radius: 10rpx;
    padding: 0 20rpx;
    overflow: hidden;
    background-color: #fff;

    .content-list-item {
      height: 100rpx;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #ECECEC;

      &:last-child {
        border-bottom: none;
      }

      .thumb {
        width: 36rpx;
        height: 36rpx;
        margin-right: 28rpx;
      }
    }
  }
}

.text {
  font-weight: 500;
  color: #292E36;
}

.logout {
  width: 100%;
  height: 96rpx;
  line-height: 96rpx;
  background: #FFFFFF;
  border-radius: 10rpx;
  text-align: center;
}

::v-deep .body-common-style {
  padding: 0;
}
</style>
