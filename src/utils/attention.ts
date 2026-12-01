/**
 * The ONNX model returns attn_scores: raw Q·Kᵀ for every block/head,
 * flattened as [L, H, T, T]. This re-creates the per-head matrices the
 * visualization reads: raw score, scaled + masked score, softmax.
 */
export const buildAttentionOutputs = (
	scores: ArrayLike<number>,
	T: number,
	layerNum: number,
	headNum: number,
	headDim: number
): ModelData['outputs'] => {
	const scale = Math.sqrt(headDim);
	const outputs: ModelData['outputs'] = {};
	const wrap = (data: number[][]) => ({ data, dims: [T, T], size: T * T });

	for (let l = 0; l < layerNum; l++) {
		for (let h = 0; h < headNum; h++) {
			const offset = (l * headNum + h) * T * T;
			const raw: number[][] = [];
			const masked: number[][] = [];
			const soft: number[][] = [];
			for (let i = 0; i < T; i++) {
				const rawRow: number[] = [];
				const maskedRow: number[] = [];
				for (let j = 0; j < T; j++) {
					const v = scores[offset + i * T + j];
					rawRow.push(v);
					maskedRow.push(j > i ? -Infinity : v / scale);
				}
				const max = Math.max(...maskedRow);
				const exps = maskedRow.map((v) => (v === -Infinity ? 0 : Math.exp(v - max)));
				const sum = exps.reduce((a, b) => a + b, 0);
				raw.push(rawRow);
				masked.push(maskedRow);
				soft.push(exps.map((e) => e / sum));
			}
			const key = `block_${l}_attn_head_${h}`;
			outputs[`${key}_attn`] = wrap(raw);
			outputs[`${key}_attn_masked`] = wrap(masked);
			outputs[`${key}_attn_dropout`] = wrap(soft);
		}
	}
	return outputs;
};
