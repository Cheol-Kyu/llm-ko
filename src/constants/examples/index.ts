import { buildAttentionOutputs } from '~/utils/attention';
import { computeProbabilities } from '~/utils/sampling';
import raw0 from './ex0.json';
import raw1 from './ex1.json';
import raw2 from './ex2.json';
import raw3 from './ex3.json';
import raw4 from './ex4.json';

// 모델을 내려받기 전에도 바로 볼 수 있도록 미리 계산해 둔 예시 결과
// (model/make_examples.py 로 생성)
type RawExample = {
	prompt: string;
	tokens: string[];
	tokenIds: number[];
	vocabSize: number;
	layerNum: number;
	headNum: number;
	headDim: number;
	topLogits: [number, number][];
	topTokens: string[]; // decoded strings of the first 50 entries of topLogits
	scores: number[];
};

const expand = (r: RawExample) => {
	const logits = new Array(r.vocabSize).fill(-1e4);
	r.topLogits.forEach(([id, logit]) => (logits[id] = logit));
	const names = new Map(r.topTokens.map((t, i) => [r.topLogits[i][0], t]));
	// store 의 기본값(온도 0.8, top-k 5)으로 첫 화면의 확률을 미리 계산
	const { probabilities, sampled } = computeProbabilities({
		decode: (id) => names.get(id) ?? `<${id}>`,
		logits,
		sampling: { type: 'top-k', value: 5 },
		temperature: 0.8
	});
	return {
		prompt: r.prompt,
		tokens: r.tokens,
		tokenIds: r.tokenIds,
		logits,
		outputs: buildAttentionOutputs(r.scores, r.tokenIds.length, r.layerNum, r.headNum, r.headDim),
		probabilities,
		sampled
	};
};

export const ex0 = expand(raw0 as RawExample);
export const ex1 = expand(raw1 as RawExample);
export const ex2 = expand(raw2 as RawExample);
export const ex3 = expand(raw3 as RawExample);
export const ex4 = expand(raw4 as RawExample);
