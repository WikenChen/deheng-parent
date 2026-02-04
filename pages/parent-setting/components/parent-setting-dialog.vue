<template>
    <uni-popup ref="popup" type="center">
        <view class="popup-content">
            <view class="app-form">
                <view class="app-form-item">
                    <view class="app-form-item__label">姓名</view>
                    <view class="app-form-item__value">
                        <input type="text" v-model="formData.parent_name" placeholder="请输入姓名" />
                    </view>
                </view>
                <view class="app-form-item">
                    <view class="app-form-item__label">手机号码</view>
                    <view class="app-form-item__value">
                        <input type="number" v-model="formData.parent_phone" placeholder="请输入手机号码" />
                    </view>
                </view>
                <view class="app-form-item">
                    <view class="app-form-item__label">关系</view>
                    <view class="app-form-item__value">
                        <input type="text" v-model="formData.relationship" placeholder="请输入监护关系" />
                    </view>
                </view>
            </view>
            <div class="app-footer app-footer--small">
                <view class="app-footer-item" @click="onClose">取消</view>
                <view class="app-footer-item app-footer-item--primary" @click="onSubmit">确定</view>
            </div>
        </view>
    </uni-popup>
</template>

<script>

import * as guardianApi from '@/plugins/api/guardian.js';

export default {

    data() {
        return {
            formData: {}
        }
    },

    methods: {

        onOpen(data) {
            this.formData = {};
            this.$refs.popup.open();
        },

        onClose() {
            this.$refs.popup.close();
        },

        validValue(title, value) {
            if (!value) {
                uni.showToast({ title, icon: 'none' });
                return false;
            }
            return true;
        },

        async onSubmit() {
            if (!this.validValue('请输入家长姓名', this.formData.parent_name)) return;
            if (!this.validValue('请输入手机号码', this.formData.parent_phone)) return;
            if (!this.validValue('请输入监护关系', this.formData.relationship)) return;

            try {
                const { data } = await guardianApi.createGuardian(this.formData);
                uni.showToast({ title: data.message, icon: 'none' });
                if (data.code == 1) {
                    this.onClose();
                    this.$emit('on-confirm', data);
                }
            } catch (e) {
                uni.showToast({ title: e.message, icon: 'none' });
            }
        }

    }
}
</script>

<style lang="scss" scoped>
.popup-content {
    position: relative;
    width: 620rpx;
    padding: 10rpx 20rpx 80rpx;
    background: white;
    border-radius: 10rpx;
    overflow: hidden;

    .app-footer {
        position: absolute;
    }
}
</style>
