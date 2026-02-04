<template>
    <!-- 家庭作业 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="家庭作业">
        <view class="main-content">
            <scroll-view v-if="tableData.length" :style="{ height: scrollHeight + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore" class="p20 border-box">
                <view class="list-page-container">
                    <homeworkItem v-for="(item, index) in tableData" :key="index" :item="item" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js'
import homeworkItem from './components/list-item.vue';
import utils from '@/plugins/utils.js';

export default {
    components: { homeworkItem },
    mixins: [commonMixin],
    data() {
        return {
            postUrl: '/parent/student/homework/pager'
        }
    },
    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        }
    },

    onLoad() {
        this.getData().then(() => {
            this.initHeight('.main-content', null);
        });
    },
    onShow() {
        uni.$off('handleSuccess');
        uni.$on('handleSuccess', data => {
            if (data) {
                this.tableData = []
                this.getData();
            }
        });
    },
    onUnload() {
        uni.$off('handleSuccess');
    },
    methods: {
        onListSuccess(list) {
            return list.map(elm => {
                const imgList = [];
                const audioList = [];
                const videoList = [];
                const otherList = [];
                elm.attachments.forEach(v => {
                    if (v) {
                        if (utils.isImageExt(v.file_ext)) {
                            imgList.push(v);
                        } else if (utils.isAudioExt(v.file_ext)) {
                            audioList.push(v);
                        } else if (utils.isVedioExt(v.file_ext)) {
                            videoList.push(v);
                        } else {
                            otherList.push(v);
                        }
                    }
                });
                return {
                    ...elm,
                    imgList,
                    audioList,
                    videoList,
                    otherList
                };
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.content {
    // padding: 30rpx;
}
</style>
