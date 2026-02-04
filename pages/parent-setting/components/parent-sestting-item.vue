<template>
    <view class="list-item">
        <image class="list-item-header" style="background: #f3f3f3;" mode="aspectFit" :src="item.parent_photo[0] ? item.parent_photo[0].file_path : '/static/images/default_head.png'"></image>
        <view class="list-item-content">
            <view class="list-item-title">{{ item.parent_name }}</view>
            <view class="list-item-desc">{{ item.parent_phone }}</view>
        </view>
        <view class="app-btn app-btn--error app-btn--circle app-btn--small" v-if="userInfo.uid !== item.parent_uid" @click="onDelete">删除</view>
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

    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        }
    },

    methods: {
        onDelete() {
            this.$emit('on-delete', this.item);
        }
    }
}
</script>

<style lang="scss" scoped>
.list-item {
    display: flex;
    align-items: center;
    padding: 30rpx 40rpx;
    background-color: white;

    &:not(:last-child) {
        border-bottom: 1rpx solid $app-border-color;
    }

    &-header {
        flex-shrink: 0;
        width: 100rpx;
        height: 100rpx;
        border-radius: 50%;
        margin-right: 30rpx;
    }

    &-content {
        flex-grow: 1;
        padding-top: 4rpx;
    }

    &-title,
    &-desc {
        font-size: 28rpx;
        font-family: PingFang SC;
        font-weight: 400;
        color: #4B525D;
        margin: 10rpx 0;
    }
}
</style>
