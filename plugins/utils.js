const utils = {
    /**
     * 获取本周日期范围
     * @param {Date} date 指定日期获取对应日期周范围，默认今天
     * @param {String} format 格式 yyyy-MM-dd HH:mm:ss
     */
    getWeekRange(date = new Date(), format) {
        const time = date.getTime();
        const week = date.getDay();
        const lDay = week;
        const rDay = 6 - week;
        const startTime = time - lDay * 24 * 60 * 60 * 1000;
        const endTime = time + rDay * 24 * 60 * 60 * 1000;
        return {
            start: this.formatDate(new Date(startTime), 'yyyy-MM-dd 00:00:00'),
            end: this.formatDate(new Date(endTime), 'yyyy-MM-dd 23:59:59')
        }
    },

    /**
     * 日期格式化
     * @param {Date} date
     * @param {String} format 格式 yyyy-MM-dd HH:mm:ss
     */
    formatDate(date = new Date(), format = 'yyyy-MM-dd HH:mm:ss') {
        if (!date) return null;
        if (typeof date == 'string') return date;

        let dateObj = {
            'M+': date.getMonth() + 1, // 月份
            'd+': date.getDate(), // 日
            'H+': date.getHours(), // 小时
            'm+': date.getMinutes(), // 分
            's+': date.getSeconds(), // 秒
            'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
            'S': date.getMilliseconds() // 毫秒
        };

        // 年份
        if (/(y+)/.test(format)) {
            let year = date.getFullYear() + '';
            format = format.replace(RegExp.$1, year.substr(4 - RegExp.$1.length));
        }
        for (let key in dateObj) {
            if (new RegExp('(' + key + ')').test(format)) {
                let value = dateObj[key] + '';
                format = format.replace(
                    RegExp.$1, RegExp.$1.length === 1 ? value : ('00' + value).substr('' + value.length)
                );
            }
        }
        return format;
    },

    /**
     * 获取当前时间信息
     */
    getNowInfo() {
        const date = new Date();
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        const weekDay = date.getDay();
        const weeks = ['天', '一', '二', '三', '四', '五', '六'];
        const week = weeks[weekDay];
        const text = `今天${year}年${month}月${day}日 星期${week}`;

        const hours = date.getHours();
        let when = '';
        if (hours >= 18) when = '晚上好！';
        else if (hours > 12) when = '下午好！';
        else when = '早上好';
        return { year, month, day, week, text, when }
    },

    queryURLparams: (url) => {
        let obj = {}
        if (url.indexOf('?') < 0) return obj
        let arr = url.split('?')
        url = arr[1]
        let array = url.split('&')
        for (let i = 0; i < array.length; i++) {
            let arr2 = array[i]
            let arr3 = arr2.split('=')
            obj[arr3[0]] = arr3[1]
        }
        return obj;
    },

    // 防抖
    debounce: function (fn, delay) {
        var delays = delay || 300;
        var timer;
        return function () {
            var th = this;
            var args = arguments;
            if (timer) {
                clearTimeout(timer);
            }
            timer = setTimeout(function () {
                timer = null;
                fn.apply(th, args);
            }, delays);
        };
    },

    // 节流
    throttle: function (func, delay) {
        var timer = null
        var startTime = Date.now()
        return function () {
            var curTime = Date.now()
            var interval = delay - (curTime - startTime)
            var th = this
            var args = arguments
            clearTimeout(timer)
            if (interval <= 0) {
                func.apply(th, args)
                startTime = Date.now()
            } else {
                timer = setTimeout(func, interval)
            }
        }
    },

    // 获取元素数据
    getLabelData(className) {
        return new Promise((resolve, reject) => {
            const query = uni.createSelectorQuery().in(this);
            query.select(className).boundingClientRect(data => {
                if (data) {
                    resolve(data);
                } else {
                    reject(new Error('没有找到元素'));
                }
            }).exec();
        });
    },
    formatTimeToChatStyle(dateStr) {
        if (!dateStr) return ''
        const now = new Date()
        const date = new Date(dateStr)
        const diff = (now - date) / 1000 // 秒差

        if (diff < 60) {
            return '刚刚'
        } else if (diff < 3600) {
            return Math.floor(diff / 60) + '分钟前'
        } else if (diff < 86400) {
            return Math.floor(diff / 3600) + '小时前'
        } else if (diff < 172800) {
            return '昨天'
        } else if (diff < 259200) {
            return '前天'
        } else {
            // 超过3天，显示日期
            const y = date.getFullYear()
            const m = (date.getMonth() + 1).toString().padStart(2, '0')
            const d = date.getDate().toString().padStart(2, '0')
            const h = date.getHours().toString().padStart(2, '0')
            const min = date.getMinutes().toString().padStart(2, '0')
            // 如果同一年只显示 月-日
            if (y === now.getFullYear()) {
                return `${m}-${d} ${h}:${min}`
            } else {
                return `${y}-${m}-${d} ${h}:${min}`
            }
        }
    },

    isAudioExt(t) {
        return ['aac', 'ogg', 'mp3', 'flv', 'wav', 'm4a', 'flac', 'webm'].includes(t.toLowerCase())
    },
    isVedioExt(t) {
        return ['mp4', 'flv', 'rmvb'].includes(t.toLowerCase())
    },
    isImageExt(t) {
        return ['jpg', 'jpeg', 'png'].includes(t.toLowerCase())
    },
    documentExt() {
        return ['.txt', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.pdf']
    },
    isDocumentExt(t) {
        const exts = utils.documentExt().map(el => el.slice(1));
        return exts.includes(t.toLowerCase());
    },

};

export default utils
