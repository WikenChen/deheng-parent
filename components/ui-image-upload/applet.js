
import { pathToBase64, base64ToPath } from '@/plugins/image-tools.js';
export default {
	methods: {
		onOpen(tempPath) {
			this.$refs.cropper.init(tempPath);
		},
		async onCropperChange(imageData) {
			const compressImagePath = await this.compressImage(imageData.path);
			const base64URL = await pathToBase64(compressImagePath);
			this.imageURL = base64URL;
			this.base64URL = base64URL;
			this.$refs.cropper.close();
			this.onChange();
		}
	}
}