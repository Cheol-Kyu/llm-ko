// onnxruntime-web 의 wasm 런타임을 static/ort/ 로 복사한다.
// (CDN 없이 같은 서버에서 제공하기 위해: 학교 네트워크에서 외부 CDN이 막혀도 동작)
// ort.bundle 이 실제로 불러오는 jsep 빌드(WebGPU + WASM)만 복사한다.
import { cpSync, mkdirSync, readdirSync } from 'node:fs';

const src = 'node_modules/onnxruntime-web/dist';
const dst = 'static/ort';
mkdirSync(dst, { recursive: true });
for (const f of readdirSync(src)) {
	if (/^ort-wasm-simd-threaded\.jsep\.(wasm|mjs)$/.test(f)) {
		cpSync(`${src}/${f}`, `${dst}/${f}`);
	}
}
console.log('copied onnxruntime-web wasm files to', dst);
