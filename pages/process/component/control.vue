<template>
    <view class="uni-padding-wrap">
        <form>
            <view class="form-list" v-if="control.type == 'textarea'">
                <view style="padding-bottom: 10rpx">
                    <view class="uni-title-textarea">{{ control.title }}</view>
                    <view class="uni-box" style="width: calc(100vw - 140rpx)">
                        <textarea class="uni-textarea" @blur="publicFun" v-model="inputValue" maxlength="500" placeholder="请填写内容"></textarea>
                    </view>
                </view>
            </view>
            <view class="form-list" style="width: 100%" v-else>
                <view v-if="control.type === 'goodsSelect'" style="
            width: 100%;
            height: 60rpx;
            display: flex;
            justify-content: space-around;
            align-items: center;
          ">
                    {{ control.title }}
                </view>
                <view v-else class="uni-title-textarea">{{ control.title }}</view>
                <view class="uni-list" v-if="control.type == 'text'">
                    <view class="uni-list-cell">
                        <input style="border: none !important" class="uni-input" v-model="inputValue" placeholder="请填写内容" @blur="publicFun" />
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'date'">
                    <view class="uni-list-cell">
                        <view class="uni-list-cell-db" style="position: relative;">
                            <ui-date-picker v-model="inputValue" @on-change="confirmTime" :precision="2" :class="!inputValue && 'placeholder-color'" />
                        </view>
                        <uni-icons type="arrowright" style="margin-right: 20rpx" size="20" />
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'datetime'">
                    <view class="uni-list-cell">
                        <view class="uni-list-cell-db" style="position: relative;">
                            <ui-date-picker v-model="inputValue" @on-change="confirmTime" :class="!inputValue && 'placeholder-color'" />
                        </view>
                        <uni-icons type="arrowright" style="margin-right: 20rpx" size="20" />
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'carNumber' || control.type == 'intNumber' || control.type == 'leaveNumber'">
                    <view class="uni-list-cell">
                        <input class="uni-input" @blur="publicFun" type="digit" v-model="inputValue" placeholder="请输入" @input="checkNum" />
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'number'">
                    <view class="uni-list-cell">
                        <input class="uni-input" @blur="publicFun" type="digit" v-model="inputValue" placeholder="请输入" @input="checkValue" />
                    </view>
                </view>
                <view class="uni-list" v-if="control.type == 'select' && selectType.length">
                    <view class="uni-list-cell">
                        <view class="uni-list-cell-db">
                            <picker @change="bindPickerChange" :value="index" :range="selectType" range-key="option">
                                <view style="
                    width: 200px;
                    box-sizing: border-box;
                    height: 90rpx;
                    line-height: 90rpx;
                  " class="uni-input">{{ selectType[index].option }}</view>
                            </picker>
                        </view>
                        <uni-icons type="arrowright" style="margin-right: 20rpx" size="20" />
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'checkbox'">
                    <view class="uni-list-cell">
                        <checkbox-group @change="checkboxChange">
                            <!-- <checkbox v-for="(item, key) in control.config" :key="key" :label="item.option">{{ item.option
							}}</checkbox> -->
                            <label style="margin-right: 8px" v-for="(item, key) in control.config" :key="key">
                                <checkbox :value="item.option" :checked="inputValue && inputValue.includes(item.option)" />
                                {{ item.option }}
                            </label>
                        </checkbox-group>
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'radio'">
                    <view class="uni-list-cell">
                        <radio-group @change="radioChange">
                            <label style="margin-right: 8px" v-for="(item, key) in control.config" :key="key">
                                <radio :value="item.option" :checked="inputValue && inputValue.includes(item.option)" />{{ item.option }}
                            </label>
                        </radio-group>
                    </view>
                </view>

                <view class="uni-list" v-if="control.type == 'leaveSelect'">
                    <controlLeaveType v-model="inputValue" :disabled="true" :childEvent="control.event" @changePick="changePick">
                    </controlLeaveType>
                </view>
                <view class="uni-list" v-if="control.type == 'leaveDay'">
                    <leaveDay :disabled="true" v-model="inputValue" @selectLeaveDayItem="updateForceData" @selectLeaveDay="commonUntilsFun">
                    </leaveDay>
                </view>
                <template v-if="control.type == 'selectClass' && studentInfo">
                    <view style="width: 100%">
                        {{ studentInfo.grade_name }} {{ studentInfo.class_name }}
                    </view>
                </template>
                <template v-if="control.type == 'studentSelect' && studentInfo">
                    <view style="width: 100%">
                        {{ studentInfo.student_name }}
                    </view>
                </template>
            </view>

            <view class="upload" style="padding-bottom: 20rpx" v-if="control.type == 'upload'">
                <view class="">
                    <!-- <upload ref="sliceAutoUpload" @uploadFile="uploadFile" v-model="inputValue" :limit="100" :disabled="disabled" @uploadConfirm="uploadConfirm"></upload> -->
                </view>
            </view>
        </form>
    </view>
</template>

<script>
// import upload from "@/components/upload.vue";
import controlLeaveType from "./controlLeaveType.vue";
// import getTimePicker from "@/components/getTimePicker/getTimePicker.vue";
import leaveDay from './leaveDay.vue';
export default {
    components: {
        // upload,
        controlLeaveType,
        // getTimePicker,
        leaveDay
    },
    props: {
        control: {
            type: Object,
            default: () => {
                return {};
            },
        },
        disabled: false,
        value: {
            type: [Object, String, Number, Date, Array],
        },
        controls: {
            type: Array,
            default: () => [],
        },
    },
    data() {
        return {
            selectType: [],
            index: 0,
            selectItem: "请选择",
            inputValue: this.setValue(this.value),
            goodsValue: this.value,
            buildValue: this.value,
            studentInfo: null, // 学生信息
        };
    },
    mounted() {
        if (this.control.type == "select") {
            this.selectType = this.control.config;
            this.selectType.unshift({
                option: "请选择",
            });
        }
        if (this.control.type == "selectClass") {
            uni.setStorage({
                key: "selectClass",
                data: this.control.value,
            });
        }
        this.studentInfo = uni.getStorageSync("studentInfo");
    },
    watch: {
        // inputValue(newValue, oldValue) {
        //     switch (this.control.type) {
        //         case "checkbox":
        //             newValue = newValue && newValue.join(",");
        //             break;
        //         default:
        //             break;
        //     }
        //     if (
        //         this.control.type === "selectClass"
        //     ) {
        //         this.$emit("changeData", newValue, this.control.field);
        //     } else {
        //         this.$emit("input", newValue);
        //     }
        // },
        inputValue(newValue, oldValue) {
            switch (this.control.type) {
                case 'checkbox':
                    newValue = newValue && newValue.join(',');
                    break;
                case 'selectClass':
                case 'selectOriginalCourse':
                    this.$emit('changeData', newValue, this.control.field)
                    break;
                default:
                    break;
            }
            this.$emit('input', newValue);

        },
        value: {
            handler: function (val) {
                this.inputValue = this.setValue(val);
            },
            deep: true,
            immediate: true,
        },
    },
    methods: {
        updateForceData(val) {
            this.$emit('input', val);
        },
        setValue(value) {
            switch (this.control.type) {
                case "checkbox":
                    value =
                        typeof value == "string" && value != "" ? value.split(",") : null;
                    break;
                case "upload":
                    value = value;
                    break;
            }
            return value;
        },

        toggleTabData(item, index) {
            this.$refs.date.show();
        },

        toggleTabDateTime(item, index) {
            this.$refs.dateTime.show();
        },

        //如果有附件，则提交完附件了，再提交表单
        controlManualUploadSubmit() {
            this.$refs.sliceAutoUpload.onUpload();
        },

        //如果有附件，则提交完附件了，再提交表单
        uploadFile(data) {
            this.$emit("controlManualUploadSubmit", data);
        },
        onConfirm(val) {
            this.inputValue = val.result;
            // 时间组件 实时传递
            this.commonUntilsFun(val.result);
        },
        confirmTime(val) {
            this.inputValue = val;
            // 时间组件 实时传递
            this.commonUntilsFun(val)
        },

        bindPickerChange(e) {
            this.inputValue = this.selectType[e.target.value].option;
            this.index = e.target.value;
            this.commonUntilsFun(this.selectType[e.target.value].option);
        },
        // 多选框
        checkboxChange(e) {
            this.inputValue = e.detail.value;
            this.commonUntilsFun(e.detail.value);
        },
        // 单选框
        radioChange(e) {
            this.inputValue = e.detail.value;
            this.commonUntilsFun(e.detail.value);
        },
        publicFun(val) {
            this.commonUntilsFun(val.detail.value);
        },
        changePick(val, data) {
            this.commonUntilsFunOter(val, data);
        },
        uploadConfirm(val) {
            this.inputValue = val;
            this.commonUntilsFun(val);
        },
        // 公共事件
        commonUntilsFun(data) {
            let objString = {};
            objString[this.control.field] = data;
            this.$emit("sonPassFather", objString);
        },
        // 公共事件(其他)(有其它接口参数)
        commonUntilsFunOter(item, data) {
            let objString = {};
            objString = {
                ...data,
            };
            objString[this.control.field] = item;
            // console.log(objString);
            this.$emit("sonPassFather", objString);
        },
        // 整数
        checkNum(e) {
            // 正则表达式匹配小数或整数，首字符不能为0
            const pattern = /^(?:[1-9][0-9]*|0)$/;
            console.log(pattern.test(e.detail.value));
            if (pattern.test(e.detail.value)) {
                this.inputValue = e.detail.value
            } else {
                this.inputValue = ''
            }
        },
        // 小数整数
        checkValue(e) {
            // 正则表达式匹配小数或整数，首字符不能为0
            const pattern = /^(?:[1-9][0-9]*|0)(?:\.[0-9]+)?$/;
            console.log(pattern.test(e.detail.value));
            if (pattern.test(e.detail.value)) {
                this.inputValue = e.detail.value
            } else {
                this.inputValue = ''
            }
        }
    },
};
</script>

<style scoped="scoped" lang="scss">
.uni-padding-wrap {
    .upload {
        width: 100%;
        background: #fff;
    }
}

.placeholder-color {
    color: #949596;
}

.course-text {
    flex: 1;
    margin-right: 30rpx;
    overflow: hidden;
    overflow-x: auto;

    &-value {
        display: flex;
        // width: 100%;

        flex-wrap: nowrap;
        white-space: nowrap;
    }
}

::v-deep .form-list {
    border: none !important;
}
</style>