<template>
    <ui-page navStyle="dark" backgroundColor="#3395ff" color="#fff" pageType="ui-page" title="请假申请">
        <view class="p20">
            <view class="app-card p0 pl20 pr20">
                <view class="app-title app-title--line" style="background:#fff">请假申请</view>
                <view class="app-form leaveAdd">
                    <view class="app-form-item">
                        <view class="app-form-item__label">请假时间</view>
                        <view class="app-form-item__value">
                            <ui-date-picker :value="formData.start_time" :precision="5" @on-change="onStartDateChange" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">返校时间</view>
                        <view class="app-form-item__value">
                            <ui-date-picker :value="formData.end_time" :precision="5" @on-change="onEndDateChange" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">请假类型</view>
                        <view class="app-form-item__value">
                            <ui-picker v-model="formData.leave_type" :range="leaveTypeList" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">学生电话</view>
                        <view class="app-form-item__value">
                            <input v-model="formData.mobile" placeholder="请输入学生电话" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">去向地址</view>
                        <view class="app-form-item__value">
                            <input v-model="formData.address" placeholder="请输入去向地址" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">接送人姓名</view>
                        <view class="app-form-item__value">
                            <input v-model="formData.pick_name" placeholder="接送人姓名" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">接送人关系</view>
                        <view class="app-form-item__value">
                            <input v-model="formData.pick_relation" placeholder="接送人关系" />
                        </view>
                    </view>
                    <view class="app-form-item">
                        <view class="app-form-item__label">接送人电话</view>
                        <view class="app-form-item__value">
                            <input v-model="formData.pick_phone" placeholder="接送人电话" />
                        </view>
                    </view>
                    <view class="app-form-item app-form-item--start">
                        <view class="app-form-item__label">请假原因</view>
                        <view class="app-form-item__value">
                            <textarea type="text" v-model="formData.leave_reason" :maxlength="280" :auto-height="true" placeholder="请输入原因" style="width: 100%;" />
                        </view>
                    </view>
                </view>
                <view class="sign" @click="onSign">
                    <view v-if="!formData.sign">点击签名</view>
                    <image v-else :src="formData.sign.file_path || formData.sign" style="width:100%;height:100%" mode="scaleToFill" />
                </view>
            </view>
        </view>

        <view slot="footer" class="app-footer app-footer--static">
            <view class="app-footer-item" @click="onCancel">取消</view>
            <view class="app-footer-item app-footer-item--primary" @click="onConfirm">确定</view>
        </view>
    </ui-page>
</template>

<script>
// import eventCananelMixin from '@/plugins/mixins/event-canane-mixin.js';
import { commonMixin, eventCananeMixin } from '@/plugins/mixin.js';
import * as absenceApi from '@/plugins/api/absence.js';
import utils from '@/plugins/utils.js'; // 封装的工具集

const showToast = (message) => {
    uni.showToast({
        title: message,
        icon: 'none',
        duration: 2000
    });
}

export default {
    components: {},
    mixins: [eventCananeMixin],

    data() {
        return {
            formData: {
                start_time: '',
                end_time: '',
                leave_type: '',
                mobile: '',
                address: '',
                sign: '',
                pick_name: '',
                pick_phone: '',
                pick_relation: '',
            },
            leaveTypeList: []
        }
    },

    mounted() {
        this.onEventChannel();
        this.getleaveTypeList()
    },

    methods: {
        onBackEvent(data) {
            this.formData.sign = data
        },
        onSign() {
            this.onNavigateTo(this.$path.absenceLeaveSign)
        },
        async getleaveTypeList() {
            const { data } = await absenceApi.getleaveTypeList({ name: 'student_leave_type' })
            if (data.code == 1) {
                const obj = data.data.find(v => v.name === 'student_leave_type')
                this.leaveTypeList = JSON.parse((obj && obj.value) || '[]')
                this.leaveTypeList = this.leaveTypeList.map(v => ({ text: v.name, value: v.name }))
            }
        },
        getEventParams(data) {
            if (data) {
                this.formData = {
                    id: data.id,
                    start_time: data.start_time,
                    end_time: data.end_time,
                    leave_reason: data.leave_reason,
                    attachments: data.attachments,
                    leave_type: data.leave_type,
                    mobile: data.mobile,
                    address: data.address,
                    sign: data.sign,
                    pick_name: data.pick_name,
                    pick_phone: data.pick_phone,
                    pick_relation: data.pick_relation
                };
            }
        },
        // 保存
        onConfirm: utils.debounce(async function () {
            // console.log(1232);
            // return
            const start = new Date(this.formData.start_time).getTime()
            const end = new Date(this.formData.end_time).getTime()
            if (start > end) return showToast('返校时间不能比请假时间早!')
            if (!this.formData.leave_type) return showToast('请选择请假类型!')
            // const reg = /^1[3-9]\d{9}$/;
            // if (!reg.test(this.formData.mobile)) return showToast('请输入正确的手机号码!')
            if (!this.formData.address) return showToast('请输入去向地址!')
            if (!this.formData.leave_reason) return showToast('请假原因不能为空!')
            if (!this.formData.sign) return showToast('请先签名!')
            try {
                if (this.formData.sign.indexOf('http') == -1) {
                    const res = await absenceApi.updateBase64({ file: this.formData.sign })
                    if (res.data.code == 1) {
                        this.formData.sign = res.data.data.file_path
                    } else {
                        return showToast(res.data.code)
                    }
                }
                const method = this.formData.id ? absenceApi.updateStudentLeave : absenceApi.createStudentLeave;
                const { data } = await method(this.formData);

                showToast(data.message)
                if (data.code == 1) {
                    this.formData = {
                        leave_type: '',
                        mobile: '',
                        address: '',
                        sign: '',
                        pick_name: '',
                        pick_phone: '',
                        pick_relation: '',
                    }
                    this.onNavigateTo(this.$path.absenceLeaveList, null);
                }
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        }),


        // 取消
        onCancel() {
            uni.navigateBack({ delta: 1 });
        },

        onStartDateChange(v) {
            this.formData.start_time = v;
        },

        onEndDateChange(v) {
            this.formData.end_time = v;
        }
    }
}
</script>
<style lang="scss" scoped>
.sign {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 300rpx;
    background-color: #fff;
    border-radius: 10rpx;
    margin-top: 24rpx;
}

.leaveAdd {
    background-color: #fff;
}
</style>
