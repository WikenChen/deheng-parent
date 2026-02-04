<template>
    <!-- 家属新增修改 -->
    <view class="flex-column app-bg">
        <!-- 第一步 -->
        <block v-if="step == 0">
            <view class="bg-card p20">
                <view class="app-card p0">
                    <view class="flex-column-content pl20 pr20">
                        <view class="app-title app-title--line app-title--min">家属信息</view>
                        <view class="app-form">
                            <view class="app-form-item">
                                <view class="app-form-item__label">姓名</view>
                                <view class="app-form-item__value">
                                    <input type="text" v-model="formData.parent_name" placeholder="请输入姓名" />
                                </view>
                            </view>
                            <view class="app-form-item">
                                <view class="app-form-item__label">性别</view>
                                <view class="app-form-item__value">
                                    <radio-group @change="onSelectGender">
                                        <label style="margin-right: 60rpx;">
                                            <radio value="male" :checked="formData.gender == 'male'" />男
                                        </label>
                                        <label>
                                            <radio value="female" :checked="formData.gender == 'female'" />女
                                        </label>
                                    </radio-group>
                                </view>
                            </view>
                            <view class="app-form-item">
                                <view class="app-form-item__label">手机号</view>
                                <view class="app-form-item__value">
                                    <input type="text" v-model="formData.mobile" placeholder="手机号" />
                                </view>
                            </view>
                            <view class="app-form-item">
                                <view class="app-form-item__label">生效日期</view>
                                <view class="app-form-item__value">
                                    <ui-date-picker :value="formData.start_time" :precision="4" @on-change="onStartDateChange" />
                                </view>
                            </view>
                            <view class="app-form-item">
                                <view class="app-form-item__label">截止日期</view>
                                <view class="app-form-item__value">
                                    <ui-date-picker :value="formData.end_time" :precision="4" @on-change="onEndDateChange" />
                                </view>
                            </view>
                            <view class="app-form-item app-form-item--start">
                                <view class="app-form-item__label">接送孩子</view>
                                <view class="app-form-item__value">
                                    {{ studentInfo.student_name }}
                                </view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>

            <view class="app-footer flex-column-footer">
                <view class="app-footer-item" @click="onCancel">取消</view>
                <view class="app-footer-item app-footer-item--primary" :class="{ 'app-footer-item--disabled': !isCheck }" @click="onFirstConfirm">下一步</view>
            </view>
        </block>

        <!-- 第二步 -->
        <signName v-if="step == 1" :history-url="formData.sign" @cancel="prevStep" @success="onCanvasSign" />

        <!-- 第三步 -->
        <block v-if="step == 2">
            <view class="flex-column-content app-bg">
                <view class="app-card">
                    <view class="app-bg--white mb20 pl20 pr20" style="padding-bottom: 36rpx;">
                        <view class="app-title app-title--line">照片</view>
                        <ui-image-upload ref="imageUploadRef" v-model="formData.face" />
                    </view>
                </view>
                <view class="app-card">
                    <view class="app-bg--white mb20 pl20 pr20">
                        <view class="app-title app-title--line">头像照片采集标注要求说明</view>
                        <SampleImg />
                    </view>
                </view>
            </view>

            <view class="app-footer flex-column-footer">
                <view class="app-footer-item" @click="prevStep">上一步</view>
                <view class="app-footer-item app-footer-item--primary" @click="onConfirm">确定</view>
            </view>
        </block>
    </view>
</template>

<script>
import { eventCananeMixin } from '@/plugins/mixin.js';
import * as pickApi from '@/plugins/api/pick.js';
import signName from './components/SignName.vue';
import SampleImg from './components/SampleImg.vue';

export default {
    components: { signName, SampleImg },
    mixins: [eventCananeMixin],
    data() {
        return {
            id: '',
            step: 0,
            isCheck: true,
            studentList: [],
            student_ids: [],
            selectStudent: [],
            formData: {
                start_time: '',
                end_time: '',
                gender: 'male',
                face: "",
                sign: ''
            },
            deviceList: [],
            config: {}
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

    onLoad(options) {
        this.id = options.id;
        this.studentList = [this.studentInfo];

        this.onEventChannel();
        this.getConfig();
        this.getDeviceList();
        this.onSelectChange({
            detail: {
                value: [this.studentInfo.student_id + '']
            }
        });
        // 编辑
        if (this.id) this.getDetail();
    },

    methods: {
        // 选择性别
        onSelectGender(v) {
            this.formData.gender = v.detail.value;
        },

        onSelectChange(v) {
            this.student_ids = v.detail.value;
            this.selectStudent = this.studentList.filter(elm => {
                let index = this.student_ids.findIndex(id => elm.student_id == id);
                return index > -1;
            });
            this.formData.student_ids = this.student_ids.join(',');
            this.formData.student_names = this.selectStudent.map(elm => elm.student_name).join(',');
        },

        checkChange(e) {
            this.isCheck = e.detail.value[0] || '';
        },

        onFirstConfirm() {
            if (!this.isCheck) return;
            let rules = [
                { key: 'parent_name', message: '请填写家属姓名' },
                { key: 'mobile', message: '请填写手机号' },
                { key: 'student_ids', message: '请选择要接送的孩子' },
                { key: 'start_time', message: '请选择接送日期' },
                { key: 'end_time', message: '请选择截止日期' },
            ];

            for (let i = 0; i < rules.length; i++) {
                if (!this.formData[rules[i].key]) {
                    return uni.showToast({
                        title: rules[i].message,
                        icon: 'none',
                        duration: 2000
                    });
                }
            }
            const reg = /^1[3-9]\d{9}$/
            if (!reg.test(this.formData.mobile)) {
                return uni.showToast({
                    title: '请填写正确手机号码',
                    icon: 'none',
                    duration: 2000
                });
            }
            this.getFace();
            this.nextStep();
        },

        onCanvasSign(sign) {
            this.formData.sign = sign;
            this.nextStep();
        },

        onStartDateChange(v) {
            this.formData.start_time = v;
            this.$forceUpdate();
        },

        onEndDateChange(v) {
            this.formData.end_time = v;
            this.$forceUpdate();
        },

        prevStep() {
            this.step--;
        },

        nextStep() {
            if (!this.isCheck) return;
            this.step++;
        },

        // 取消
        onCancel() {
            uni.navigateBack({ delta: 1 });
        },

        // 保存
        onConfirm() {
            const imageData = this.$refs.imageUploadRef.getImageData();
            // 是否有图片
            if (imageData.imageURL) {
                this.onSubmit(imageData);
            } else {
                uni.showToast({
                    title: '请选择图片',
                    icon: 'none'
                });
            }
        },

        async getDetail() {
            try {
                const { data } = await pickApi.getParentDetail({ id: this.id });
                this.formData = {
                    id: data.data.id,
                    parent_name: data.data.parent_name,
                    gender: data.data.gender,
                    mobile: data.data.mobile,
                    start_time: data.data.start_time,
                    end_time: data.data.end_time,
                    sign: data.data.sign,
                    face: data.data.face
                }
                this.onSelectChange({
                    detail: {
                        value: data.data.student_ids.split(',')
                    }
                })
                this.isCheck = true;
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        },

        // 获取配置数据
        async getConfig() {
            try {
                const { data } = await pickApi.getConfigDetail();
                this.config = data.data;
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        },

        // 获取设备列表
        async getDeviceList() {
            try {
                const { data } = await pickApi.getDeviceList();
                this.deviceList = data.data.map(elm => elm.device_no);
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        },

        // 获取头像信息
        async getFace() {
            // 已经存在头像，不需要获取头像
            if (this.formData.face) return;
            try {
                const { data } = await pickApi.getFace({ mobile: this.formData.mobile });
                this.formData.face = data.data.face;
                this.$forceUpdate();
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        },

        // 创建编辑
        async onSubmit(imageData) {
            if (imageData.imageURL == this.formData.face) {
                this.formData.is_edit = 0; // 0:无修改 1:有修改
            } else {
                this.formData.is_edit = 1; // 0:无修改 1:有修改
                this.formData.face = imageData.base64URL;
            }
            this.formData.download_device = this.deviceList.join(',');
            try {
                const method = this.id ? pickApi.updateParent : pickApi.createParent;
                const { data } = await method(this.formData);
                uni.showToast({
                    title: data.message,
                    icon: 'none'
                });
                if (data.code == 1) {
                    this.onBack(true);
                }
            } catch (e) {
                //TODO handle the exception
                console.error(e);
            }
        }
    }
}
</script>

<style lang="scss" scoped>
.sign-wrapper {
    position: fixed;
    left: 0;
    top: 10rpx;
    bottom: 0;
    width: 100%;
    display: flex;
    flex-direction: column;
    background-color: white;
}

.bg-card {
    background: #f6f6f6;
}
</style>
