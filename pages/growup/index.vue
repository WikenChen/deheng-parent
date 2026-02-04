<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" title="成长中心">
        <view class="main-content">
            <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab" class="main-content-top"></ui-new-tab>
            <scroll-view v-if="tableData.length" :style="{ height: scrollHeight + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container pl20 pr20">
                    <growup-item :activeName="activeName" v-for="(item, index) in tableData" :key="index" :item="item" class="list-page-item"></growup-item>
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js'
import growupItem from './components/growup-item.vue';
export default {
    components: { growupItem },
    mixins: [commonMixin],
    data() {
        return {
            tabs: [
                {
                    name: '德育',
                    active: 'moral'
                },
                {
                    name: '获奖',
                    active: 'reward'
                },
                {
                    name: '任职',
                    active: 'job'
                }
            ],
            activeName: 'moral',
        }
    },
    computed: {
        postUrl() {
            return `/parent/student/${this.activeName}/pager`;
        }
    },
    onLoad() {
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });
    },
    methods: {
        onTab(active) {
            this.tableData = []
            this.searchData.page = 1
            this.getData()
        },
    }
}
</script>

<style lang="scss" scoped>
.growup {
    padding: 0 30rpx 24rpx 30rpx;
}
</style>