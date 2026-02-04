
import { pathToBase64, base64ToPath } from '@/plugins/image-tools.js';
export default {
	methods: {
		onOpen(tempPath) {
			this.onCropperChange(tempPath);
		},
		async onCropperChange(tempPath) {
			const compressImagePath = await this.compressImage(tempPath);
			const base64URL = await pathToBase64(compressImagePath);
			this.imageURL = base64URL;
			this.base64URL = base64URL;
			this.onChange();
		}
	}
}