<template>
	<canvas class="traffic-circle" :id="canvasId" :canvas-id="canvasId"></canvas>
</template>

<script>
	export default {
		props: {
			canvasId: {
				type: String,
				default: 'trafficCircle'
			},
			value: {
				type: [Number, String],
				default: 0
			},
			maxValue: {
				type: [Number, String],
				default: 100
			},
			lineWidth: {
				type: [Number, String],
				default: 6
			},
			textColor: {
				type: String,
				default: '#00C086'
			},
			frontColor: {
				type: String,
				default: '#00C086'
			},
			bgColor: {
				type: String,
				default: '#EDFBF6'
			},
			fontSize: {
				type: [Number, String],
				default: 20
			},
			unit: {
				type: String,
				default: ''
			},
			// ms
			dulation: {
				type: Number,
				default: 1000
			}
		},

		data() {
			let offest = Math.PI / 4 * 3;
			let startAngle = Math.PI * 0 + offest;
			let endAngle = (Math.PI / 180) * 360 / 4 * 3 + offest;

			return {
				context: null,
				canvasWidth: 0,
				canvasHeight: 0,

				startAngle,
				endAngle,
				radius: 0,
				radiuX: 0,
				radiuY: 0,

				_value: 0,
				step: 1,
				timer: null
			}
		},

		watch: {
			value(to) {
				this.init();
				if (this.context) this.startAnimation(0);
				else this.getCanvasInfo();
			}
		},

		mounted() {
			this.init();
			this.getCanvasInfo();
			clearTimeout(this.timer)
			this.timer = null
		},
		destroyed() {
			clearTimeout(this.timer)
			this.timer = null
		},
		methods: {

			init() {
				this._value = this.value;
				this.step = this.value / this.dulation * 16.67;
			},

			getCanvasInfo() {
				// uni.showLoading();
				const query = uni.createSelectorQuery().in(this);
				query.select(`#${this.canvasId}`).fields({
					node: true,
					size: true,
					dataset: true,
					rect: true,
					scrollOffset: true
				}).exec(data => {
					data = data[0];
					this.canvasWidth = parseInt(data.width);
					this.canvasHeight = parseInt(data.height);
					this.radiuX = this.canvasWidth / 2;
					this.radiuY = this.canvasHeight / 2;
					this.radius = (this.canvasWidth < this.canvasHeight ? this.canvasWidth / 2 : this
						.canvasHeight / 2) - this.lineWidth / 2;
					this.initCanvas();
				});
			},

			initCanvas() {
				this.context = uni.createCanvasContext(this.canvasId, this);
				this.startAnimation(0);
			},

			startAnimation() {
				clearTimeout(this.timer);
				if (this.context) this.animation(0);
			},

			animation(value) {
				this.context.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
				this.drawBackground();
				this.drawText(value);
				this.drawCircle(value);
				this.context.draw();
				this.timer = setTimeout(() => {
					if (value == this.value) return;
					if (!this.value && this.value !== 0) return
					value += this.step;
					console.log('this.value', this.value);
					console.log('value', value);

					if (value > this.value) value = this.value;

					this.animation(value);
				}, 16.67);
			},

			drawBackground() {
				this.context.beginPath();
				this.context.setLineWidth(this.lineWidth);
				this.context.setLineCap('round');
				this.context.setStrokeStyle(this.bgColor);
				this.context.arc(this.radiuX, this.radiuY, this.radius, this.startAngle, this.endAngle, false);
				this.context.stroke();

				this.context.beginPath();
				this.context.setFillStyle(this.bgColor);
				this.context.arc(this.radiuX, this.radiuY, this.radius - this.lineWidth / 2 * 3, 0, 2 * Math.PI);
				this.context.fill();
			},

			drawText(value) {
				let showValue = value.toFixed(0);
				if (this.unit == '%') {
					showValue = (value / this.maxValue * 100).toFixed(1);
				}
				this.context.beginPath();
				this.context.setFillStyle(this.textColor);
				this.context.setFontSize(this.fontSize);
				this.context.setTextAlign('center');
				this.context.fillText(showValue + '' + this.unit, this.radiuX, this.radiuY + this.fontSize / 6 * 2);
				this.context.fill();
			},

			drawCircle(value) {
				if (value == 0) return;
				this.context.beginPath();
				this.context.setLineWidth(this.lineWidth);
				this.context.setLineCap('round');
				this.context.setStrokeStyle(this.frontColor);
				let endAngle = this.startAngle + value / this.maxValue * (this.endAngle - this.startAngle);
				this.context.arc(this.canvasWidth / 2, this.canvasHeight / 2, this.radius, this.startAngle, endAngle,
					false);
				this.context.stroke();
			}
		}
	}
</script>

<style>
	.traffic-circle {
		width: 100%;
		height: 100%;
	}
</style>
