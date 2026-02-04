<template>
    <!-- 接送家属 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" title="接送家属">
        <scroll-view v-if="tableData.length" :style="{ height: 'calc(100vh - 100rpx)' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore" class="p20">
            <view class="list-page-container">
                <ParentItem v-for="(item, index) in tableData" :key="index" class="list-page-item" :item="item" @on-select="onUpdate" @on-delete="onDelete"></ParentItem>
            </view>
            <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
        </scroll-view>
        <ui-empty v-else></ui-empty>


        <view slot="footer" class="app-footer">
            <view class="app-footer-item app-footer-item--primary" @click="onCreate">
                <uni-icons color="#fff" type="plus" size="20" style="margin-right:10rpx"></uni-icons>
                <view style="font-size:28rpx;color:#fff">添加家属</view>
            </view>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin, eventCananeMixin } from '@/plugins/mixin.js';
import * as pickApi from '@/plugins/api/pick.js';
import ParentItem from './components/ParentItem.vue';

export default {
    components: { ParentItem },
    mixins: [commonMixin, eventCananeMixin],
    data() {
        return {
            postUrl: '/parent/pick/parent/pager'
        }
    },

    onShow() {
        this.listData = []
        this.getData()
    },

    methods: {
        // 删除
        onDelete(item) {
            uni.showModal({
                title: '提示',
                content: '确定删除吗?',
                success: async ({ confirm }) => {
                    if (confirm) {
                        const { data } = await pickApi.deleteParent({ id: item.id })
                        uni.showToast({
                            title: data.message,
                            duration: 1000,
                            icon: 'none'
                        });
                        this.listData = []
                        this.searchData.page = 1
                        this.getData()

                    }
                }
            });
        },

        onUpdate(item) {
            this.onNavigateTo(`${this.$path.pickParentAdd}?id=${item.id}`);
        },

        onCreate() {
            this.onNavigateTo(`${this.$path.pickParentAdd}`);
        }
    }
}
</script>

<style lang="scss" scoped>
::v-deep uni-scroll-view {
    width: auto !important;
}

// 头像管理
.face {
    &-list {
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        padding: 20rpx 20rpx;
    }

    &-item {
        position: relative;
        display: flex;
        align-items: center;
        width: 100%;
        border-radius: 10rpx;
        box-shadow: $app-shadow;
        background: white;
        overflow: hidden;

        &:not(:last-child) {
            margin-bottom: 30rpx;
        }

        &-wrap {
            flex-grow: 1;
            position: relative;
            padding: 20rpx 40rpx;
            border-radius: 10rpx;
        }

        &__album-wrap {
            width: 240rpx;
            height: 240rpx;
            font-size: 0;
            background-color: $app-bg-color-grey;
        }

        &__album {
            width: 100%;
            height: 100%;
        }

        &__close {
            position: absolute;
            right: 20rpx;
            top: 20rpx;
            font-size: 40rpx;
            color: #ddd;
            z-index: 100;
        }

        &__name {
            font-size: $app-font-size-base;
            color: $app-color-primary;
            margin-bottom: 12rpx;
        }

        &__desc {
            font-size: $app-font-size-small;
            color: $app-text-color;
            margin-bottom: 8rpx;
        }
    }
}

.app-footer-item {
    display: flex;
    justify-content: center;
    align-items: center;
    position: fixed;
    width: 100%;
    bottom: 0;
    left: 0;
    height: 88rpx;
}
</style>