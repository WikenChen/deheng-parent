<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" color="#fff" :title="titleName">
        <view class="main-content p20">
            <view class="main-content-top">
                <view class="tag">账户余额</view>
                <view class="flex-center-between pl30 pr30 mt20">
                    <view class="amount">{{ walletInfo.money || 0.00 }}</view>
                    <view class="refund-btn">退款</view>
                </view>
                <view class="amount-tab mt30">
                    <view class="amount-item">
                        <view class="amount-item-txt">历史支出</view>
                        <view class="amount-item-num">3200.00</view>
                    </view>
                    <view class="amount-item">
                        <view class="amount-item-txt">本月支出</view>
                        <view class="amount-item-num">3200.00</view>
                    </view>
                </view>
            </view>
            <ui-new-tab :tabs="tabs" v-model="activeName" @onChange="onTab"></ui-new-tab>
            <view class="list-wrap p20">
                <view class="search pl20">
                    <text class="date">2022-12</text>
                    <uni-icons class="search-icon" type="search" size="36rpx" color="#999"></uni-icons>
                </view>
                <scroll-view v-if="tableData.length" :style="{ height: (scrollHeight - absenceTabHeight - 80) + 'px' }" scroll-y="true" @scroll="scroll" :scroll-top="scrollTop" @scrolltolower="loadMore">
                    <view class="list-page-container pl20 pr20 mt30">
                        <view v-for="(item, index) in tableData" :key="index" :item="item" class="list-page-item pb20">
                            <view class="flex-center-between">
                                <view>
                                    <view class="list-status">{{ item.pay_status_text }}</view>
                                    <view class="list-date">{{ item.create_time }}</view>
                                </view>
                                <view class="list-amount pr20">{{ item.pay_amount }}</view>
                            </view>
                        </view>
                    </view>
                    <uni-load-more :status="loadingType == 1 ? 'loading' : loadingType == 2 ? 'noMore' : 'more'"></uni-load-more>
                </scroll-view>
                <ui-empty v-else></ui-empty>
            </view>
        </view>
    </ui-page>
</template>

<script>
import { commonMixin } from '@/plugins/mixin';
import * as canteenApi from '@/plugins/api/canteen.js';
import utils from '@/plugins/utils.js'; // 封装的工具集

export default {
    mixins: [commonMixin],
    components: {

    },
    data() {
        return {
            postUrl: '/parent/canteen/order/pager',
            absenceTabHeight: 0,
            activeName: 0,
            tabs: [
                {
                    name: '充值',
                    active: 0
                },
                {
                    name: '收支记录',
                    active: 1
                }
            ],
            titleName: '充值',

            walletInfo: {}
        }
    },
    mounted() {
        utils.getLabelData.call(this, '.absence-tab').then(res => { //ui-new-tab 高度
            this.absenceTabHeight = Math.ceil(res.height);
        })
    },
    async onLoad(option) {
        const { data } = await canteenApi.getWalletInfo();
        this.walletInfo = data.data || { is_order_canteen: '-1' };
        this.getData().then(() => {
            this.initHeight('.main-content', '.main-content-top');
        });
    },
    methods: {
        onTab(index) {
            this.activeName = index
            if (this.activeName == 0) {
                this.titleName = '流程申请'
            } else {
                this.titleName = '我的申请'
            }
        },
    }
}
</script>

<style lang="scss" scoped>
.main-content-top {
    height: 304rpx;
    box-sizing: border-box;
    border-radius: 20rpx;
    background-color: #2CA5FA;
    background-image: url('@/static/images/canteen/bg-top.png');
    background-size: cover;
    position: relative;

    .tag {
        position: relative;
        left: 0;
        top: 16rpx;
        color: #fff;
        width: 216rpx;
        height: 55rpx;
        line-height: 55rpx;
        background: #48D09E;
        border-radius: 0px 28rpx 28rpx 0px;
        padding-left: 31rpx;
    }

    .amount {
        font-size: 48rpx;
        color: #fff;
        font-weight: bold;
    }

    .refund-btn {
        width: 110rpx;
        text-align: center;
        height: 48rpx;
        line-height: 48rpx;
        background: #1D72FF;
        border-radius: 10rpx;
        color: rgba(255, 255, 255, 0.85);
    }

    .amount-tab {
        display: flex;
        align-items: center;
        justify-content: space-around;
        position: absolute;
        bottom: 20rpx;
        width: 100%;

        .amount-item {
            text-align: center;
            color: #fff;

            .amount-item-txt {
                color: rgba(255, 255, 255, 0.65);
                ;
            }

            .amount-item-num {
                font-weight: bold;
                font-size: 32rpx;
            }
        }
    }
}

.list-wrap {
    background-color: #fff;

    .search {
        height: 80rpx;
        line-height: 80rpx;
        background: #F5F7FA;
        border-radius: 10rpx;
        position: relative;

        .date {
            display: inline-block;
            width: 140rpx;
            font-size: 34rpx;
            color: #1E242D;
            position: relative;

            &::after {
                content: '';
                position: absolute;
                top: 32rpx;
                right: -20rpx;
                width: 0;
                height: 0;
                border-left: 14rpx solid transparent;
                border-right: 14rpx solid transparent;
                border-top: 20rpx solid #1E242D;
            }
        }

        .search-icon {
            position: absolute;
            right: 20rpx;
        }

    }

    .list-status {
        font-weight: 500;
        font-size: 28rpx;
        color: #131D28;
    }

    .list-date {
        font-weight: 400;
        font-size: 24rpx;
        color: #CACACA;
    }

    .list-amount {
        font-size: 36rpx;
        color: #1E242D;
    }
}

.list-page-container {

    .list-page-item {
        border-bottom: 2px solid #ededed;

        &:last-child {
            border-bottom: none;
        }
    }
}
</style>