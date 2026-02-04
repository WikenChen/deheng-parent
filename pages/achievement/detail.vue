<template>
    <view class="main-content">
        <courseTab :courseList="courseList" :courseId.sync="courseId" @handleCourse="changeCourse" />

        <scroll-view scroll-y="true" :style="{ height: `calc(100vh - 90rpx)` }" class="main">
            <!-- 统计 -->
            <courseCollect :collectData="detail.collectData" :powers="powers" :courseId="courseId" />
            <!-- 历史成绩变化 -->
            <historyChange :courseId="courseId" :historylevelData="detail.historylevelData" @handleExplain="handleExplain" v-show="historyPower" />
            <!-- 发挥水平学科诊断 -->
            <playDiagnosis :diagnosiseData="detail.diagnosiseData" v-show="courseId == 0 && powers.includes('is_diagnosis')" />
            <!-- 原卷批阅 -->
            <sourceVolume ref="sourceVolume" :imageUrl="detail.paperUrlList" @handleScanImg="_getScanimg" v-show="courseId != 0 && powers.includes('is_volume_read') && isEvaluate != 1" @handleOriginPath="handleOriginPath('volume')" />
            <!-- 错题解析 -->
            <errorAnalysis :errorAnalysisData="detail.errorAnalysisData" :courseList="courseList" :studentId="rowData ? rowData.student_id : ''" v-show="courseId != 0 && powers.includes('is_error_analysis') && isEvaluate != 1" />
            <!-- 本次学情诊断 -->
            <thisDiagnosis :list="detail.diagnosisdata" v-show="courseId != 0 && powers.includes('is_diagnosis_data') && isEvaluate != 1" />

            <view class="btn" v-show="courseId != 0 && isEvaluate != 1" @click="handleOriginPath('analyze')">查看试卷解析</view>
        </scroll-view>

        <uni-drawer ref="drawer" mode="right" :width="640">
            <view class="drawer-modal">
                <view class="drawer-title">
                    <text class="title-txt">等级规则说明</text>
                    <uni-icons type="closeempty" size="30rpx" @click="closeDrawer"></uni-icons>
                </view>
                <view class="drawer-content">
                    <view class="line">
                        <view class="label">学科：</view>
                        <view class="value">{{ analysisleveldesc && analysisleveldesc.course_name }}</view>
                    </view>
                    <view class="line">
                        <view class="label">等级划分：</view>
                        <view class="value">按分数比例(试卷满分*分数分段比例)</view>
                    </view>
                    <view class="line">
                        <view class="label">等级规则：</view>
                    </view>
                    <table class="table">
                        <tr>
                            <th>等级</th>
                            <th>等级分数分段区间</th>
                        </tr>
                        <block v-if="analysisleveldesc && analysisleveldesc.fractional_section">
                            <tr v-for="item in analysisleveldesc.fractional_section" :key="item.name">
                                <td>{{ item.name }}等</td>
                                <td>{{ item.score }}%-{{ item.proportion }}%</td>
                            </tr>
                        </block>
                    </table>
                    <view class="explain">
                        <view>说明：</view>
                        <view>1、以上规则是由学校管理员在本次考试的“报告设置>指标参数>学业等级分布”中设置的。</view>
                        <view>2、各学科的规则可能不同，具体请查看各学科页面的说明:如果没有设置，此处不显示等级，</view>
                        <view>3、仍有疑问，建议您联系学校老师咨询。</view>
                    </view>
                </view>
            </view>
        </uni-drawer>
        <canvas v-if="showCanvas" canvas-id="watermarkCanvas" :key="canvasUpdateKey" :style="{ width: imgWidth + 'px', height: imgHeight + 'px' }" class="hidden-canvas" />
    </view>
</template>

<script>

import * as api from '@/plugins/api/achievement.js';
import config from '@/plugins/config.js';
import md5 from 'js-md5';
import { watermarkMixin } from '@/plugins/mixin.js';

import courseTab from './components/courseTab.vue';
import courseCollect from './components/courseCollect.vue';
import historyChange from './components/historyChange.vue';
import playDiagnosis from './components/playDiagnosis.vue';
import sourceVolume from './components/sourceVolume.vue';
import errorAnalysis from './components/errorAnalysis.vue';
import thisDiagnosis from './components/thisDiagnosis.vue';
export default {
    mixins: [watermarkMixin],
    components: {
        courseTab,
        courseCollect,
        historyChange,
        playDiagnosis,
        sourceVolume,
        errorAnalysis,
        thisDiagnosis
    },
    onLoad(options) {
        this.rowData = options;
    },
    mounted() {
        uni.getSystemInfo({
            success: res => {
                this.scrollHeight = res.windowHeight;
            }
        });
        this.initRequestData();
    },
    data() {
        return {
            scrollHeight: 0,
            rowData: null,
            detail: {
                achievement: [],
                collectData: {},
                historylevelData: [],
                diagnosiseData: [],
                paperUrlList: [],
                errorAnalysisData: [],
                diagnosisdata: []
            },
            analysisleveldesc: null,

            isEvaluate: 0,  //是否学业评价

            powers: [],
            historyPower: true,
            courseList: [],
            courseId: "",

            imgWidth: 400,
            imgHeight: 400,
            showCanvas: false,
            canvasUpdateKey: 0
        }
    },
    computed: {
        studentInfo() {
            return this.$store.getters.studentInfo;
        },
    },
    methods: {
        // 获取权限展示
        _getPower() {
            api.getPower({ ...this.rowData, com_id: this.studentInfo.com_id }).then(res => {
                if (res.data.code !== 1) {
                    uni.showToast({
                        title: res.data.message,
                        duration: 2000,
                        icon: "none",
                    });
                } else {
                    this.powers = res.data.data.parent_power ? res.data.data.parent_power.split(",") : [];
                    this.historyPower = this.powers.includes('is_score_change');
                }
            });
        },
        // 获取总分、排名、等级、科目成绩等
        _getRanking() {
            api.getRanking({ ...this.rowData, course_id: this.courseId }).then(res => {
                if (res.data.code !== 1) {
                    uni.showToast({
                        title: res.data.message,
                        duration: 2000,
                        icon: "none",
                    });
                } else {
                    this.detail['collectData'] = { ...res.data.data.ranking, exam_course: res.data.data.exam_course || [] };
                }
            });
        },
        // 获取考试科目
        _getExamCourse() {
            api.getExamCourse(this.rowData).then(res => {
                if (res.data.code !== 1) {
                    uni.showToast({
                        title: res.data.message,
                        duration: 2000,
                        icon: "none",
                    });
                } else {
                    if (res.data.data.list.length < 1) return;
                    this.isEvaluate = res.data.data.list[0].is_evaluate;
                    this.courseList = res.data.data.exam_status == 1 ? [{ course_id: "", course_name: '全科' }].concat(res.data.data.list) : res.data.data.list;
                    this.courseList.length && this.changeCourse(this.courseList[0].course_id);
                }
            });
        },
        // 重新生成原卷
        _getScanimg(isOpen = true) {
            api.getScanimg({ student_id: this.rowData.student_id, course_id: this.courseId, redo: 1 }).then(res => {
                const timestamp = Date.parse(new Date()).toString();
                const sign = md5(config.appId + md5(config.appSecret) + timestamp);
                this.detail.paperUrlList = res.data.data.map(el => {
                    return {
                        ...el,
                        file_path: el.file_path + `?sign=${sign}&app_id=${config.appId}&expires_time=${timestamp}`
                    }
                }) || [];
                if (isOpen) {
                    setTimeout(() => {
                        this.$refs.sourceVolume.handlePreview(this.detail.paperUrlList[0].file_path);
                    })
                }
            })
        },
        // 获取历次成绩变化
        _getHistorylevel() {
            api.getHistorylevel({ ...this.rowData, course_id: this.courseId }).then(res => {
                this.detail['historylevelData'] = res.data.data;
            });
        },
        // 发挥水平诊断
        _getDiagnosisechart() {
            api.getDiagnosisechart(this.rowData).then(res => {
                this.detail['diagnosiseData'] = res.data.data;
            });
        },
        // 获取试卷图片
        async _getPapermarkingPic() {
            api.getWaterMarkPic({ ...this.rowData, course_id: this.courseId }).then(async res => {
                if (res.data.code === 1) {
                    this.waterMarkData = res.data.data;
                    this.detail['paperUrlList'] = [];
                    if (!this.waterMarkData.length) return uni.showToast({ title: '暂无原卷', icon: 'none' });
                    try {
                        const preImgList = [];
                        // 为每张图片添加水印
                        for (let i = 0; i < this.waterMarkData.length; i++) {
                            const watermarkedImg = await this.addWatermark(this.waterMarkData[i].url, i);
                            preImgList.push(watermarkedImg);
                        }
                        this.detail['paperUrlList'] = preImgList;
                    } catch (e) {
                        console.error(e)
                        uni.showToast({ title: '加载失败', icon: 'none' });
                    }
                }
            })
        },
        //错题解析
        _getErroranalysis() {
            api.getErroranalysis({ ...this.rowData, course_id: this.courseId }).then(res => {
                this.detail['errorAnalysisData'] = res.data.data;
            });
        },
        //本次学情诊断
        _getDiagnosisdata() {
            api.getDiagnosisdata({ ...this.rowData, course_id: this.courseId }).then(res => {
                this.detail['diagnosisdata'] = res.data.data;
            });
        },
        // 等级规则说明
        _getAnalysisleveldesc() {
            api.getAnalysisleveldesc({ ...this.rowData, course_id: this.courseId }).then(res => {
                this.analysisleveldesc = res.data.data;
            });
        },

        // 初始化请求数据
        initRequestData() {
            this._getPower();
            this._getExamCourse();
            this._getDiagnosisechart();
        },
        //切换学科
        changeCourse(courseId) {
            this.courseId = courseId;
            this._getRanking();
            this._getHistorylevel();

            if (this.courseId && this.isEvaluate != 1) {
                this._getPapermarkingPic();
                this._getErroranalysis();
                this._getDiagnosisdata();
            }
        },

        // 打开窗口
        showDrawer() {
            this._getAnalysisleveldesc();
            this.$refs['drawer'].open();
        },
        // 关闭窗口
        closeDrawer() {
            this.$refs['drawer'].close();
        },
        handleOriginPath(type) {
            uni.navigateTo({
                url: `${this.$path.achievementOrigin}?exam_id=${this.rowData.exam_id}&student_id=${this.rowData.student_id}&course_id=${this.courseId}&type=${type}`
            });
        },
        handleExplain() {
            this.showDrawer();
        }
    }
}
</script>

<style lang="scss" scoped>
.main-content {
    background: #f6f6f6;

    .main {
        padding: 20rpx 28rpx 0;
        box-sizing: border-box;

        ::v-deep .achievement-module {
            margin-top: 20rpx;
            padding: 15rpx 28rpx;
            background: #fff;
            border-radius: 10rpx;
        }

        ::v-deep .title {
            font-size: 32rpx !important;
            position: relative;
            font-weight: 600;
            color: #353e47;
            text-indent: 10rpx;

            &::after {
                content: '';
                position: absolute;
                left: -10rpx;
                top: 50%;
                transform: translateY(-50%);
                height: 24rpx;
                width: 4rpx;
                background: #42a4ff;
                border: 1rpx solid #42a4ff;
                border-radius: 3rpx;
            }
        }

        .btn {
            width: 100%;
            height: 80rpx;
            line-height: 80rpx;
            text-align: center;
            font-size: 28rpx !important;
            color: #fff;
            background: #42a4ff;
            border-radius: 10rpx;
            margin: 20rpx 0;
        }
    }
}

.hidden-canvas {
    position: fixed;
    left: -9999px;
}

::v-deep .table {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    border: 1px solid #e6e6e6;
    text-align: center;
    margin: 15rpx 0;

    th,
    td {
        border: 1px solid #e6e6e6;
        padding: 16rpx 20rpx;
        font-size: 24rpx;
    }

    th {
        background: #f1f1f1;
        font-weight: 500;
    }
}

.drawer-modal {
    .drawer-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        height: 88rpx;
        padding: 0 30rpx;
        font-weight: 700;
        border-bottom: 1px solid #e6e6e6;

        .title-txt {
            font-size: 28rpx !important;
        }
    }

    .drawer-content {
        padding: 20rpx 30rpx;
        box-sizing: border-box;

        .line {
            display: flex;
            margin-bottom: 15rpx;

            .label {
                width: 140rpx;
                font-weight: 600;
                text-align: right;
            }

            .value {
                flex: 1;
            }
        }

        .explain {
            color: #939ba3;

            uni-view {
                font-size: 24rpx !important;
            }
        }
    }
}
</style>