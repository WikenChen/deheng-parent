<template>
    <!-- 请假列表 -->
    <ui-page navStyle="dark" backgroundColor="#3395ff" color="#fff" pageType="ui-page" title="学生请假">
        <view class="main-content">
            <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab" class="main-content-top"></ui-new-tab>
            <scroll-view v-if="tableData.length" :style="{ height: scrollHeight + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container">
                    <LeaveItem v-for="(item, index) in tableData" :key="index" :item="item" @on-edit="onEdit" @on-delete="onDelete" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
        <view slot="footer" class="app-footer app-footer--static leave-footer">
            <view class="app-footer-item app-footer-item--primary" @click="onCreate">请假申请</view>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin, eventCananeMixin } from '@/plugins/mixin.js';
import * as absenceApi from '@/plugins/api/absence.js';
import LeaveItem from './components/leave-item.vue';

export default {
    components: { LeaveItem },
    mixins: [commonMixin, eventCananeMixin],
    data() {
        return {
            postUrl: '/parent/student/leave/pager',
            tabs: [{
                name: '待审批',
                active: 0
            },
            {
                name: '审批中',
                active: 3
            },
            {
                name: '已撤回',
                active: 2
            },
            {
                name: '已审批',
                active: '1,-1'
            }
            ],
            activeName: 0,
        }
    },
    mounted() {
        this.tableData = []
        this.searchData.status = this.activeName
        delete this.searchData.is_group_apply_id
        if (this.activeName == 2) {
            this.searchData.is_group_apply_id = 0
        }
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });
    },

    methods: {
        onTab(index) {
            this.searchData.status = index
            this.tableData = []
            this.searchData.page = 1
            delete this.searchData.is_group_apply_id
            if (index == 2) {
                this.searchData.is_group_apply_id = 0
            }
            this.getData()
        },
        // 获取数据
        async getList() {
            return absenceApi.getStudentLeavePager(this.searchData)
        },

        onEdit(item) {
            this.onNavigateTo(this.$path.absenceLeaveAdd, item);
        },

        onCreate() {
            this.onNavigateTo(this.$path.absenceLeaveAdd, null);
        },

        onDelete(item) {
            uni.showModal({
                title: '提示',
                content: '是否确定撤回?',
                success: async ({ confirm }) => {
                    if (confirm) {
                        const { data } = await absenceApi.deleteStudentLeave({ id: item.id })

                        if (data.code === 1) {
                            uni.showModal({
                                title: '温馨提示',
                                content: data.message,
                                showCancel: false,
                                complete: () => {
                                    this.tableData = []
                                    this.getData()
                                }
                            })
                        } else {
                            uni.showModal({
                                title: '温馨提示',
                                content: data.message,
                                showCancel: false
                            })
                        }

                    }
                }
            });

        }
    }
}
</script>
<style lang="scss" scoped>
.leave-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
}

.list-page-container {
    padding: 0 30rpx;
}
</style>