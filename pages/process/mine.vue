<template>
    <view class="tab-main-content">
        <view class="main-content-top">
            <view class="flex space-between index-module-head">
                <search-form v-model="searchData" :datas="inputList" @on-change="onSearch" />
            </view>
            <view class="tab-list-title">
                <view @tap="changeTabApprove('0')" :class="{ btna: activeStatusApprove == '0' }">待审批</view>
                <view @tap="changeTabApprove('1')" :class="{ btna: activeStatusApprove == '1' }">审批中</view>
                <view @tap="changeTabApprove('2,-2')" :class="{ btna: activeStatusApprove == '2,-2' }">已审批</view>
            </view>
        </view>
        <view class="index-module-list">
            <scroll-view v-if="!isNull" @scroll="scroll" :scroll-top="scrollTop" class="index-module-list-scroll" :style="{ height: scrollHeight + 'px' }" enableBackToTop="true" scroll-y @scrolltolower="loadMore">
                <view class="block-item" v-for="(item, index) in tableData" :key="index">
                    <view class="block-header">
                        <text class="block-header-name">{{ item.apply_uname }}</text>
                        <text class="fr c-f">{{ item.status_text }}</text>
                    </view>
                    <view class="block-content">
                        <view class="block-content-title" v-if="item.user_type == 1">{{ item.title }}</view>
                        <view class="block-content-title" v-if="item.user_type == 2">{{ item.apply_uname }}的{{
                            item.template_info.name }}</view>
                        <view class="block-content-desc c-f">申请时间时间：{{ item.create_time }}</view>
                        <!-- <view class="block-content-desc c-f">当前审批人：{{ item.current_approval_name }}</view> -->
                        <view class="block-footer">
                            <view class="block-footer-right">
                                <view class="view-bt uni-bg-blue" @tap.stop="onDetail(item)">查看</view>
                                <template v-if="searchData.type == 4">
                                    <view class="view-bt uni-bg-green" v-if="item.apply_status == 2" @tap.stop="onEdit(item)">
                                        重申
                                    </view>
                                    <view class="view-bt uni-bg-red" v-if="item.apply_status == 1" @tap.stop="onRemove('/parent/oa/approval/apply/cancel', { apply_id: item.apply_id })">撤消
                                    </view>
                                </template>
                            </view>
                        </view>
                    </view>
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <view v-else :style="{ height: scrollHeight + 'px' }">
                <ui-empty />
            </view>
        </view>
    </view>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
import Bus from '@/plugins/eventBus.js';

export default {
    mixins: [commonMixin],
    components: {},
    data() {
        return {
            uid: '',
            postUrl: '/parent/oa/approval/apply/pager',
            inputList: [{
                placeholder: '请选择审批类型',
                type: 'select',
                key: 'template_id',
                defaultData: [
                    { label: '全部', value: '' },
                ],
                data: [],
                url: '/parent/oa/approval/template/lists'
            }],
            activeStatusApprove: 0, // 我的申请 tab 状态值
        }
    },
    mounted() {
        this.uid = uni.getStorageSync(this.$store.state.key)['uid'];
        // 我的申请
        this.searchData.status = this.activeStatusApprove;
        this.searchData.user_type = 2
        this.searchData.type = 4
        this.getData().then(() => {
            this.initHeight('.tab-main-content', '.main-content-top');
        });
        this.$forceUpdate();
        Bus.on('resetList', () => {
            this.getData().then(() => {
                this.initHeight('.tab-main-content', '.main-content-top');
            });
            this.$forceUpdate();
        })
    },
    onLoad(options) {

    },
    computed: {
        canCancelPass() {
            return apply => {
                return apply.apply_uid === this.uid && apply.apply_status === 1 && apply.approval_status == 2 && apply.is_cancel_finish == 1;
            };
        },
        canCancel() {
            return apply => {
                return apply.apply_uid === this.uid && apply.apply_status === 1 && (apply.approval_status == 0 || apply.approval_status == 1);
            };
        },
        canReApply() {
            return apply => {
                return apply.apply_uid === this.uid && (apply.apply_status === 2 || apply.approval_status === -2);
            };
        },
    },
    methods: {
        onDetail(item) {
            let historyShow = false
            uni.navigateTo({
                url: this.$path.processView + '?apply_id=' + item.apply_id + '&historyShow=' + historyShow
            });
            uni.setStorage({
                key: 'isLCSP',
                data: 'false'
            });
            uni.setStorage({
                key: 'detailName',
                data: item.apply_uname + '的' + item.template_info.name
            });
            uni.setStorage({
                key: 'detailsName',
                data: '申请'
            });
        },
        onEdit(item) {
            uni.navigateTo({
                url: '/pages/process/apply?id=' + item.template_id + '&apply_id=' + item.apply_id
            });
        },
        // tab切换 (我的申请)
        changeTabApprove(item) {
            this.searchData = {
                page: 1,
                limit: 5,
                type: 4
            }
            this.tableData = []
            this.activeStatusApprove = item;
            // 我的申请
            this.searchData.status = this.activeStatusApprove;
            this.searchData.user_type = 2
            this.getData().then(() => {
                this.initHeight('.tab-main-content', '.main-content-top');
            });
        }
    }
}
</script>

<style scoped lang="scss">
.block-content {
    view {
        line-height: 1.8;
    }
}
</style>