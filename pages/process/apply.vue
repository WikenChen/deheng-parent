<template>
    <!-- 流程申请 -->
    <ui-page pageType="ui-page" navStyle="dark" backgroundColor="#3395ff" :title="titleName">
        <view class="p20">
            <view class="app-card p0 pl20 pr20">
                <view class="app-title app-title--line" style="background: #fff">{{ titleName }}</view>
                <view class="app-form leaveAdd">
                    <form>
                        <view>
                            <view v-for="(group, key) in controls" :key="key" class="form-view">
                                <control v-for="(item, index) in group.controls" :ref="item.type" @controlManualUploadSubmit="controlManualUploadSubmit" v-model="item.value" :control="item" @changeData="changeData" :key="index" :controls="controls" @sonPassFather="sonPassFather"></control>
                            </view>
                        </view>
                    </form>
                </view>
            </view>
        </view>
        <view v-if="controls.length" slot="footer" class="app-footer">
            <view class="app-footer-item" @click="formReset">重置</view>
            <view class="app-footer-item app-footer-item--primary" @click="formSubmit">确定</view>
        </view>
    </ui-page>
</template>

<script>
import * as processApi from "@/plugins/api/process.js";
import control from "./component/control.vue";
import Bus from "@/plugins/eventBus.js";
import http from "@/plugins/http.js";
import utils from '@/plugins/utils.js'; // 封装的工具集

export default {
    components: {
        control,
    },
    mixins: [],
    data() {
        return {
            createOrUpdate: null,
            template: {},
            controls: [],
            id: 0,
            applyId: "",
            templateId: "",
            saveControlData: "",
            sonPassFatherData: {},
            // 审核人抄送人办理人 数据总集
            getapproverData: {},
            // 审批人
            approvalObjectsControls: [],
            // 抄送人id数据
            noticeObjectsControlsId: "",
            exampleObj: {},
            studentInfo: null, // 学生信息,
            titleName: "",
        };
    },
    onLoad: function (option) {
        this.titleName = option.titleName;
        uni.setStorage({
            key: "isData",
            data: option,
        });
        this.id = option.id || 0;
        this.applyId = option.apply_id || "";
        if (this.applyId) {
            this.createOrUpdate = "update";
        } else {
            this.createOrUpdate = "create";
        }
        this.onSelectTemplate();
    },
    mounted() {
        this.studentInfo = uni.getStorageSync("studentInfo");
        // 模版等于27 才添加学生默认值
        if (this.id == 27) {
            this.changeSonPassFatherData();
        }
    },
    methods: {
        changeData(val, field) {
            this.controls.forEach((item) => {
                item.controls.forEach((value) => {
                    if (value.field == field) {
                        value.value = { ...val };
                    }
                });
            });
            this.$forceUpdate();
        },
        // sonPassFatherData缓存值
        changeSonPassFatherData() {
            let class_info = {
                class_id: this.studentInfo.class_id,
                class_name: this.studentInfo.class_name,
                grade_id: this.studentInfo.grade_id,
                grade_name: this.studentInfo.grade_name,
            };
            let student_info = {
                id: this.studentInfo.student_id,
                name: this.studentInfo.student_name,
            };
            this.sonPassFatherData = {
                ...class_info,
                ...student_info,
            };
            this.sonPassFatherData.class_info = class_info;
            this.sonPassFatherData.student_info = student_info;
        },
        onSelectTemplate(reset) {
            processApi
                .templateDetail({
                    id: this.id,
                    get_object: 1,
                })
                .then((successData) => {
                    let res = successData.data;
                    this.template = res.data;
                    let controls = res.data.controls;
                    this.template.approval_objects_controls = [];
                    // this.template.handle_objects_controls = {}
                    this.template.notice_objects_controls = [];
                    // 是否点击重置
                    if (reset == "resetTrue") {
                        this.approvalObjectsControls = [];
                        this.sonPassFatherData = {};
                        if (this.id == 27) {
                            this.changeSonPassFatherData();
                        }
                    }
                    // 初始化数据
                    this.formResetCommon(this.template, false);
                    if (this.applyId !== "") {
                        processApi
                            .applyDetail({
                                apply_id: this.applyId,
                                modify: 1,
                            })
                            .then((res) => {
                                let data = res.data.data;
                                let content = data.content;
                                delete data.content;
                                this.approvalObjectsControls = data.approval_objects_controls;
                                this.template.notice_objects = data.notice_objects;
                                controls.forEach((group, groupId) => {
                                    group.controls.forEach((control, index) => {
                                        content.forEach((item, key) => {
                                            if (control.field == item.control_name) {
                                                control["value"] = item.control_value;
                                            }
                                        });
                                    });
                                });
                                this.controls = controls;
                                // 重申页面进入 重新调取 /api/oa/approval/template/getapprover
                                if (this.applyId != undefined) {
                                    this.titleName = this.template.name;
                                    this.controls.forEach((row) => {
                                        row.controls.forEach((cell) => {
                                            content.forEach((item) => {
                                                // 判断content每一项的类型
                                                if (typeof item.control_value == "string") {
                                                    this.exampleObj[item.control_name] =
                                                        item.control_value;
                                                } else {
                                                    if (item.control_value.constructor === Array) {
                                                        this.exampleObj[item.control_name] = item
                                                            .control_value[0]
                                                            ? item.control_value[0].categoryName
                                                            : "";
                                                        this.exampleObj = {
                                                            ...this.exampleObj,
                                                            ...item.control_value[0],
                                                        };
                                                    } else {
                                                        this.exampleObj = {
                                                            ...this.exampleObj,
                                                            ...item.control_value,
                                                        };
                                                    }
                                                }
                                            });
                                        });
                                    });
                                    // this.sonPassFather(this.exampleObj)
                                }
                            });
                    } else {
                        this.controls = controls;
                    }
                });
        },
        async sonPassFather(val) {
            this.sonPassFatherData = Object.assign(this.sonPassFatherData, val);
            return
            this.sonPassFatherData.id = this.id;
            await processApi.applyGetapprover(this.sonPassFatherData).then((res) => {
                if (res.data.code != 1) {
                    uni.showToast({
                        title: res.data.message,
                        icon: "none",
                        duration: 1000,
                    });
                } else {
                    this.getapproverData = res.data.data;
                    // 初始化数据
                    this.formResetCommon(this.getapproverData, true);
                }
            });
        },
        formResetCommon(item, state) {
            // state 事件更新数据
            item.approval_objects_controls.map((i) => {
                i.approval_uid = String(i.approval_uid);
                if (i.identity_name == "自定义") {
                    i.identity_name = "审批人";
                }
            });
            if (state) {
                this.approvalObjectsControls = item.approval_objects_controls;
            }
        },
        formSubmit: utils.debounce(function () {
            var rowIndex = 0;
            let controls = [];
            while (rowIndex < this.controls.length) {
                var row = this.controls[rowIndex];
                var cellIndex = 0;
                while (cellIndex < row.controls.length) {
                    var cell = row.controls[cellIndex];
                    if (
                        cell.is_required == "1" &&
                        (cell.value == "" || typeof cell.value == "undefined")
                    ) {
                        uni.showToast({
                            title: "请填写或选择" + cell.title,
                            icon: "none",
                            duration: 2000,
                        });
                        return false;
                    }
                    if (cell.type == "selectClass") {
                        let obj = {
                            class_id: this.studentInfo.class_id,
                            class_name: this.studentInfo.class_name,
                            grade_id: this.studentInfo.grade_id,
                            grade_name: this.studentInfo.grade_name,
                        };
                        cell.value = obj;
                    }
                    if (cell.type == "studentSelect") {
                        let obj = {
                            id: this.studentInfo.student_id,
                            name: this.studentInfo.student_name,
                        };
                        cell.value = obj;
                    }
                    controls.push(cell);
                    cellIndex++;
                }
                rowIndex++;
            }
            // if (this.approvalObjectsControls.length == 0) {
            //     uni.showToast({
            //         title: '审批人不存在,请合理填值',
            //         icon: 'none',
            //         duration: 2000
            //     });
            //     return false;
            // }

            /*如果需要比较时间*/
            let findModule;
            let compareTime = false;
            this.controls.find(function (v, i) {
                if (v.title == "请假模块") {
                    findModule = v;
                    compareTime = true;
                }
            });
            if (compareTime) {
                let startTime;
                let endTiem;
                findModule.controls.find(function (v, i) {
                    if (v.title == "开始时间") {
                        startTime = v;
                    }
                });
                findModule.controls.find(function (v, i) {
                    if (v.title == "结束时间") {
                        endTiem = v;
                    }
                });
                if (
                    new Date(startTime.value.replace(/\-/g, "\/")) >=
                    new Date(endTiem.value.replace(/\-/g, "\/"))
                ) {
                    uni.showToast({
                        message: "开始时间不能大于结束时间",
                        icon: "none",
                        duration: 2000,
                    });
                    return false;
                }
            }
            this.saveControlData = JSON.parse(JSON.stringify(controls));

            //有附件
            let haveUploadComponent = false;
            for (let i = 0; i < this.saveControlData.length; i++) {
                if (this.saveControlData[i]["type"] === "upload") {
                    haveUploadComponent = true;
                    let type = this.saveControlData[i]["type"];
                    this.$refs[type][0].controlManualUploadSubmit();
                    break;
                }
            }
            //无附件
            if (!haveUploadComponent) {
                this.postControlData(this.saveControlData);
            }
        }),
        // formSubmit(e) {
        //     var rowIndex = 0;
        //     let controls = [];
        //     while (rowIndex < this.controls.length) {
        //         var row = this.controls[rowIndex];
        //         var cellIndex = 0;
        //         while (cellIndex < row.controls.length) {
        //             var cell = row.controls[cellIndex];
        //             if (
        //                 cell.is_required == "1" &&
        //                 (cell.value == "" || typeof cell.value == "undefined")
        //             ) {
        //                 uni.showToast({
        //                     title: "请填写或选择" + cell.title,
        //                     icon: "none",
        //                     duration: 2000,
        //                 });
        //                 return false;
        //             }
        //             if (cell.type == "selectClass") {
        //                 let obj = {
        //                     class_id: this.studentInfo.class_id,
        //                     class_name: this.studentInfo.class_name,
        //                     grade_id: this.studentInfo.grade_id,
        //                     grade_name: this.studentInfo.grade_name,
        //                 };
        //                 cell.value = obj;
        //             }
        //             if (cell.type == "studentSelect") {
        //                 let obj = {
        //                     id: this.studentInfo.student_id,
        //                     name: this.studentInfo.student_name,
        //                 };
        //                 cell.value = obj;
        //             }
        //             controls.push(cell);
        //             cellIndex++;
        //         }
        //         rowIndex++;
        //     }
        //     // if (this.approvalObjectsControls.length == 0) {
        //     //     uni.showToast({
        //     //         title: '审批人不存在,请合理填值',
        //     //         icon: 'none',
        //     //         duration: 2000
        //     //     });
        //     //     return false;
        //     // }

        //     /*如果需要比较时间*/
        //     let findModule;
        //     let compareTime = false;
        //     this.controls.find(function (v, i) {
        //         if (v.title == "请假模块") {
        //             findModule = v;
        //             compareTime = true;
        //         }
        //     });
        //     if (compareTime) {
        //         let startTime;
        //         let endTiem;
        //         findModule.controls.find(function (v, i) {
        //             if (v.title == "开始时间") {
        //                 startTime = v;
        //             }
        //         });
        //         findModule.controls.find(function (v, i) {
        //             if (v.title == "结束时间") {
        //                 endTiem = v;
        //             }
        //         });
        //         if (
        //             new Date(startTime.value.replace(/\-/g, "\/")) >=
        //             new Date(endTiem.value.replace(/\-/g, "\/"))
        //         ) {
        //             uni.showToast({
        //                 message: "开始时间不能大于结束时间",
        //                 icon: "none",
        //                 duration: 2000,
        //             });
        //             return false;
        //         }
        //     }
        //     this.saveControlData = JSON.parse(JSON.stringify(controls));

        //     //有附件
        //     let haveUploadComponent = false;
        //     for (let i = 0; i < this.saveControlData.length; i++) {
        //         if (this.saveControlData[i]["type"] === "upload") {
        //             haveUploadComponent = true;
        //             let type = this.saveControlData[i]["type"];
        //             this.$refs[type][0].controlManualUploadSubmit();
        //             break;
        //         }
        //     }
        //     //无附件
        //     if (!haveUploadComponent) {
        //         this.postControlData(this.saveControlData);
        //     }
        // },

        controlManualUploadSubmit(data) {
            for (let i = 0; i < this.saveControlData.length; i++) {
                if (this.saveControlData[i]["type"] === "upload") {
                    this.saveControlData[i]["value"] = data;
                }
            }
            this.postControlData(this.saveControlData);
        },

        postControlData(data) {
            let url;
            if (this.createOrUpdate == "create") {
                url = "/parent/oa/approval/apply/create";
            } else {
                url = "/parent/oa/approval/apply/update";
            }
            let objData = {
                apply_id: this.applyId,
                template_id: this.template.id,
                controls: data,
                student_id: this.studentInfo.student_id,
                student_name: this.studentInfo.student_name,
                class_id: this.studentInfo.class_id,
                grade_id: this.studentInfo.grade_id,
            };
            // console.log(objData);
            // return
            processApi.applyCreateUpdate(url, objData).then((successData) => {
                let res = successData.data;
                uni.showToast({
                    title: res.message,
                    icon: "none",
                    duration: 1000,
                });
                if (res.code == 1) {
                    // this.returnPrevPage();
                    setTimeout(() => {
                        uni.reLaunch({
                            url: "/pages/process/index?activeName=1",
                        });
                    }, 1600);
                }
            });
        },

        formReset(e) {
            // 有applyId 重申进入 没有 新建模块进入
            if (this.applyId) {
                processApi
                    .templateDetail({
                        id: this.id,
                        get_object: 1,
                    })
                    .then((successData) => {
                        let res = successData.data;
                        this.template = res.data;
                        this.approvalObjectsControls = [];
                        if (this.id == 27) {
                            this.changeSonPassFatherData();
                        }
                    });
            } else {
                this.onSelectTemplate("resetTrue");
            }
            this.controls.forEach((item, index) => {
                item.controls.forEach((v, k) => {
                    if (v.type == "upload") {
                        v.value = [];
                    } else if (v.type == "selectClass") {
                        v.value = {
                            class_id: '',
                            class_name: '',
                            grade_id: '',
                            grade_name: '',
                        };
                    } else if (v.type == "studentSelect") {
                        v.value = {
                            id: '',
                            name: '',
                        };
                    } else {
                        v.value = "";
                    }
                });
            });
            // 手动清空 物品申领 组件
            Bus.emit("resetEvent");
            this.$forceUpdate();
            uni.showToast({
                title: "数据重置成功",
                icon: "none",
            });
        },
    },
};
</script>

<style lang="scss" scoped>
.uni-bg-white {
    .uni-group_name {
        padding-left: 10px;
        height: 30px;
        line-height: 30px;
        background-color: #ddd;
        // border-bottom: 1px solid #DCDFE6;
    }
}

.approval-con {
    margin-top: 1px;
    width: 100vw;
    padding: 0 30rpx;
    box-sizing: border-box;
    background: #fff;
}

.uni-common-mt {
    padding-bottom: 20px;

    .btn-submit {
        background: #6abaff;
        width: 80%;
        height: 40px;
        margin: 0 auto;
        border-radius: 10px;
        display: flex;
        justify-content: space-around;
        align-items: center;
    }

    .btn-reset {
        width: 80%;
        margin: 0 auto;
        background: #ff8686;
        height: 40px;
        line-height: 40px;
        border-radius: 10px;
        margin-top: 10px;
        color: #fff;
    }
}

uni-button:after {
    height: 0px;
    border: none;
}

uni-textarea {
    width: 100%;
    line-height: 1.6;
    font-size: 13px;
    height: 82px;

    .uni-textarea-wrapper {
        textarea {
            width: 100%;
            line-height: 1.6;
            font-size: 13px;
            height: 82px;
        }
    }
}

.size {
    font-size: 24rpx;
}

::v-deep .form-view {
    .form-list {
        border-bottom: 1px solid #f0f0f0 !important;
    }

    &:last-of-type {
        .form-list {
            border: none !important;
        }
    }
}
</style>
