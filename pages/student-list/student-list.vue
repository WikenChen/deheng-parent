<template>
    <!-- 学生列表 -->
    <ui-page pageType="ui-page" navStyle="dark" :control="false" backgroundColor="#3395ff" color="#fff" title="选择学生">
        <view class="student-page ph20">
            <view :style="{ 'height': currentOptions.sweep_code ? 'calc(100vh - 160rpx)' : '100%', 'overflow': 'scroll' }">
                <block v-for="(item, index) in studentList" :key="index">
                    <StudentItem :item="item" @item-click="selectChildren" />
                </block>
            </view>
            <view class="footer-btn" v-if="currentOptions.sweep_code">
                <button class="btn" @click="onBinding">添加学生</button>
            </view>
            <ui-empty v-if="!studentList.length" />
        </view>
    </ui-page>
</template>

<script>
import StudentItem from './components/student-item.vue';
import appPath from '@/plugins/app-path.js';

export default {
    components: { StudentItem },
    computed: {
        studentList() {
            console.log(this.$store.getters.studentList)
            return this.$store.getters.studentList;
        }
    },
    onLoad(options) {
        this.currentOptions = options;
    },
    data() {
        return {
            currentOptions: {}
        }
    },
    methods: {
        // 选择学生
        selectChildren(studentInfo) {
            uni.showToast({
                title: '已切换至' + studentInfo.student_name,
                icon: 'none'
            });

            this.$store.commit('setStudentInfo', studentInfo);
            setTimeout(() => {
                console.log(this.currentOptions.sweep_code)
                if (this.currentOptions.sweep_code) {
                    const pages = getCurrentPages();
                    const currentPage = pages[pages.length - 1];
                    let query = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
                    uni.navigateTo({
                        url: query != '' ? appPath.chatServiceIndex + `?${query}` : appPath.chatServiceIndex
                    });
                } else {
                    let redirect = '/' + (uni.getStorageSync('redirect') || '');
                    uni.setStorageSync('redirect', '');
                    if (
                        redirect == '/' ||
                        redirect == this.$path.home ||
                        redirect == this.$path.personal
                    ) {
                        if (redirect == '/') redirect = this.$path.home;
                        uni.switchTab({ url: redirect });
                    } else {
                        uni.redirectTo({ url: redirect });
                    }
                }
            }, 1000);
        },
        onBinding() {
            let query = this.$route.fullPath.indexOf('?') != -1 ? this.$route.fullPath.split('?')[1] : '';
            uni.navigateTo({
                url: query != '' ? appPath.bindingStudent + `?${query}` : appPath.bindingStudent
            });
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep .ui-page-body {
    padding-bottom: 0 !important;
}

.student-page {
    padding: 20rpx 30rpx;
}

.footer-btn {
    width: 100%;
    display: flex;
    justify-content: center;
    margin-top: 20rpx;

    .btn {
        width: 690rpx;
        height: 88rpx;
        background: #3f8fff;
        border-radius: 10rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
        font-family: PingFang SC;
        font-weight: 500;
        color: #ffffff;
    }
}
</style>
