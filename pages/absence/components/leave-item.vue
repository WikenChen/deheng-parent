<template>
    <view class="leave-item">
        <view class="leave-item-content" @click="onDetail">
            <view class="leave-item-content__text">
                <view class="leave-item-content__label">请假时间：</view>
                <view class="leave-item-content__value">{{ item.start_time }}</view>
            </view>
            <view class="leave-item-content__text" style="margin:45rpx 0">
                <view class="leave-item-content__label">返校时间：</view>
                <view class="leave-item-content__value">{{ item.end_time }}</view>
            </view>
            <view class="leave-item-content__text" style="margin:45rpx 0">
                <view class="leave-item-content__label">请假类型：</view>
                <view class="leave-item-content__value">{{ item.leave_type }}</view>
            </view>
            <view class="leave-item-content__text">
                <view class="leave-item-content__label">请假事由：</view>
                <view class="leave-item-content__value">{{ item.leave_reason }}</view>
            </view>
            <image v-if="item.status != 0" class="leave-item-content-img" :src="imgSrc" mode="scaleToFill" />
        </view>
        <view class="leave-item-bottom" v-if="item.status == 0 || item.status == 3">
            <view class="leave-item-bottom-delete" @click="onDelete(item)">撤回</view>
            <view v-if="item.status != 3" class="leave-item-bottom-edit" @click="onEdit(item)">编辑</view>
        </view>
        <view class="leave-item-bottom" v-if="item.status == 2">
            <view class="leave-item-bottom-edit" @click="onEdit(item)">重申</view>
        </view>
    </view>
</template>

<script>
import ing from '@/static/images/absence/ing.png';
import pass from '@/static/images/absence/pass.png';
import reject from '@/static/images/absence/reject.png';
import revocation from '@/static/images/absence/revocation.png';
export default {
    props: {
        item: {
            type: Object,
            default: () => ({})
        }
    },

    data() {
        return {
            imgObj: {
                '0': 'ing',
                '1': 'pass',
                '-1': 'reject'
            },
            ing,
            pass,
            reject,
            revocation
        }
    },

    computed: {
        userInfo() {
            return this.$store.getters.userInfo;
        },
        studentInfo() {
            return this.$store.getters.studentInfo;
        },
        imgSrc() {
            if (this.item.status == 3) {
                return this.ing
            } else if (this.item.status == 1) {
                return this.pass
            } else if (this.item.status == -1) {
                return this.reject
            } else if (this.item.status == 2) {
                return this.revocation
            }

        }
    },

    methods: {
        onDetail() {
            uni.navigateTo({ url: this.$path.absenceLeaveDetail + `?id=${this.item.id}` })
        },
        onEdit(item) {
            this.$emit('on-edit', item);
        },

        onDelete(item) {
            this.$emit('on-delete', item);
        }
    }
}
</script>
<style lang="scss" scoped>
.leave-item {
    width: 100%;
    border-radius: 10rpx;
    background-color: #fff;
    margin: 0 auto;
    margin-bottom: 24rpx;

    &-content {
        padding: 34rpx 22rpx;
        position: relative;

        &-img {
            position: absolute;
            right: 37rpx;
            top: 30rpx;
            width: 114rpx;
            height: 87rpx;
        }

        &__text {
            display: flex;
        }

        &__label {
            font-size: 28rpx;
            color: #808a93;
            width: 140rpx;
        }

        &__value {
            font-size: 28rpx;
            color: #252d34;
            flex: 1;
            word-break: break-all;
            word-wrap: break-word;
        }
    }

    &-bottom {
        height: 100rpx;
        width: 100%;
        border-top: 1px solid #eee;
        display: flex;

        &-edit,
        &-delete {
            flex: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 28rpx;
        }

        &-edit {
            color: #252d34;
            border-left: 1px solid #eee;
        }

        &-delete {
            color: #fd3b3b;
        }
    }
}
</style>