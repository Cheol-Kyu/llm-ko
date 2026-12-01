import { PreTrainedTokenizer } from '@xenova/transformers';
import * as ort from 'onnxruntime-web';
import {
	modelData,
	tokens,
	tokenIds,
	isModelRunning,
	predictedToken,
	modelSession,
	modelMetaMap
} from '~/store';
import { get } from 'svelte/store';
import { reshapeArray } from './array';
import { showFlowAnimation } from './animation';
import { buildAttentionOutputs } from './attention';
import { computeProbabilities } from './sampling';

export const fakeRunWithCachedData = async ({
	cachedData,
	tokenizer,
	temperature,
	sampling
}: {
	cachedData: any;
	tokenizer: PreTrainedTokenizer;
	temperature: number;
	sampling: Sampling;
}) => {
	isModelRunning.set(true);

	modelData.set(cachedData);
	tokens.set(cachedData.tokens);
	tokenIds.set(cachedData.tokenIds);

	setTimeout(async () => {
		await showFlowAnimation(cachedData.tokens.length, true);
		adjustTemperature({
			tokenizer,
			logits: cachedData.logits,
			temperature,
			sampling
		});
		isModelRunning.set(false);
	}, 0);
};

export const runModel = async ({
	tokenizer,
	input,
	temperature,
	sampling
}: {
	tokenizer: PreTrainedTokenizer;
	input: string;
	temperature: number;
	sampling: Sampling;
}) => {
	isModelRunning.set(true);

	const { token_ids, input_tokens } = await getTokenization(tokenizer, input === '' ? ' ' : input);

	let isOneTokenAdded: boolean;
	tokens.set(input_tokens);
	tokenIds.update((prev) => {
		isOneTokenAdded =
			prev.length === token_ids.length - 1 && prev.every((id, idx) => id === token_ids[idx]);
		return token_ids;
	});

	const { logits, outputs } = await getData(token_ids);

	const { probabilities, sampled } = getProbabilities({ tokenizer, logits, sampling, temperature });

	modelData.set({ logits, outputs, probabilities, sampled });

	// To ensure the animation starts after all elements have been rendered
	setTimeout(async () => {
		await showFlowAnimation(input_tokens.length, isOneTokenAdded);

		predictedToken.set(sampled);
		// setPredictedTokenForAnimation(probabilities, sampled, sampling);

		isModelRunning.set(false);
	}, 0);
};

const setPredictedTokenForAnimation = (probabilities, sampled, sampling) => {
	let delay = 10;
	let topK = probabilities.slice(0, sampling.value);
	let animationTokens = [...topK, ...topK.slice(sampled.rank).reverse()];

	for (let i = 0; i < animationTokens.length; i++) {
		setTimeout(() => {
			predictedToken.set(animationTokens[i]);
		}, i * delay);
	}
};

export const adjustTemperature = async ({
	tokenizer,
	logits,
	temperature,
	sampling
}: {
	tokenizer: PreTrainedTokenizer;
	logits: number[];
	temperature: number;
	sampling: Sampling;
}) => {
	const { probabilities, sampled } = getProbabilities({ tokenizer, logits, sampling, temperature });

	modelData.update((d) => ({ ...d, probabilities, sampled }));

	predictedToken.set(sampled);
	// setPredictedTokenForAnimation(probabilities, sampled, sampling);
};

export const getTokenization = async (tokenizer: PreTrainedTokenizer, input: string) => {
	const token_ids = tokenizer.encode(input);
	const input_tokens = token_ids.map((id) => decodeToken(tokenizer, id));

	return {
		token_ids,
		input_tokens
	};
};

export const getData = async (token_ids: number[]) => {
	try {
		const session = get(modelSession);
		if (!session) {
			throw new Error('Model session is not initialized.');
		}
		const inputTensor = new ort.Tensor(
			'int64',
			BigInt64Array.from(token_ids.map((d) => BigInt(d))),
			[1, token_ids.length]
		);
		const results = await session.run({ input: inputTensor }, ['logits', 'attn_scores']);

		const logits = Array.from(results['logits'].data as Float32Array);
		const { layer_num, attention_head_num, dimension } = modelMetaMap['polyglot-ko-1.3b'];
		const outputs = buildAttentionOutputs(
			results['attn_scores'].data as Float32Array,
			token_ids.length,
			layer_num,
			attention_head_num,
			dimension / attention_head_num
		);

		return { logits, outputs };
	} catch (error) {
		console.error('Error during inference:', error.message);
		throw error;
	}
};

export const getProbabilities = ({
	tokenizer,
	logits,
	sampling = { type: 'top-k', value: 10 },
	temperature = 1
}: {
	tokenizer: PreTrainedTokenizer;
	logits: number[];
	sampling: Sampling;
	temperature: number;
}) =>
	computeProbabilities({
		decode: (id) => decodeToken(tokenizer, id),
		logits,
		sampling,
		temperature
	});

// 한 토큰만 디코딩하면 한글 글자가 바이트 단위로 잘려 '�'가 될 수 있다.
export const decodeToken = (tokenizer: PreTrainedTokenizer, id: number): string => {
	const text = tokenizer.decode([id]);
	return text.includes('\uFFFD') ? `<${id}>` : text;
};
