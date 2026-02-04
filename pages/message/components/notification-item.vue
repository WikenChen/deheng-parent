<template>
    <view class="card">
        <view class="app-card" @click="onDetail">
            <view class="item-top">
                <view class="desc" :class="{ 'danger': item.readed === 0 }">{{ item.readed === 0 ? '未读' : '已读' }}</view>
                <view class="item-top-center">
                    <image :src="item.avatar || item.photo || '/static/images/default_head.png'" mode="aspectFill" class="avatar" />
                    <view>
                        <view class="name">{{ item.create_uname }}</view>
                        <view class="date">{{ item.create_time || '--' }}</view>
                    </view>
                </view>
            </view>
            <view class="item-middle">
                <view class="item-middle-title name">{{ (item.title.length >= 30 ? item.title.slice(0, 30) + '...' : item.title) || '--' }}</view>
                <view class="item-middle-content tips">
                    <div v-html="item.content"></div>
                </view>
            </view>
            <view class="item-bottom" v-if="item.is_sign">
                <view class="item-bottom-btn">去签名</view>
                <uni-icons color="#9ba1a6" type="right" size="16"></uni-icons>
            </view>
        </view>
    </view>
</template>

<script>
export default {
    props: {
        item: {
            type: Object,
            default: () => ({})
        }
    },
    methods: {
        onDetail() {
            this.$emit('on-detail', this.item);
        },
    }
}
</script>

<style lang="scss" scoped>
.time {
    color: #9ba1a6;
    font-size: 28rpx;
    margin-bottom: 24rpx;
}

.item-top {
    display: flex;
    align-items: center;
    padding: 0 33rpx;
    height: 140rpx;
    border-bottom: 1px solid #ececec;
    position: relative;

    .desc {
        position: absolute;
        right: 0;
        top: 0;
        width: 102rpx;
        height: 48rpx;
        line-height: 48rpx !important;
        text-align: right;
        padding-right: 15rpx;
        border-radius: 0px 10rpx 0px 48rpx;
        background: #EEEEEE;
        color: #AEAEAE;


        &.danger {
            color: #FF2B32;
            background: rgba(255, 58, 102, 0.07);
        }
    }

    &-left {
        width: 60rpx;
        height: 60rpx;
        margin-right: 15rpx;
        margin-left: 26rpx;
    }

    &-center {
        font-size: 26rpx;
        display: inline-flex;
        align-items: center;



        .date {
            color: #9BA1A6;
            line-height: 1;
            font-size: 24rpx !important;
        }
    }

    &-head {
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }
}

.name {
    color: #131d28;
    font-weight: 500;
    font-size: 30rpx !important;
    line-height: 1;
    margin-bottom: 16rpx;
}

.item-middle {
    position: relative;
    margin: 28rpx 33rpx 0 32rpx;
    padding-bottom: 33rpx;
    word-break: break-all;
    word-wrap: break-word;
    border-bottom: 1px solid #ececec;

    &-title {
        margin-bottom: 34rpx;
        font-size: 32rpx !important;
    }

    &-content {
        font-size: 26rpx;
        font-family: Source Han Sans CN;
        font-weight: 400;
        color: #39434d;
        line-height: 42rpx;
    }
}

.item-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 80rpx;
    padding: 0 34rpx;

    &-btn {
        font-size: 28rpx !important;
        font-weight: 400;
        color: #0586FF;
        padding: 20rpx 0;
    }

    &-right {
        color: #9ba1a6;
    }
}



.avatar {
    width: 80rpx;
    height: 80rpx;
    overflow: hidden;
    border-radius: 50%;
    margin-right: 20rpx;

    img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }
}

.tips {
    overflow: hidden;
    text-overflow: ellipsis;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    -webkit-box-orient: vertical;
}


.tag-view {
    flex: 1;
    display: flex;
    justify-content: flex-end;
}
</style>