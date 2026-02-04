<template>
  <view class="index-view">
    <view class="index-view-student tab-active">请填写学生信息</view>
    <view
      class="index-view-input-box"
      :class="[synonymList.length > 0 ? 'synonym' : '']"
    >
      <view class="index-view-input-box-list grade flex">
        <picker :range="gradeName" @change="changeGrade">
          <input
            :style="disabled ? 'pointer-events: none' : ''"
            :disabled="disabled"
            class="uni-input"
            v-model="grade_name"
            readonly
            placeholder="选择年级"
          />
          <uni-icons
            type="arrowright"
            size="16"
            class="uni-icons-style"
            style="margin-right: 20rpx"
          />
        </picker>
      </view>
      <view
        class="index-view-input-box-list class flex"
        :class="[grade_name == '' ? 'disabled-view' : '']"
      >
        <picker
          :range="className"
          @change="changeClass"
          :disabled="grade_name == ''"
        >
          <input
            :style="disabled ? 'pointer-events: none' : ''"
            :disabled="disabled"
            class="uni-input"
            v-model="class_name"
            readonly
            placeholder="选择班级"
          />
          <uni-icons
            type="arrowright"
            size="16"
            style="margin-right: 20rpx"
            class="uni-icons-style"
            :style="{ color: grade_name == '' ? '#c0c4cc' : '#333' }"
          />
        </picker>
      </view>
      <view
        class="index-view-input-box-list name uni-input-wrapper"
        :class="[grade_name == '' || class_name == '' ? 'disabled-view' : '']"
        :style="{ marginBottom: synonymList.length > 0 ? '70rpx' : '92rpx' }"
      >
        <input
          class="uni-input"
          style="width: 100%"
          v-model="form.student_name"
          @input="keywordsInput"
          :disabled="grade_name == '' || class_name == ''"
          placeholder="填写姓名"
        />
        <img
          v-if="showClearIcon"
          src="@/static/images/sweep-code/clear.png"
          @click="onClear"
          class="clear-img"
          alt=""
        />
      </view>

      <view v-if="synonymList.length > 0">
        <!-- <view class="synonym-title">存在同名学生！</view> -->
        <view class="synonym-binding">请选择您的孩子进行绑定</view>
        <view class="synonym-box">
          <view
            v-for="(item, index) in synonymList"
            :key="index"
            class="synonym-box-list flex"
            :class="[synonymActive == index ? 'synonym-active' : '']"
            @click="onSynonymActive(item, index)"
          >
            <img
              :src="
                item.photo.length != 0 ? item.photo[0].file_path : defaultImg
              "
              alt=""
            />
            <view>
              <view class="synonym-name">{{ item.name }}</view>
              <view class="synonym-phone">{{ item.grade_name }} {{ item.class_name }}</view>
            </view>
			<checkbox 
			    :checked="synonymActive == index" 
			    class="checkbox"
			    color="#5dc970" 
				style="display: flex;justify-content: flex-end;flex: 1;"
			/>
          </view>
        </view>
      </view>
      <button
        class="confirm-login"
        :class="[isBtnDisabled ? 'disabled-style' : 'not-disabled-style']"
        @click="confirmLogin"
      >
        提交绑定
      </button>
    </view>
    <uni-popup ref="popup" type="center" :maskClick="false">
      <view class="alert-view">
        <view class="title">请确认学生信息(年级, 班级, 姓名)</view>
        <view class="note">( 注: 学生姓名务必填写正确 )</view>
        <view class="data-list flex">
          <view>年级:</view>
          <view style="color: #999">{{ grade_name }}</view>
        </view>
        <view class="data-list flex">
          <view>班级:</view>
          <view style="color: #999">{{ class_name }}</view>
        </view>
        <view class="data-list flex">
          <view>学生姓名:</view>
          <view style="color: #999">{{ form.student_name }}</view>
        </view>
        <view class="flex">
          <button class="cancel" @click="close('cancel')">取消</button>
          <button class="confirm" @click="close('confirm')">确定</button>
        </view>
      </view>
    </uni-popup>
  </view>
</template>

<script>
import http from "@/plugins/http.js";
import utils from "@/plugins/utils.js";
import appPath from "@/plugins/app-path.js";
export default {
  props: {
    disabled: {
      type: Boolean,
      default: true,
    },
  },
  watch: {
    "form.student_name": {
      handler: function (newValue) {
        if (newValue == "") {
          this.synonymList = [];
          this.isBtnDisabled = true;
        }
      },
      deep: true,
    },
  },
  data() {
    return {
      form: {
        grade_id: "",
        class_id: "",
        student_name: "",
        student_id: "",
        gender: 0,
      },
      grade_name: "",
      class_name: "",
      gradeList: [],
      gradeName: [],
      classList: [],
      className: [],
      defaultImg: require("@/static/images/default_head.png"),
      synonymList: [],
      showClearIcon: false,
      synonymActive: -1,
      synonymBridge: -1,
      bridgeName: "",
      isBtnDisabled: true,
    };
  },
  mounted() {
   if (this.$route.query.corp_id) {
     uni.setStorageSync('corpId', this.$route.query.corp_id);
	  
   }
    this.getGrade();
    this.debouncedKeywordsInput = utils.debounce(async (event) => {
      this.inputClearValue = event.detail.value;
      this.synonymBridge = event.detail.value;
      if (event.detail.value.length > 0) {
        this.showClearIcon = true;
      } else {
        this.showClearIcon = false;
      }
      if (this.inputClearValue != "") {
        await http
          .post(`/parent/exempt/info/lists`, {
            grade_id: this.form.grade_id,
            class_id: this.form.class_id,
            keywords: this.inputClearValue,
          })
          .then((res) => {
            let { code, data } = res.data;
            if (code == 1) {
              this.synonymList = data;
              this.isBtnDisabled = false;
            }
          });
      } else {
        this.synonymList = [];
      }
    });
  },
  methods: {
    // 获取年级
    async getGrade() {
      await http.post(`/parent/exempt/grade/lists`).then((res) => {
        let { code, data, message } = res.data;
        if (code == 1) {
          data.forEach((item, index) => {
            this.gradeList.push(item);
            this.gradeName.push(item.name);
          });
        } else {
          uni.showToast({
            title: message,
            icon: "none",
          });
        }
      });
    },
    // 选择年级
    async changeGrade(e) {
	  this.classList= []
	  this.className= []
      let index = e.target.value;
      this.grade_name = this.gradeName[index];
      this.form.grade_id = this.gradeList[index].id;
      this.form.class_id = "";
      this.class_name = "";
      await http
        .post(`/parent/exempt/classes/grade_linkage_lists`, { grade_id: this.form.grade_id })
        .then((res) => {
          let { code, data, message } = res.data;
          if (code == 1) {
            data.forEach((item, index) => {
              this.classList.push(item);
              this.className.push(item.name);
            });
          } else {
            uni.showToast({
              title: message,
              icon: "none",
            });
          }
        });
    },
    // 选择班级
    changeClass(e) {
      let index = e.target.value;
      this.class_name = "";
      this.class_name = this.className[index];
      this.form.class_id = this.classList[index].id;
    },
    // 填写学生姓名事件
    keywordsInput(event) {
      this.inputClearValue = event.target.value;
      this.debouncedKeywordsInput(event);
    },
    onClear() {
      this.showClearIcon = false;
      this.form.student_name = "";
      this.isBtnDisabled = true;
    },
    // 选择同名学生
    onSynonymActive(val, index) {
      if (this.synonymActive == index) {
        this.synonymActive = -1;
        this.form.student_id = "";
        this.form.gender = 0;
        this.form.student_name = this.synonymBridge;
      } else {
        this.synonymActive = index;
        this.form.student_id = val.id;
        this.form.student_name = val.name;
        this.form.gender = val.gender;
      }
	  console.log(this.form);
    },
    // 提交审核
    confirmLogin() {
      if (this.isBtnDisabled) {
        return;
      }
      if (this.form.grade_id == "") {
        uni.showToast({
          title: "请选择年级！",
          icon: "none",
        });
        return;
      }
      if (this.form.class_id == "") {
        uni.showToast({
          title: "请输入班级！",
          icon: "none",
        });
        return;
      }
      if (this.form.student_name == "") {
        uni.showToast({
          title: "请输入学生姓名！",
          icon: "none",
        });
        return;
      }
      this.$refs.popup.open();
    },
    async close(type) {
      await this.$refs.popup.close();
      if (type == "confirm") {
        await http
          .post(`/parent/exempt/bindstudent/binding`, {
            ...this.form,
            mobile: uni.getStorageSync("userMobile"),
            uid: uni.getStorageSync("userInfo").uid,
            parent_uid: uni.getStorageSync("userInfo").uid,
			student_id:this.form.student_id
          })
          .then((res) => {
            let { code, data, message } = res.data;
            if (code == 1) {
              let studentList = uni.getStorageSync("studentList");
			    // 再次检查确保是数组
			    if (!Array.isArray(studentList)) {
			       studentList = [];
			    }
              // 判断数组对象中是否存在该对象
              let hasStudentId = studentList.findIndex(
                (item) => item.student_id === data.student_list[0].student_id
              );
              // 如果有就替换，没有就添加
              if (hasStudentId === -1) {
                studentList.push(data.student_list[0]);
              }
              this.$store.commit("setStudentList", studentList);
              this.$store.commit("setStudentInfo", data.student_list[0]);
              let query =
                this.$route.fullPath.indexOf("?") != -1
                  ? this.$route.fullPath.split("?")[1]
                  : "";
              uni.navigateTo({
                url:
                  query != ""
                    ? appPath.chatServiceIndex + `?${query}`
                    : appPath.chatServiceIndex,
              });
            } else {
              uni.showToast({
                title: message,
                icon: "none",
              });
            }
          });
      } else if (type == "cancel") {
        console.log("cancel");
      }
    },
  },
};
</script>

<style lang="scss" scoped>
@import "~@/static/styles/sweep.scss";
.index-view {
  height: auto;
  padding: 32rpx 35rpx;
  min-height: 100%;
  &-student {
    color: $default-color;
    font-size: 40rpx !important;
    position: relative;
    display: inline-block;
    margin-bottom: 55rpx;
    font-weight: 600;
  }
  &-input-box {
    width: 676rpx;
    border-radius: 20rpx;
    border: 2rpx solid #ffffff;
    padding: 41rpx 31rpx 37rpx 25rpx;
    // background-color: rgba(237, 244, 252, 0.6);
    background-color: rgba(255, 255, 255, 0.4);
    &-list {
      width: 620rpx;
      background: #ffffff;
      border-radius: 10rpx;
      font-size: 28rpx !important;
      margin-bottom: 36rpx;
      border: 2rpx solid #fff;
      .uni-icons-style {
        position: absolute;
        right: 0;
        top: 50%;
        margin-top: -16rpx;
      }
    }
    .disabled-view {
      background-color: #f5f7fa;
      border-color: #e4e7ed;
      color: #c0c4cc;
    }
    .grade,
    .class,
    .name {
      padding: 26rpx 21rpx;
      uni-picker {
        width: 100%;
      }
      .uni-icons {
        line-height: normal;
        transform: rotate(90deg);
      }
    }
    .code {
      padding: 8rpx 8rpx 8rpx 21rpx;
      justify-content: space-between;
      button {
        line-height: normal;
        margin: 0;
        padding: 23rpx 22rpx 23rpx 21rpx;
        font-size: 28rpx !important;
        background-color: $btn-color;
        color: #fff;
      }
    }
    .name {
      // margin-bottom: 70rpx;
    }
  }
  .synonym {
    border: 1rpx solid #ff9600;
  }
  .confirm-login {
    color: #fff;
    padding: 26rpx 0;
    line-height: normal;
    font-size: 30rpx !important;
  }
  .not-disabled-style {
    background-color: $btn-color;
  }
  .disabled-style {
    background-color: $disabled-color;
  }
  .synonym-title {
    color: #ff9600;
    font-size: 32rpx !important;
    margin-bottom: 12rpx;
    font-weight: 600;
    line-height: normal;
  }
  .synonym-binding {
    color: $default-color;
    font-size: 28rpx !important;
    margin-bottom: 36rpx;
    font-weight: 600;
  }
  .synonym-box {
    width: 626rpx;
    max-height: 600rpx;
    overflow-y: scroll;
    box-sizing: border-box;
    margin-bottom: 31rpx;
    &-list {
      box-sizing: border-box;
      border: 1rpx solid #fff;
      width: 620rpx;
      padding: 18rpx 31rpx 18rpx 23rpx;
      background: #ffffff;
      border-radius: 10rpx;
      color: $default-color;
      margin-bottom: 31rpx;
      position: relative;
      &:last-of-type {
        margin-bottom: 0;
      }
      view {
        font-size: 28rpx !important;
        line-height: normal !important;
      }
      img {
        width: 94rpx;
        height: 94rpx;
        border-radius: 50%;
        margin-right: 24rpx;
      }
      .synonym-name {
        margin-bottom: 19rpx;
      }
    }
    .answer-img {
      width: 40rpx;
      height: 40rpx;
      position: absolute;
      right: 0;
      top: 50%;
      margin-top: -20rpx;
    }
  }
  .synonym-active {
    box-sizing: border-box;
    border: 1rpx solid #5dc970;
  }
  .uni-input-wrapper {
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    .clear-img {
      width: 36rpx;
      height: 36rpx;
      margin-right: 10rpx;
    }
  }
}
.alert-view {
  width: 650rpx;
  min-height: 230rpx;
  margin-top: 50rpx;
  box-sizing: border-box;
  padding: 40rpx 50rpx;
  border-radius: 20rpx;
  background-color: #ffffff;
  .title {
    text-align: center;
    font-size: 34rpx !important;
  }
  .note {
    text-align: center;
    color: #f00;
    margin-bottom: 40rpx;
  }
}
.data-list {
  width: 100%;
  justify-content: space-between;
  view {
    font-size: 32rpx !important;
  }
}

.cancel,
.confirm {
  height: 80rpx;
  width: 250rpx;
  margin: 40rpx 0 0 0;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  border-radius: 20rpx;
  padding: 0;
  border: 0;
  font-size: 32rpx;
}

.cancel {
  margin-right: 50rpx;
  color: #000000 !important;
  background: #f0f0f0 !important;
}

.confirm {
  background: #3f8fff !important;
  color: #fdfdfd !important;
}

.confirm.only {
  width: 500rpx;
  display: flex !important;
  margin: 40rpx auto 0 auto;
  font-size: 34rpx;
}
</style>
