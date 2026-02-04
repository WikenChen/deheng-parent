<template>
    <ui-page pageType="ui-page" class="p20" navStyle="dark" backgroundColor="#3395ff" title="申请详情">
        <view class="uni-padding-wrap app-card" v-if="total !== null && pass !== null" style="padding-bottom: 30px">
            <h3 class="h3-title">{{ detailName }}</h3>
            <view class="form-list">
                <view class="uni-title-textarea">申请人：</view>
                <view class="uni-list">{{ apply.apply_uname }}</view>
            </view>
            <view class="form-list">
                <view class="uni-title-textarea">申请时间：</view>
                <view class="uni-list">{{ apply.create_time }}</view>
            </view>
            <view class="form-list">
                <view class="uni-title-textarea">状态：</view>
                <view class="uni-list">{{ apply.status_text }}</view>
            </view>
            <view class="form-list details">
                <view v-for="(v, v_index) in apply.controls" :key="v_index" class="uni-details">
                    <view class="uni-title-textarea">{{ v.title }}:</view>
                    <template>
                        <view class="uni-list" v-if="v['field'] && v['field'].includes('goodsUse')" style="display: flex">
                            <view v-if="v.control_value.building_name">{{ v.control_value.building_name }}</view>
                            <view v-if="v.control_value.building_name && v.control_value.room_name">-</view>
                            <view v-if="v.control_value.room_name">{{ v.control_value.room_name }}</view>
                        </view>
                        <view class="uni-list" v-if="v['field'] && v['field'].includes('goodsSelect')" style="display: flex">
                            <view v-if="v.control_value[0].name">{{ v.control_value[0].name }}</view>
                            <view v-if="v.control_value[0].name && v.control_value[0].categoryName">-</view>
                            <view v-if="v.control_value[0].categoryName">{{ v.control_value[0].categoryName }}</view>
                        </view>
                        <view class="uni-list" v-if="v['field'] && v['field'].includes('selectPeople')">
                            <selectUser v-model="v.control_value" :multiple="false" :readonly="true">
                            </selectUser>
                        </view>
                        <!-- v.control_name != 'goodsSelect' -->
                        <view class="uni-list" v-if="
                            v['field'] &&
                            v.title != '上传文件' &&
                            v.title != '附件' &&
                            !v['field'].includes('goodsSelect') &&
                            !v['field'].includes('goodsUse') &&
                            !v['field'].includes('repairGoods') &&
                            !v['field'].includes('repairType') &&
                            !v['field'].includes('selectPeople') &&
                            !v['field'].includes('class_info') &&
                            !v['field'].includes('original') &&
                            !v['field'].includes('change') &&
                            !v['field'].includes('student_info') &&
                            !v['field'].includes('leave_days')

                        ">
                            {{ v.control_value }}
                        </view>
                        <view class="uni-list" v-if="v['field'].includes('leave_days')">
                            <span v-if="v.control_value.length != 0 || v.control_value">
                                <span>
                                    {{ v.control_value.split('.')[0] }}天
                                </span>
                                <span v-if="v.control_value.split('.')[1]">
                                    {{ v.control_value.split('.')[1] }}小时
                                </span>
                            </span>
                        </view>
                        <view class="uni-list" v-if="v['field'].includes('student_info')">
                            {{ v.control_value.name }}
                        </view>
                        <view class="uni-list" v-if="v['field'].includes('class_info')">
                            {{ v.control_value.grade_name }}/{{ v.control_value.class_name }}
                        </view>
                        <view class="uni-list" v-if="v['field'].includes('original') || v['field'].includes('change')">
                            {{ v.control_value.time_name }}/{{ v.control_value.course_name }}/{{ v.control_value.teacher_name }}
                        </view>
                        <view class="uni-list" v-if="v['field'].includes('upload')">
                            <view class="download-main">
                                <template v-for="(value, b) in v.control_value">
                                    <view v-if="v.control_value.length" :key="b">
                                        <ui-download :downloadObj="value"></ui-download>
                                    </view>
                                </template>
                                <view v-if="!v.control_value.length">暂无上传文件</view>
                            </view>
                        </view>
                    </template>
                </view>
            </view>

            <view v-for="v in apply.content" :key="v.control_name">
                <view v-if="v.control_name == 'goodsSelect'">
                    <view class="form-list" style="margin-top: 15px">
                        <view class="uni-title-textarea" style="text-align: center">物品列表：</view>
                    </view>
                    <view class="goods-content" style="margin-bottom: 15px">
                        <view class="goods-title">
                            <view>所在分类</view>
                            <view>物品名称</view>
                            <view>申领数量</view>
                        </view>
                        <view v-for="(item, c) in apply.content" :key="c" class="goods-list" style="display: flex; justify-content: space-around">
                            <view v-if="item.control_name == 'goodsSelect'">
                                <view class="goods-list" v-for="(v, k) in item.control_value" :key="k">
                                    <view>{{ v.categoryName }}</view>
                                    <view>{{ v.name }}</view>
                                    <view>{{ v.number }}</view>
                                </view>
                            </view>
                        </view>
                    </view>
                </view>
            </view>
            <view class="form-list" style="border-bottom: none" v-if="logList.length != 0">
                <view style="width: 100%">
                    <view>
                        <commonCard :listData="approvalObjectsControls" type="log" title="审批历史" />
                    </view>
                </view>
            </view>
            <view class="history-box" v-if="historyData.length != 0">
                <!-- 办理历史 -->
                <view>
                    <commonCard :listData="historyData" type="history" title="办理历史" />
                </view>
            </view>
            <view v-if="apply.handle_objects" class="approval-con">
                <view class="size" style="padding-left: 18rpx">办理人</view>
                <view>
                    <selectUser v-model="apply.handle_objects" :multiple="true" :readonly="!(canNotice || canAudit)">
                    </selectUser>
                </view>
            </view>
            <view v-if="apply.notice_objects">
                <view class="form-list">
                    <view style="padding-bottom: 20rpx">
                        <view class="uni-title-textarea">抄送人：</view>
                        <selectUser v-model="apply.notice_objects" :multiple="true" :readonly="!(canNotice || canAudit)">
                        </selectUser>
                    </view>
                </view>
            </view>
            <view v-if="form.approval_status == 2 && !form.approval_sign">
                <signName @useHistory="useHistory" @getSign="getSign" @change="change" :isDraw="isDraw"></signName>
            </view>
            <view @tap="showImg = false" class="img-view" v-if="showImg">
                <image :src="imgSrc" style="width: 100%; height: 150px; background: white" mode=""></image>
            </view>
            <view class="uni-padding-wrap" v-if="!showImg">
                <form @submit="formSubmit">
                    <view class="list-ul icon-item" v-if="this.form.approval_sign">
                        <view class="uni-title-textarea">我的签名：</view>
                        <view class="uni-list" @tap="previewImageSign">
                            <image style="width: 50px; height: 50px" :src="form.approval_sign" mode=""></image>
                        </view>
                        <view class="btn_confirm" @tap="rewrite">
                            重签</view>
                    </view>
                </form>
                <view v-if="historyShow == 'true'">
                    <!-- 办理意见 -->
                    <view class="history-box" style="overflow: hidden" v-if="handleStatus != 1 && handleStatus != 2">
                        <view class="title">办理意见</view>
                        <selectUser v-if="handleStatus != 1 && handleStatus != 2" v-model="rangeForm.rangeChargeUid" :multiple="true">
                        </selectUser>
                        <view class="idea">
                            <span>附件:</span>
                            <!-- <upload ref="uploadFile" @uploadFile="uploadFile" v-model="rangeForm.attachments"></upload> -->
                            <upload-file :fileList="rangeForm.attachments" :isVedio="false" :isAudio="false" :isTitleText="false" @handleUpload="uploadFile" @handleDelted="uploadFile"></upload-file>
                        </view>
                        <view class="idea">
                            <span>意见:</span>
                            <textarea class="textarea" v-model="rangeForm.desc"></textarea>
                        </view>
                        <view class="block-footer-right">
                            <view class="view-bt uni-bg-blue" @tap.stop="onSubmit('submit')" v-if="handleStatus != 1 && handleStatus != 2">提交</view>
                            <view class="view-bt uni-bg-blue" @tap.stop="onSubmit('remarks')">备注</view>
                        </view>
                    </view>
                </view>
            </view>
        </view>
    </ui-page>
</template>

<script>
import selectUser from "./component/selectUser.vue";
import signName from "./component/signName.vue";
// import upload from "@/components/upload.vue";
import * as processApi from "@/plugins/api/process.js";
import http from "@/plugins/http.js";
import commonCard from "./component/commonCard";
import Bus from "@/plugins/eventBus.js";
import { backToRefreshMixin } from "@/plugins/mixin.js";
export default {
    mixins: [backToRefreshMixin],
    components: {
        signName,
        selectUser,
        // upload,
        commonCard,
    },
    data() {
        return {
            total: null,
            pass: null,
            type: "",
            imgSrc: "",
            showImg: false,
            templateId: "",
            applyId: null,
            apply: {},
            isDraw: false,
            logList: [],
            current: "2",
            form: {
                approval_status: -2,
                notice_objects: "",
                remark: "",
                approval_sign: "",
            },
            uid: "",
            remarkForm: {
                remark: "",
                attachments: [],
            },
            historyData: [],
            approvalObjectsControls: [], // 审批人
            handleStatus: 0, // 办理意见 是否显示  1,2 都隐藏
            historyShow: false,
            rangeValue: 0,
            range: [
                {
                    value: 1,
                    text: "办理",
                },
                {
                    value: 2,
                    text: "转办",
                },
            ],
            rangeForm: {
                rangeValue: 0,
                rangeChargeUid: "",
                attachments: [],
                desc: "",
            },
            handle_id: null,
            detailName: "",
        };
    },
    onShow() { },
    onLoad: function (option) {
        this.isLCSP = uni.getStorageSync("isLCSP");
        this.detailName = uni.getStorageSync("detailName");
        var data = uni.getStorageSync(this.$store.state.key);
        this.applyId = option.apply_id;
        this.type = option.type;
        this.templateId = option.template_id;
        this.handle_id = option.handle_id;
        // const res = uni.getStorageSync('loginInfo');
        // this.uid = res.uid;
        if (data.uid) {
            this.uid = data.uid;
            this.loadDetail();
            // this.loadLogList();
        }
        // if (option.historyShow == 'true') {
        this.historyShow = option.historyShow;
        this.handleHistory();
        // }
    },
    watch: {
        apply(val) {
            switch (val.approval_status) {
                case 0:
                    this.approvalStatus = 1;
                    break;
                case 1:
                    this.approvalStatus = 2;
                    break;
                case 2:
                case -2:
                    this.approvalStatus = 3;
                    break;
            }
            this.form.apply_id = val.apply_id;
            this.form.approval_objects = val.approval_objects_controls
                .map((item) => {
                    return item.approval_uid;
                })
                .join(",");
            this.form.notice_objects = val.notice_objects;
        },
    },
    computed: {
        canAudit() {
            return (
                this.apply.apply_status == 1 &&
                (this.apply.approval_status == 0 || this.apply.approval_status == 1) &&
                this.apply.current_approval_object.split(",").includes("" + this.uid)
            );
        },
        canNotice() {
            try {
                let result = this.apply.apply_status == 1;
                let approval_objects;
                if (!JSON.stringify(this.apply) == "{}") {
                    approval_objects = this.apply.approval_objects.split(",");
                }
                result =
                    result &&
                    (this.apply.approval_status == 0 || this.apply.approval_status == 1);
                // this.apply.apply_uid == this.uid ||
                result = result && approval_objects.indexOf(this.uid) > -1;
                return result;
            } catch (e) { }
        },
        statusName() {
            return (item) => {
                if (item.approval_type == 2) return "留言";
                if (item.approval_status == 2) return "同意";
                if (item.approval_status == -2) return "不同意";
            };
        },
    },
    methods: {
        // 调取获取是否办理的状态值
        async getHandleDetail() {
            const res = await processApi.handleDetail({
                handle_id: this.handle_id,
            });
            this.handleStatus = res.data.status;
        },
        loadDetail() {
            processApi
                .applyDetail({
                    apply_id: this.applyId,
                })
                .then((successData) => {
                    let res = successData.data;
                    if (res.code == 1) {
                        this.apply = res.data;
                        // selectPeople类型转字符串
                        this.apply.controls.map((item) => {
                            if (item.field == "selectPeople") {
                                item.control_value.toString();
                            }
                        });
                        this.approvalObjectsControls = res.data.approval_objects_controls;
                        this.approvalObjects = res.data.approval_objects;
                        var controls = this.apply.controls;
                        var developControls = [];
                        controls.forEach((row, rowIndex) => {
                            row.controls.forEach((cell, cellIndex) => {
                                developControls.push(cell);
                                this.apply.content.forEach((v) => {
                                    if (cell.field == v.control_name) {
                                        cell.control_value = v.control_value;
                                    }
                                });
                            });
                        });
                        this.apply.controls = developControls;
                        // console.log(this.apply);
                        //如果是物品申领或者报修申领需要对数据处理
                        if (this.apply.content.length) {
                            this.apply.content.forEach((item, index) => {
                                if (
                                    item.control_name == "goodsSelect" ||
                                    item.control_name == "repairGoods" ||
                                    item.control_name == "repairType"
                                ) {
                                    item.control_value = item.control_value || [];
                                }
                                if (
                                    item.control_name == "goodsUse" ||
                                    item.control_name == "selectPeople"
                                ) {
                                    item.control_value = item.control_value || [];
                                }
                            });
                        }
                        this.total = this.apply.approval_objects_controls.length;
                        this.loadLogList();
                        if (this.historyShow == "true") {
                            this.getHandleDetail();
                        }
                    } else {
                        uni.showToast({
                            title: res.message,
                            icon: "none",
                            duration: 5000,
                        });
                    }
                });
        },
        // 办理历史
        async handleHistory() {
            const res = await processApi.handleHistory({
                apply_id: this.applyId,
            });
            this.historyData = res.data.data;
        },
        // 审批历史
        loadLogList() {
            processApi
                .logLists({
                    apply_id: this.applyId,
                })
                .then((successData) => {
                    let res = successData.data;
                    this.logList = res.data;
                    this.approvalObjectsControls = this.logList;
                    // const findIndex = this.logList.findIndex(item => item.approval_status === -2)
                    // if (findIndex != -1) {
                    // 	this.logList = this.logList.slice(0, findIndex + 1)
                    // }
                    // console.log(this.logList);
                    // if (this.approvalObjectsControls.length != 0) {
                    // 	this.approvalObjectsControls = this.approvalObjectsControls.filter(item => {
                    // 		return this.logList.find(prop => {
                    // 			return prop.approval_object == item.approval_uid
                    // 		})
                    // 	})
                    // 	this.approvalObjectsControls.map(i => {
                    // 		this.logList.map(j => {
                    // 			if (i.approval_uid == j.approval_object) {
                    // 				i.remark = j.remark
                    // 				i.approval_sign = j.approval_sign
                    // 				i.update_time = j.update_time
                    // 				i.full_name = j.full_name
                    // 				i.approval_status_text = j.approval_status_text
                    // 				i.approval_status = j.approval_status
                    // 			}
                    // 		})
                    // 	})
                    // 	if (this.logList.length != 0) {
                    // 		this.approvalObjectsControls.map(i => {
                    // 			this.logList.map(j => {
                    // 				if (i.approval_uid == j.approval_object) {
                    // 					j.identity_name = i.identity_name
                    // 				}
                    // 			})
                    // 		})
                    // 		this.approvalObjectsControls = this.logList
                    // 	}
                    // }
                    // else {
                    // 	this.approvalObjectsControls = this.logList.filter(i => {
                    // 		return this.approvalObjects.split(',').map(j => {
                    // 			i.approval_object == j
                    // 		})
                    // 	})
                    // }
                    console.log(this.approvalObjectsControls, this.logList);
                    this.pass = this.logList.filter(
                        (v) => v["approval_type"] !== 2
                    ).length;
                });
        },

        previewImageSign() {
            var imgData = [];
            imgData.push(this.form.approval_sign);
            var current = this.form.approval_sign;
            uni.previewImage({
                current: current,
                urls: imgData,
            });
        },

        previewImageLog(e) {
            console.log(e);
            // var current = e.target.dataset.src;
            // uni.previewImage({
            // 	current: current,
            // 	urls: this.imageList
            // });
        },

        change(value) {
            this.isDraw = value.isDraw;
        },

        rewrite() {
            this.form.approval_sign = "";
            this.isDraw = true;
        },

        getSign(value) {
            this.form.approval_sign = value.path;
            this.isDraw = value.isDraw;
            this.formSubmit();
        },

        useHistory(value) {
            http.postByToken("/oa/approval/sign/detail").then((res) => {
                if (res.code == 1) {
                    this.form.approval_sign = res.data;
                }
            });
        },

        formSubmit(e) {
            this.form.approval_status = 2;
            // 不签名和强制签名
            if (this.apply.is_sign != 0) {
                this.signNameShow = true;
                if (!this.form.approval_sign) {
                    this.isDraw = true;
                    uni.showToast({
                        title: "请输入签名",
                        duration: 1000,
                        icon: "none",
                    });
                    return;
                }
            }
            // 强制签名 同意不同意都签名
            // if (!this.apply.is_sign) return this.applyHandle(this.form)
            this.applyHandle(this.form);
        },
        applyHandle(form) {
            http.postByToken("/oa/approval/apply/handle", form).then((res) => {
                uni.showToast({
                    title: res.message,
                    duration: 1000,
                    icon: "none",
                });
                this.loadDetail();
                this.loadLogList();
                this.returnPrevPage();
                setTimeout(() => {
                    uni.navigateBack({
                        delta: 1,
                        duration: 1000,
                    });
                    Bus.$emit("resetList");
                }, 1000);
            });
        },
        onAgainst() {
            this.form.approval_status = -2;
            http.postByToken("/oa/approval/apply/handle", this.form).then((res) => {
                uni.showToast({
                    title: res.message,
                    duration: 1000,
                    icon: "none",
                });
                this.returnPrevPage();
                setTimeout(() => {
                    uni.reLaunch({
                        url: "/oa/approval/index?type=0",
                    });
                }, 1600);
            });
        },

        onNote() {
            if (this.form.remark == "") {
                uni.showToast({
                    title: "请填写备注",
                    icon: "none",
                    duration: 1000,
                });
                return false;
            }
            http
                .postByToken("/oa/approval/apply/note", {
                    apply_id: this.applyId,
                    remark: this.form.remark,
                })
                .then((res) => {
                    uni.showToast({
                        title: res.message,
                        icon: "none",
                        duration: 1000,
                    });
                    setTimeout(() => {
                        uni.reLaunch({
                            url: "/oa/approval/index?type=0",
                        });
                    }, 1600);
                });
        },
        uploadFile(data) {
            this.rangeForm.attachments = data;
            let url;
            if (this.createOrUpdate == "create") {
                url = "/oa/archives/create";
            } else {
                url = "/oa/archives/update";
            }
            http.postByToken(url, this.form).then((res) => {
                uni.showToast({
                    title: res.message,
                    duration: 800,
                    icon: "none",
                });
                this.returnPrevPage();
                setTimeout(() => {
                    uni.navigateBack({
                        delta: 1,
                        duration: 1000,
                    });
                }, 1000);
            });
        },
        // 办理意见 提交
        onSubmit() {
            setTimeout(async () => {
                let dataObj = {
                    handle_id: this.$route.query.handle_id,
                    remark: this.rangeForm.desc,
                    turn_uid: this.rangeForm.rangeChargeUid,
                    // 默认办理
                    status: this.rangeForm.rangeValue ? this.rangeForm.rangeValue : "1",
                    attachments: this.rangeForm.attachments,
                };
                const res = await http.postByToken(
                    "/oa/approval/handle/office",
                    dataObj
                );
                console.log(res);
                if (res.code == 1) {
                    uni.showToast({
                        title: "提交成功",
                        duration: 500,
                        icon: "none",
                    });
                    this.handleHistory();
                    this.getHandleDetail();
                }
            }, 1000);
        },
        // 办理备注 备注
        onRemarks() {
            if (!this.remarkForm.remark) {
                uni.showToast({
                    title: "请完成备注后,再做备注提交",
                    duration: 500,
                    icon: "none",
                });
            } else {
                setTimeout(async () => {
                    let dataObj = {
                        apply_id: this.applyId,
                        attachments: this.remarkForm.attachments,
                        remark: this.remarkForm.remark,
                    };
                    const res = await http.postByToken(
                        "/oa/approval/handle/remark",
                        dataObj
                    );
                    if (res.code == 1) {
                        this.handleHistory();
                        this.remarkForm = {
                            remark: "",
                            attachments: [],
                        };
                    }
                }, 1000);
            }
        },
    },
};
</script>

<style lang="scss" scoped="scoped">
.btnBox {
    display: flex;
    // justify-content: space-between;
    align-items: center;
    padding: 0 30rpx;
    box-sizing: border-box;

    &-item {
        padding: 0 24rpx;
        flex: auto;
        margin: 0 20rpx;
    }
}

.h3-title {
    background: white;
    text-align: center;
    padding: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    border-bottom: 1px solid #f0f0f0;
}

.details {
    display: flex;
    // justify-content: space-between;
    flex-direction: column;
    align-items: normal;

    .uni-details {
        display: flex;
        align-items: center;
        border-bottom: 1rpx solid #f0f0f0;

        &:first-of-type {
            margin-right: 50px;
        }

        .uni-title-textarea {
            min-width: 75px;
        }
    }
}

.form-list {
    margin-top: 0rpx;

    .row {
        display: flex;
        border-bottom: 0.5px solid #f0f0f0;
        padding-bottom: 10rpx;

        .td {
            flex: 1;
        }

        .remark {
            min-height: 120rpx;
            margin-top: 20rpx;
            padding-left: 30rpx;
        }

        .detail {
            display: flex;
            height: 50rpx;
            font-size: 24rpx;
            align-items: center;
            justify-content: flex-end;
            // padding-right: 20px;

            img {
                width: 100rpx !important;
                height: 60rpx !important;
            }
        }
    }
}

.goods-content {
    background: white;
    width: 100%;
    max-height: 600rpx;
    overflow: auto;
    padding-bottom: 20rpx;

    .goods-title,
    .goods-list {
        display: flex;
        justify-content: space-around;
        align-items: center;
        width: 100%;

        view {
            flex: 1;
            text-align: center;
        }
    }
}

.approval-con {
    margin-top: 4rpx;
    width: 100%;
    box-sizing: border-box;
    background: #fff;
}

.approval-container {
    display: flex;
    justify-content: flex-start;
    padding-left: 24rpx;

    .approval-item {
        width: 100rpx;
        text-align: center;
        color: #b1aeae;
        margin-right: 24rpx;
    }
}

.log-mian {
    margin-top: 20rpx;

    .log-title {
        padding: 10rpx 20rpx;
        box-sizing: border-box;
        border-bottom: 1px solid #f0f0f0;
    }

    .log-card {
        margin: 20rpx;
        margin-left: 50%;
        transform: translateX(-50%);
        width: 80vw;
        padding: 10rpx 0;
        border-radius: 10rpx;
        border: 1px solid #f0f0f0;

        .card-title {
            padding: 10rpx 20rpx;
            box-sizing: border-box;
            border-bottom: 2rpx solid #f0f0f0;
            display: flex;
            justify-content: space-between;

            .title-pub {
                display: flex;
                justify-content: flex-start;

                .img {
                    width: 50rpx;
                    height: 50rpx;
                    margin-right: 20rpx;
                }

                .text {
                    height: 50rpx;
                    display: flex;
                    align-items: center;
                }
            }
        }

        .card-main {
            padding: 20rpx;
            box-sizing: border-box;
            display: flex;
            justify-content: space-between;
            width: 100%;

            .main-left {
                padding-right: 10rpx;
                box-sizing: border-box;
                width: calc(100% - 160rpx);

                .main-remark {
                    width: 100%;
                    word-break: break-word;
                }
            }

            .main-right {
                width: 160rpx;

                .main-img {
                    max-width: 160rpx;
                    max-height: 100rpx;
                }
            }
        }
    }
}

.history-box {
    height: 100%;
    // margin-top: 20px;
    padding: 0 30rpx 20rpx 0;
    // border: 1px solid #e4e7ed;
    background-color: #fff;
    border-bottom: 2rpx solid #f0f0f0;

    ::v-deep .uni-group__content {
        max-height: 300px;
        overflow: scroll;
    }

    .title {
        padding-left: 20rpx;
        padding-top: 20rpx;
        height: 40rpx;
        line-height: 40rpx;
        font-size: 32rpx !important;
    }

    .idea {
        display: flex;
        padding: 22rpx 0rpx 0rpx 22rpx;

        span {
            margin-right: 20rpx;
            line-height: 2.3;
        }

        .textarea {
            border: 2rpx solid #e5e5e5;
            padding: 10rpx;
            box-sizing: border-box;
        }
    }

    .uni-stat__select {
        flex: none;
        width: 60%;
    }

    .el-divider--horizontal {
        margin: 20rpx 0;
    }

    ::v-deep .uni-select__selector-scroll {
        overflow: hidden;
        height: 130rpx;
    }
}

.list-ul {
    display: flex;
    justify-content: flex-start;
    align-items: center;
}

.btn_confirm {
    color: #fff;
    background-color: #409eff;
    border-color: #f56c6c;
    width: 80px;
    height: 30px;
    line-height: 30px;
    text-align: center;
    border-radius: 8px;
}

.img-view {
    position: fixed;
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    background: black;
    display: flex;
    align-items: center;
}

// .uni-padding-wrap {
//     padding: 0 !important;
// }</style>
