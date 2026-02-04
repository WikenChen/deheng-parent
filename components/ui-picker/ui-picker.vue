<template>
    <picker @change="onChange" :value="selectIndex" :range="range" range-key="text">
        <view v-if="selectValue">{{ selectText }}</view>
        <view class="ui-placeholder" v-else>{{ placeholder }}</view>
        <slot name="arrows"></slot>
    </picker>
</template>

<script>
/**
 * @event {Function} onChange 选择后触发 
 */
export default {
    props: {
        placeholder: {
            type: String,
            default: "请选择"
        },
        mode: {
            type: String,
            default: 'selector'
        },
        range: {
            type: Array,
            default: () => []
        },
        value: [Number, String],
        modelValue: [Number, String]
    },
    data() {
        return {
            selectText: "",
            selectValue: null,
            selectIndex: null
        }
    },
    created() {
        if (!this.value && this.value !== 0) {
            this.format(this.modelValue)
        }
        if (!this.modelValue && this.modelValue !== 0) {
            this.format(this.value)
        }
    },
    watch: {
        value(newVal) {
            this.format(newVal)
        },
        modelValue(newVal) {
            this.format(newVal)
        },
        range(newVal) {
            this.format(this.selectValue)
        }
    },
    methods: {
        format(value) {
            switch (this.mode) {
                case "selector":
                    this.selectValue = value;
                    this.selectText = "";
                    this.selectIndex = this.range.findIndex(v => v.value == value);
                    if (this.selectIndex > -1) {
                        let item = this.range[this.selectIndex];
                        if (item) {
                            this.selectText = item.text;
                            this.selectValue = item.value;
                        }
                    }
                    break;
                case "multiSelector":
                    this.selectText = "";
                    if (typeof value == 'string') {
                        this.selectValue = value.split(",");
                    }
                    break;
            }
        },
        onChange(e) {
            let data = e.detail;
            this.selectIndex = data.value;

            switch (this.mode) {
                case "selector":
                    let item = this.range[this.selectIndex]
                    if (item) {
                        this.selectValue = item.value;
                        this.selectText = item.text;
                        this.$emit("onChange", item);
                    }
                    break;
            }

            // TODO 兼容 vue2
            this.$emit('input', this.selectValue);
            // TODO　兼容　vue3
            this.$emit('update:modelValue', this.selectValue)
        }
    }
}
</script>
