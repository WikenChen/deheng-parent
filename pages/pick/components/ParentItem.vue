<template>
    <view class="parent-item" @click="onSelect">
        <image class="parent-item__img" :src="item.face" mode="scaleToFill" />
        <view class="parent-item-content">
            <view class="content-item">
                <view class="content-item__label">家长姓名：</view>
                <view class="content-item__value2">{{ item.parent_name || '--' }}</view>
                <view class="content-item-status" v-if="item.status != 2" :class="{
                    'bg-1': item.status == 1,
                    'bg-3': item.status == 3
                }">
                    {{ item.status_text || '--' }}
                </view>
            </view>
            <view class="content-item">
                <view class="content-item__label">手机号码：</view>
                <view class="content-item__value">{{ item.mobile || '--' }}</view>
            </view>
            <view class="content-item">
                <view class="content-item__label">接送学生：</view>
                <view class="content-item__value">{{ item.student_names || '--' }}</view>
            </view>
        </view>
        <view class="fix-right">
            <view class="fix-right-delete" @click.stop="onDelete">
                <image class="fix-right-delete-img" src="@/static/images/icons/delete.png" mode="scaleToFill" />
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
        onDelete() {
            this.$emit('on-delete', this.item);
        },

        onSelect() {
            this.$emit('on-select', this.item);
        }
    }
}
</script>

<style lang="scss" scoped>
.parent-item {
    position: relative;
    display: flex;
    align-items: center;
    padding: 22rpx;
    background-color: white;
    margin-bottom: 24rpx;
    border-radius: 10rpx;

    &__img {
        width: 137rpx;
        height: 160rpx;
        border-radius: 10rpx;
        flex-shrink: 0;
        margin-right: 32rpx;
    }

    .fix-right {
        position: absolute;
        right: 16rpx;
        top: 10rpx;

        &-delete {
            &-img {
                width: 48rpx;
                height: 48rpx;
            }
        }
    }
}

.parent-item-content {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 100%;
    padding: 12rpx 0;

    .content-item {
        position: relative;
        display: flex;
        font-size: 24rpx;
        font-family: PingFang SC;
        font-weight: 400;
        color: #31363c;
        padding: 6rpx 0;

        &-status {
            position: absolute;
            right: 46rpx;
            top: -20rpx;
            font-size: 20rpx;
            padding: 6rpx 10rpx;
        }

        &__label {
            width: 140rpx;
        }

        &__value,
        &__value2 {
            word-break: break-all;
            word-wrap: break-word;
            font-size: 28rpx;
        }

        &__value {
            flex: 1;
        }

        &__value2 {
            width: 240rpx;
            font-weight: 700;
        }
    }
}

.bg {
    &-3 {
        color: #ff4d4f;
        background-color: rgba(255, 197, 198, 0.2);
    }

    &-1 {
        color: #ff9c00;
        background-color: rgba(255, 217, 167, 0.2);
    }
}
</style>
