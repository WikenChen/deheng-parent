<template>
    <view style="height: 100%;">
        <ui-page pageType="ui-page" title="作业详情" navStyle="dark" backgroundColor="#3395ff">
            <view class="content" v-if="homeworkData.id">
                <ListItem :item="homeworkData" :showBtn="false" />
                <template v-for="(item, index) in tableData" :key="index">
                    <DetailItem :item="item" @on-play="onPlay" />
                </template>
            </view>
            <ui-empty v-else></ui-empty>
        </ui-page>
        <ui-player-video ref="playerVideo" />
    </view>
</template>

<script>
import * as homeworkApi from '@/plugins/api/homework.js';
import ListItem from './components/list-item.vue';
import DetailItem from './components/detail-item.vue';

export default {
    components: {

        ListItem,
        DetailItem
    },
    data() {
        return {
            homeworkData: {},
            tableData: [],
            detailId: null
        };
    },
    onLoad(options) {
        // this.homeworkData = uni.getStorageSync('homeworkData');
        // uni.removeStorageSync('homeworkData');
        if (options.id) {
            this.detailId = options.id
            this.getDetail()
            this.getData();
            uni.$on('handleSuccess', data => {
                if (data) {
                    // this.homeworkData.is_complete = 1
                    // this.homeworkData.id = options.id
                    this.getDetail()
                    this.getData();
                }
            });
        }

    },
    onUnload() {
        uni.$off('handleSuccess');
    },
    methods: {
        async getData() {
            const { data } = await homeworkApi.getHomeworkRecord({
                home_work_id: this.detailId
            });
            if (data.code == 1) {
                this.tableData = data.data;
            }

        },
        onPlay(data) {
            this.$refs.playerVideo.open(data);
        },
        async getDetail() {
            const { data } = await homeworkApi.getHomeworkDetail(this.detailId)
            console.log('data', data);
            if (data.code === 1) {
                // this.homeworkData = data.data
                this.homeworkData = this.onListSuccess([data.data])[0] || {}
            }
        },
        onListSuccess(list) {
            const imgExt = ['jpg', 'jpeg', 'png'];
            const audioExt = ['acc', 'ogg', 'mp3'];
            const videoExt = ['mp4', 'flv', 'rmvb'];
            return list.map(elm => {
                const imgList = [];
                const audioList = [];
                const videoList = [];
                const otherList = [];
                elm.attachments.forEach(v => {
                    if (v) {
                        if (imgExt.includes(v.file_ext)) {
                            imgList.push(v);
                        } else if (audioExt.includes(v.file_ext)) {
                            audioList.push(v);
                        } else if (videoExt.includes(v.file_ext)) {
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
    position: relative;
    z-index: 2;
    padding: 20rpx 20rpx;
    box-sizing: border-box;
}
</style>
