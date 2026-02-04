<template>
    <ui-page navStyle="dark" backgroundColor="#3395ff" title="请假详情" pageType="ui-page">
        <view class="leave-detail">
            <view class="leave-detail-content">
                <view class="leave-detail-content__text">
                    <view class="leave-detail-content__label">学生姓名：</view>
                    <view class="leave-detail-content__value">{{ item.student_name }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0">
                    <view class="leave-detail-content__label">所属年级：</view>
                    <view class="leave-detail-content__value">{{ item.grade_name + item.class_name }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0">
                    <view class="leave-detail-content__label">请假时间：</view>
                    <view class="leave-detail-content__value">{{ item.start_time }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0">
                    <view class="leave-detail-content__label">返校时间：</view>
                    <view class="leave-detail-content__value">{{ item.end_time }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0">
                    <view class="leave-detail-content__label">请假类型：</view>
                    <view class="leave-detail-content__value">{{ item.leave_type }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0">
                    <view class="leave-detail-content__label">去向地址：</view>
                    <view class="leave-detail-content__value">{{ item.address }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0" v-if="item.pick_name">
                    <view class="leave-detail-content__label">接送人姓名：</view>
                    <view class="leave-detail-content__value">{{ item.pick_name }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0" v-if="item.pick_relation">
                    <view class="leave-detail-content__label">接送人关系：</view>
                    <view class="leave-detail-content__value">{{ item.pick_relation }}</view>
                </view>
                <view class="leave-detail-content__text" style="margin:20rpx 0" v-if="item.pick_phone">
                    <view class="leave-detail-content__label">接送人电话：</view>
                    <view class="leave-detail-content__value">{{ item.pick_phone }}</view>
                </view>
                <view class="leave-detail-content__text">
                    <view class="leave-detail-content__label">请假事由：</view>
                    <view class="leave-detail-content__value">{{ item.leave_reason }}</view>
                </view>
                <image v-if="item.status != 0" class="leave-detail-content-img" :src="imgSrc" mode="scaleToFill" />
            </view>
            <view class="leave-detail-log" v-if="JSON.stringify(item.log) != '[]'">
                <view class="leave-detail-log-title">审批日志</view>
                <view class="leave-detail-log-info">
                    <view class="leave-detail-log-info-item" v-for="(v, i) in item.log" :key="i">
                        <view class="leave-detail-log-info-item-top">
                            <view
                                :class="[i !== (item.log.length - 1) ? v.status == '1' ? 'round-success-after' : 'round-reject-after' : '', v.status == '1' ? 'round-success' : 'round-reject']">
                            </view>
                            <view class="leave-detail-log-info-item-top-left">
                                {{ v.audit_uname }} <text
                                    style="font-size:24rpx;margin-left:18rpx">({{ v.competency_name || '--' }})</text>
                            </view>
                            <view class="leave-detail-log-info-item-top-right" :class="imgObj[v.status]">
                                {{ v.status_text || '--' }}
                            </view>
                        </view>
                        <view class="leave-detail-log-info-item-bottom">{{ v.update_time }}</view>
                        <view class="leave-detail-log-info-item-beizhu">备注: {{ v.remark || '--' }}</view>
                    </view>
                </view>
            </view>
        </view>
    </ui-page>
</template>

<script>
import * as absenceApi from '@/plugins/api/absence.js';
import ing from '@/static/images/absence/ing.png';
import pass from '@/static/images/absence/pass.png';
import reject from '@/static/images/absence/reject.png';
import revocation from '@/static/images/absence/revocation.png';
export default {
    data() {
        return {
            item: {},
            imgObj: {
                '0': 'ing',
                '1': 'pass',
                '-1': 'reject'
            },
            text: {
                ing: '待审批',
                pass: '同意',
                reject: '驳回'
            },
            ing,
            pass,
            reject,
            revocation
        }
    },
    computed: {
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
    async onLoad(options) {
        if (options.id) {
            const { data } = await absenceApi.getDetail(Number(options.id))
            this.item = data.data
        }
    }
}
</script>

<style lang="scss" scoped>
.leave-detail {
    padding: 24rpx 30rpx;

    &-content {
        padding: 34rpx 22rpx;
        position: relative;
        background-color: #fff;
        border-radius: 10rpx;
        margin-bottom: 24rpx;

        &-img {
            position: absolute;
            right: 37rpx;
            top: 30rpx;
            width: 114rpx;
            height: 87rpx;
        }

        &__text {
            display: flex;
            // align-items: center;
        }

        &__label {
            font-size: 28rpx;
            color: #808a93;
            width: 170rpx;
        }

        &__value {
            font-size: 28rpx;
            color: #252d34;
            flex: 1;
            word-break: break-all;
            word-wrap: break-word;
        }
    }

    &-log {
        background-color: #fff;
        border-radius: 10rpx;
        padding: 48rpx 43rpx 48rpx 32rpx;

        &-title {
            color: #252d34;
            font-size: 32rpx;
            font-weight: 700;
        }

        &-info {
            &-item {
                font-size: 28rpx;
                padding-left: 46rpx;
                margin-top: 50rpx;

                &-top {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    position: relative;
                    margin-bottom: 20rpx;

                    &-left {
                        color: #252d34;
                    }

                    .ing {
                        color: #3395ff;
                    }

                    .pass {
                        color: #13c463;
                    }

                    .reject {
                        color: #f45151;
                    }
                }

                &-bottom {
                    color: #808a93;
                    font-size: 22rpx;
                    margin-bottom: 20rpx;
                }

                &-beizhu {
                    color: #808a93;
                    font-size: 24rpx;
                }
            }
        }
    }
}

.round-success,
.round-reject {
    width: 16rpx;
    height: 16rpx;
    background-color: #45a5ff;
    border-radius: 50%;
    position: absolute;
    left: -36rpx;
}

.round-reject {
    background-color: #bbc5cf;
}

.round-success-after,
.round-reject-after {
    &::after {
        content: '';
        display: inline-block;
        width: 1px;
        height: 190rpx;
        background-color: #45a5ff;
        position: absolute;
        left: 50%;
        top: 16rpx;
        transform: translateX(-50%);
    }
}

.round-reject-after {
    &::after {
        background-color: #bbc5cf;
    }
}
</style>