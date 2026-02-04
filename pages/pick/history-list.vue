<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" title="接送历史">
        <view style="padding:26rpx 30rpx">
            <scroll-view v-if="tableData.length" :style="{ height: 'calc(100vh - 52rpx)' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                <view class="list-page-container">
                    <HistoryItem v-for="item in tableData" :value="item" @on-click="onDetail" />
                </view>
                <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
            </scroll-view>
            <ui-empty v-else></ui-empty>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin.js';
import * as pickApi from '@/plugins/api/pick.js';

import HistoryItem from './components/HistoryItem.vue';

export default {
    components: {

        HistoryItem
    },
    mixins: [commonMixin],
    data() {
        return {
            postUrl: '/parent/pick/history/pager',
            tabIndex: 0,
            isSubscribe: ''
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
        this.getData()
        this.getSubscribeDetail();
    },

    methods: {
        async getSubscribeDetail() {
            try {
                const { data } = await pickApi.subscribeDetail({
                    parent_uid: this.studentInfo.parent_uid,
                    student_id: this.studentInfo.student_id
                });
                console.log('data', data.data.status);
                this.isSubscribe = data.data.status || 0
            } catch (e) {
            }
        },
        onSubmit() {
            uni.showModal({
                title: '温馨提示',
                content: `请问是否${this.isSubscribe == 1 ? '取消' : ''}订阅消息?`,
                success: async ({ confirm }) => {
                    if (confirm) {
                        try {
                            const res = await pickApi.subscribeSave({
                                parent_uid: this.studentInfo.parent_uid,
                                student_id: this.studentInfo.student_id,
                                status: Math.abs(this.isSubscribe - 1)
                            })
                            this.getSubscribeDetail()
                            uni.showToast({
                                title: res.data.message,
                                icon: 'none'
                            })
                        } catch (e) {
                            console.log(e);
                        }
                    }
                }
            })


        },

        // async bindPickerChange(e) {
        //     const message = this.messageList[e.detail.value].label;
        //     try {
        //         const {
        //             data
        //         } = await pickApi.sendMsgTeacher({
        //             message
        //         });
        //         uni.showModal({
        //             showCancel: false,
        //             content: data.message,
        //         })
        //     } catch (e) {
        //         //TODO handle the exception
        //         console.error(e);
        //     }
        // },

        // 跳转到接送详情
        onDetail(item) {
            uni.navigateTo({
                url: `${this.$path.pickHistoryDetail}?id=${item.id}`
            });
        },
    }
}
</script>

<style lang="scss" scoped>
.list {
    padding: 28rpx;
    padding: 20rpx 0;
    background-color: white;
}

.table-wrap {
    overflow: hidden;
    border: 1px solid #d3def0;
    border-radius: 10rpx;
}

.subscribe-wrapper {
    position: relative;
    background-color: white;
    padding: 40rpx;
    width: 600rpx;
    overflow: hidden;
}

.subscribe-btn {
    position: absolute;
    top: 78rpx;
    right: 28rpx;
    /* #ifdef MP-WEIXIN */
    top: 100rpx;
    left: 100rpx;
    /* #endif */
    z-index: 10;
    border-radius: 28rpx;
    text-align: right;
    padding-right: 24rpx;
    height: 26rpx;
    font-size: 26rpx;
    font-family: PingFang SC;
    font-weight: 400;
    color: #ffffff;
    width: 130rpx;
    height: 56rpx;
    line-height: 54rpx;
    background: rgba($color: #007dfc, $alpha: 0.74);

    &::before,
    &::after {
        content: '';
        display: block;
        position: absolute;
        left: 24rpx;
        top: 26rpx;
        width: 22rpx;
        height: 4rpx;
        background-color: white;
    }

    &::after {
        transform: rotate(90deg);
    }
}
</style>
