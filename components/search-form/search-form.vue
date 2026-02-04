<template>
    <view class="search-wrapper">
        <!-- <view class="search-mask" v-if="isOpen" @tap="toggleOpen" @touchmove="isOpen = false"></view> -->
        <view class="search-header">
            <view class="search-input-wrapper" style="background: #3396ff0d;">
                <uni-icons class="search-input-left" type="search" size="20" @tap="onSearch" />
                <input v-model="formData.keywords" class="search-input" type="text" :placeholder="placeholder" confirm-type="search" @confirm="onSearch">
                <view class="search-input-right" @tap="onSearch">搜索</view>
            </view>
            <view class="flex align-items space-around search-btn" @tap.stop="toggleOpen" v-if="formList.length" style="background: #3396ff0d;padding: 0 12rpx;box-sizing: border-box;">
                筛选
                <uni-icons class="fa" type="arrowup" size="16" v-if="isOpen" />
                <uni-icons class="fa" type="arrowdown" size="16" v-else />
            </view>
        </view>
        <!-- 选择输入框 -->
        <view v-if="isOpen">
            <view class="search-content grid">
                <block v-for="(item, index) in formList" :key="index">
                    <view class="search-item" v-if="item.mode !== 'range'">
                        <block v-if="item.type == 'input'">
                            <input class="search-item-input" v-model="formData[item.key]" type="text" :placeholder="item.placeholder || '请输入'" />
                            <uni-icons class="fa" type="arrowclose" size="16" v-if="formData[item.key]" />
                        </block>
                        <block v-else-if="item.type == 'select'" class="flex align-items">
                            <view @tap.stop="onSelectFocus($event, item)">
                                <input :style="disabled ? 'pointer-events: none' : ''" :disabled="disabled" class="search-item-input select-input" :value="labels[item.key]" type="text" placeholder-style="color: #333;" :placeholder="item.placeholder || '请选择'" />
                            </view>
                            <uni-icons class="search-item-icon" color="#333" type="close" size="16" v-if="formData[item.key]" @click.native.stop="clearData(item)" />
                            <uni-icons class="search-item-icon" color="#333" type="arrowdown" size="16" v-else />
                        </block>
                        <block v-else-if="item.type == 'date'" class="flex align-items">
                            <view @tap.stop="toggleTabData(item)">
                                <input :style="disabled ? 'pointer-events: none' : ''" :disabled="disabled" class="search-item-input select-input" type="text" placeholder-style="color: #333;" :placeholder="item.placeholder || '请选择'" v-model="formData[item.key]" />
                            </view>
                            <uni-icons class="search-item-icon" color="#333" type="close" size="16" v-if="formData[item.key]" @click.native.stop="clearData(item)" />
                            <uni-icons class="search-item-icon" color="#333" type="arrowdown" size="16" v-else />
                        </block>
                    </view>
                </block>
            </view>
            <view class="search-content">
                <block v-for="(item, index) in formList" :key="index">
                    <view class="search-item" v-if="item.mode === 'range'">
                        <block v-if="item.type == 'date'" class="flex align-items">
                            <view @tap.stop="toggleTabData(item)">
                                <input :style="disabled ? 'pointer-events: none' : ''" :disabled="disabled" class="search-item-input select-input" type="text" placeholder-style="color: #333;" :placeholder="item.placeholder || '请选择'" v-model="formData[item.key]" />
                            </view>
                            <uni-icons class="search-item-icon" color="#333" type="close" size="16" v-if="formData[item.key]" @click.native.stop="clearData(item)" />
                            <uni-icons class="search-item-icon" color="#333" type="arrowdown" size="16" v-else />
                        </block>
                    </view>
                </block>
            </view>
        </view>
        <!-- 选择弹窗 -->
        <block v-for="(item, index) in formList" :key="index">
            <select-dialog v-if="item.type == 'select'" :ref="item.key" :range="item.data" v-model="formData[item.key]" :title="item.placeholder" :minWidth="item.minWidth" :multiple="item.multiple" @on-change="(val) => onDialogSubmit(item, val)">
            </select-dialog>
        </block>
        <!-- 悬浮菜单 -->
        <fixed-menu v-if="menus.length" :menus="menus" />
        <w-picker :mode="row_date ? row_date.mode : 'date'" startYear="2000" endYear="2099" :defaultVal="[0, 1, 3]" :current="true" @confirm="onConfirm" ref="date" themeColor="#f00"></w-picker>
    </view>
</template>

<script>
import http from '@/plugins/http.js';
export default {
    props: {
        value: {
            type: Object,
            default: () => { }
        },

        placeholder: {
            type: String,
            default: '请输入关键字搜索'
        },

        menus: {
            type: Array,
            default: () => []
        },

        types: {
            type: Array,
            // 'semester', 'grade', 'class'
            default: () => []
        },

        datas: {
            type: Array,
            default: () => []
        }
    },

    data() {
        return {
            isOpen: false,
            isAdmin: true,
            adminKeys: ['grade_id', 'class_id'],

            row_date: null,

            formData: {},
            labels: {},

            formList: [],
            // 默认的筛选类型，通过props的types设置是否显示
            formTypes: {
                // 学期
                semester: {
                    placeholder: '请选择学期',
                    type: 'select',
                    key: 'semester_id',
                    dataValueKey: 'id',
                    dataLabelKey: 'name',
                    defaultData: [],
                    data: [],
                    url: '/parent/school/semester/lists',
                    minWidth: '33%',
                },
                // 年级
                grade: {
                    placeholder: '请选择年级',
                    type: 'select',
                    key: 'grade_id',
                    dataValueKey: 'id',
                    dataLabelKey: 'name',
                    defaultData: [],
                    data: [],
                    url: '/parent/school/grade/lists',
                    minWidth: '33%',
                },
                // 班级
                class: {
                    placeholder: '请选择班级',
                    type: 'select',
                    key: 'class_id',
                    parentKey: 'grade_id',
                    dataValueKey: 'id',
                    dataLabelKey: 'name',
                    defaultData: [],
                    data: [],
                    url: '/parent/school/classes/grade_linkage_lists',
                    minWidth: '33%',
                }
            },
            disabled: true
        }
    },
    watch: {
        value: {
            handler(n) {
                this.setFormData(n);
            },
            deep: true,
        },
    },

    mounted() {
        // 0普通人员 1科任老师 2班主任 3管理人员
        const company = this.$store.state.company || {};
        const userTypes = (company.user_type || '').split(",");
        this.isAdmin = userTypes.includes("3") || (Number(company.is_admin) === 1);
        this.init();
    },

    methods: {
        async init() {
            this.setFormList();
            this.initFormData();
            await this.setFormListData();
            this.setFormData(this.value);
        },

        toggleOpen() {
            this.isOpen = !this.isOpen;
            this.$emit('isOpen', !this.isOpen)
        },

        copyObj(obj) {
            return JSON.parse(JSON.stringify(obj));
        },

        initFormData() {
            this.formList.forEach(elm => {
                this.formData[elm.key] = '';
                this.labels[elm.key] = '';
            });
        },

        // 设置formData的值
        setFormData(value) {
            this.formData = Object.assign(this.formData, {
                ...value
            });
            this.setLabels();
        },

        // 设置展示的值
        setLabels() {
            this.formList.forEach(elm => {
                //多选，且传给后台的数据是字符串
                if (elm.multiple && elm.searchType === 'string') {
                    if (this.formData[elm.key].length) {
                        let keys = [];
                        this.formData[elm.key].forEach(el => {
                            keys.push(elm.data.find(v => v.value === el).label)
                        })
                        this.labels[elm.key] = keys.join();
                    } else {
                        this.labels[elm.key] = "";
                        this.formData[elm.searchkey] = "";
                    }
                } else {
                    let data = elm.data.find(v => v.value === this.formData[elm.key]);
                    if (data) {
                        this.labels[elm.key] = data.label;
                    } else {
                        this.labels[elm.key] = '';
                        // elm.key1 && (this.formData[elm.key1] = "");
                        // elm.key2 && (this.formData[elm.key2] = "");
                    }
                }
                this.$forceUpdate();
            });
        },

        // 初始化formList
        setFormList() {
            let formList = [];

            for (let i = 0; i < this.types.length; i++) {
                let elm = this.formTypes[this.types[i]];
                formList.push(this.copyObj(elm));
            }

            for (let i = 0; i < this.datas.length; i++) {
                let elm = this.datas[i];
                formList.push(this.copyObj(elm))
            }

            // 管理员可以查看所有筛选框，非管理员不能看到指定的筛选框
            this.formList = formList.filter(elm => {
                if (this.isAdmin) return true;
                let index = this.adminKeys.indexOf(elm.key);
                return index < 0;
            });
        },

        // 初始化下拉列表数据
        async setFormListData() {
            for (let i = 0; i < this.formList.length; i++) {
                let elm = this.formList[i];
                // 没有数据，且没有父级且有url的，直接获取数据
                if (elm.url && !elm.parentKey && elm.data.length == 0) {
                    elm.data = await this.getData(elm, {})
                }
            }
        },

        // 打开下拉列表
        onSelectFocus(e, data) {
            e.stopPropagation()
            this.$refs[data.key][0].onOpen();
        },

        // 根据parentKey获取子级数据
        getChildren(parentKey) {
            for (let i = 0; i < this.formList.length; i++) {
                let elm = this.formList[i];
                if (elm.parentKey == parentKey) return elm;
            }
            return null;
        },

        // 确定选择
        async onDialogSubmit(selectData, val) {
            this.formData[selectData.key] = val;
            this.setLabels();
            // 获取子级
            let children = this.getChildren(selectData.key);
            // 如果有子级，先清空子级数据，然后获取子级数据
            if (children) {
                this.formData[children.key] = '';
                this.labels[children.key] = '';
                // 如果有url，则获取子级数据，而且不操作父组件on-change事件
                if (children && children.url) {
                    let params = {};
                    // 设置子级请求参数，根据parentKey从formData中拿到对应的数据
                    params[children.parentKey] = this.formData[children.parentKey] || '';
                    children.data = await this.getData(children, params);
                }
            }

            this.onSearch();
        },

        // 清除数据
        clearData(data) {
            // 清除当前点击清除按钮的筛选框对应的数据
            this.formData[data.key] = '';
            if (data.key1 && data.key2) {
                this.formData[data.key1] = '';
                this.formData[data.key2] = '';
            }
            // 判断是否有子级，有则需要清除子级数据
            let children = this.getChildren(data.key);
            if (children) {
                this.formData[children.key] = '';
                this.labels[children.key] = '';
                children.data = [];
            }
            this.setLabels();
            this.onSearch();
        },

        // 获取数据
        async getData(data, params) {
            return new Promise((resolve, reject) => {
                params.user_type = 2
                http.post(data.url, params).then(res => {
                    let formListData = res.data.data;
                    if (res.data.code == 1) {
                        formListData = formListData.map(elm => {
                            elm.label = elm[data.dataLabelKey || 'name'];
                            elm.value = elm[data.dataValueKey || 'id'];
                            return elm;
                        });
                        resolve([...(data.defaultData || []), ...formListData]);
                    } else {
                        reject([]);
                    }
                }).catch(err => {
                    reject([]);
                });
            });
        },

        onSearch() {
            this.formList.forEach(el => {
                if (el.multiple && el.searchType === 'string' && this.formData[el.key]) {
                    this.formData[el.searchkey] = this.formData[el.key].join()
                }
            })
            this.$emit('input', this.formData);
            this.$emit('on-change', this.formData);
        },


        toggleTabData(row_date) {
            this.row_date = row_date;
            this.$refs.date.show();
        },
        onConfirm(val) {
            if (this.row_date.mode === 'range') {
                this.formData[this.row_date.key1] = val.from;
                this.formData[this.row_date.key2] = val.to;
            }

            this.formData[this.row_date.key] = val.result;
            this.$forceUpdate();
            this.onSearch();
        },
    }
}
</script>

<style lang="scss" scoped>
.search-wrapper {
    position: relative;
    margin-left: 3vw;
    width: 94vw;
}

.search-mask {
    position: fixed;
    z-index: 20;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
}

.search-header {
    position: relative;
    z-index: 40;
    display: flex;
    align-items: center;
    // flex: 1;
    // padding: 20rpx;
    // background: #287FF9;
}

$height: 56rpx;

.search-input {
    font-size: 24rpx;
    flex-grow: 1;
    color: #333;

    &-wrapper {
        display: flex;
        align-items: center;
        background-color: white;
        height: $height;
        border-radius: $height;
        flex-grow: 1;
    }

    &-left,
    &-right {
        width: 60rpx;
        text-align: center;
        height: $height;
        line-height: $height;
        color: #aaa;
        flex-shrink: 0;
        font-size: 24rpx;

        .fa {
            font-size: 30rpx;
        }
    }

    &-right {
        width: 100rpx;
    }
}

.search-btn {
    width: 130rpx;
    height: $height;
    line-height: $height;
    border-radius: $height;
    background-color: white;
    text-align: center;
    margin: 0;
    margin-left: 10rpx;
    color: #666;
    font-size: 24rpx;

    .fa {
        margin-left: 10rpx;
        font-size: 20rpx;
    }
}

.grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-row-gap: 20rpx;
    grid-column-gap: 20rpx;
}

.search-content {
    width: 100%;
    margin-top: 20rpx;

}

.search-item {
    width: 100%;
    box-sizing: border-box;
    position: relative;

    &-input {
        padding: 5rpx 20rpx;
        border-radius: 50rpx;
        font-size: 24rpx;
        background: #3396ff0d;
        color: #333 !important;
        box-sizing: content-box;
    }

    &-icon {
        position: absolute;
        right: 30rpx;
        top: 50%;
        text-align: center;
        transform: translateY(-50%);
        z-index: 25;
    }
}
</style>
