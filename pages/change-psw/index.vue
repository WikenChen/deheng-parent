<template>
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" title="修改密码">
        <view class="change-psw-page">
            <view class="form-item">
                <text class="form-item__label">原始密码</text>
                <input class="form-item__value" placeholder-class="holder" v-model="formData.old_password" type="password" placeholder="请输入原始密码" />
            </view>
            <view class="form-item">
                <text class="form-item__label">修改密码</text>
                <input class="form-item__value" placeholder-class="holder" v-model="formData.new_password" type="password" placeholder="请输入修改密码" />
            </view>
            <view class="form-item">
                <text class="form-item__label">确认密码</text>
                <input class="form-item__value" placeholder-class="holder" v-model="formData.confirm_password" type="password" placeholder="请输入确认密码" />
            </view>
            <view class="app-btn app-btn--circle app-btn--primary" @click="onSubmit">确认</view>
        </view>
    </ui-page>
</template>

<script>
import * as commonApi from '@/plugins/api/common.js';


export default {
    components: {

    },
    data() {
        return {
            formData: {
                old_password: '',
                new_password: '',
                confirm_password: ''
            }
        };
    },

    methods: {
        validValue(title, value) {
            if (!value) {
                uni.showToast({
                    title,
                    icon: 'none'
                });
                return false;
            }
            return true;
        },

        onSubmit() {
            if (!this.validValue('请输入原始密码', this.formData.old_password)) return;
            if (!this.validValue('请输入修改密码', this.formData.new_password)) return;
            if (!this.validValue('请输入确认密码', this.formData.confirm_password)) return;

            commonApi.updatePassword(this.formData).then(({ data }) => {
                uni.showToast({
                    title: data.message,
                    icon: 'none'
                });
                if (data.code == 1) {
                    this.$store.dispatch('loginOut');
                    setTimeout(() => {
                        uni.reLaunch({
                            url: this.$path.login
                        });
                    }, 1500);
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.change-psw-page {
    height: 100%;
    background-color: white;
    padding: 80rpx;

    .form-item {
        border-radius: 44rpx;
        display: flex;
        align-items: center;
        height: 88rpx;
        line-height: 88rpx;
        padding: 0 40rpx;
        background: rgba($color: #D2E2F7, $alpha: .15);
        margin-bottom: 24rpx;

        &__label {
            font-size: 28rpx;
            font-family: PingFang SC;
            font-weight: 400;
            color: #2E3540;
            flex-shrink: 0;
        }

        &__value {
            height: 100%;
            font-size: 28rpx;
            font-family: PingFang SC;
            font-weight: 400;
            color: #2E3540;
            padding: 0 50rpx;
        }

        .holder {
            font-size: 28rpx;
            font-family: PingFang SC;
            font-weight: 400;
            color: #98A4B3;
        }
    }

    .app-btn {
        margin-top: 80rpx;
        display: block;
    }
}
</style>
