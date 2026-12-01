import { get } from 'svelte/store';
import {
	expandedBlock,
	weightPopover,
	isBoundingBoxActive,
	textbookCurrentPageId,
	isExpandOrCollapseRunning,
	isFetchingModel,
	userId
} from '~/store';
import {
	highlightElements,
	removeHighlightFromElements,
	applyTransformerBoundingHeight,
	resetElementsHeight,
	highlightAttentionPath,
	removeAttentionPathHighlight,
	removeFingerFromElements
} from '~/utils/textbook';
import { drawResidualLine } from './animation';

export interface TextbookPage {
	id: string;
	title: string;
	content?: string;
	component?: any;
	timeoutId?: number;
	on: () => void;
	out: () => void;
	complete?: () => void;
}

const { drawLine, removeLine } = drawResidualLine();

export const textPages: TextbookPage[] = [
	{
		id: 'what-is-transformer',
		title: '대규모 언어 모델(LLM)이란?',
		content: `<p>Chat GPT, Gemini 같은 생성형 AI에는 <strong>대규모 언어 모델(LLM)</strong>이 활용돼요. LLM은 엄청난 양의 텍스트를 학습해서, 문장 다음에 올 말을 예측해요.</p><p>이 화면에서는 한국어 LLM <strong>Polyglot-Ko</strong>가 <strong>내 컴퓨터 안에서 직접</strong> 작동하는 모습을 볼 수 있어요.</p>`,
		on: () => {},
		out: () => {}
	},

	{
		id: 'how-transformers-work',
		title: '다음 토큰 예측',
		content: `<p>LLM이 하는 일은 딱 하나예요.</p>
	<blockquote class="question">
		"지금까지의 문장 다음에 올 토큰은 무엇일까?"
	</blockquote>
	<p><strong>예시 문장</strong>을 고르거나 직접 입력한 뒤 <strong>생성하기</strong>를 눌러 보세요. 예: “달면 삼키고 쓰면” → ?</p>`,
		on: () => {
			highlightElements(['.input-form']);
			if (get(isFetchingModel)) {
				highlightElements(['.input-form .select-button']);
			} else {
				highlightElements(['.input-form .generate-button']);
			}
		},
		out: () => {
			removeHighlightFromElements([
				'.input-form',
				'.input-form .select-button',
				'.input-form .generate-button'
			]);
		},
		complete: () => {
			removeFingerFromElements(['.input-form .select-button', '.input-form .generate-button']);
			if (get(textbookCurrentPageId) === 'how-transformers-work') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'how-transformers-work'
				});
			}
		}
	},

	{
		id: 'token-embedding',
		title: '① 토큰화',
		content: `<p>문장을 <strong>토큰</strong>이라는 작은 단위로 나눠요. 토큰마다 번호(<strong>토큰 ID</strong>)가 붙어요.</p><p>토큰은 단어와 꼭 같지 않아요. 예: “하충어빙” → 하 / 충 / 어 / 빙</p>`,
		on: function () {
			const selectors = [
				'.token-column .column.token-string',
				'.token-column .column.token-embedding'
			];
			if (get(expandedBlock).id !== 'embedding') {
				expandedBlock.set({ id: 'embedding' });
				this.timeoutId = setTimeout(() => {
					highlightElements(selectors);
				}, 500);
			} else {
				highlightElements(selectors);
			}
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			const selectors = [
				'.token-column .column.token-string',
				'.token-column .column.token-embedding'
			];
			removeHighlightFromElements(selectors);
			if (get(textbookCurrentPageId) !== 'embedding') expandedBlock.set({ id: null });
		}
	},

	{
		id: 'embedding',
		title: '② 임베딩',
		content: `<p>각 토큰을 숫자 여러 개로 된 <strong>벡터</strong>로 바꿔요. 이것을 <strong>임베딩</strong>이라고 해요.</p><p>화면의 회색 막대 하나가 벡터 하나예요. <strong>임베딩</strong> 제목을 누르면 토큰과 토큰 ID를 볼 수 있어요.</p>`,
		on: () => {
			highlightElements(['.step.embedding .title']);
		},
		out: () => {
			removeHighlightFromElements(['.step.embedding .title']);
		},
		complete: () => {
			removeFingerFromElements(['.step.embedding .title']);
			if (get(textbookCurrentPageId) === 'embedding') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'embedding'
				});
			}
		}
	},

	{
		id: 'self-attention',
		title: '③ 셀프어텐션',
		content: `<p>“용호는 새 컴퓨터를 샀다. 집에 들어와 <strong>그것을</strong>”에서 ‘그것’이 무엇인지 알려면 ‘컴퓨터’를 함께 봐야 해요.</p><p><strong>셀프어텐션</strong>은 토큰끼리 얼마나 관련 있는지 계산해 문맥을 반영해요. 진한 칸일수록 관련이 커요.</p><p>👉 위 예시를 고르고 <strong>블록 14 · 헤드 4</strong>로 가 보세요.</p>`,
		on: () => {
			highlightAttentionPath();
			highlightElements(['.attention-matrix.attention-result']);
		},
		out: () => {
			removeAttentionPathHighlight();
			removeHighlightFromElements(['.attention-matrix.attention-result']);
		}
	},

	{
		id: 'output-probabilities',
		title: '④ 다음 토큰의 확률',
		content: `<p>모델은 다음에 올 <strong>후보 토큰마다 확률</strong>을 계산해요.</p><p>확률이 가장 높은 토큰을 항상 고르는 것은 아니에요. 확률에 따라 하나를 뽑아요.</p>`,
		on: () => {
			highlightElements(['.step.softmax .title']);
		},
		out: () => {
			removeHighlightFromElements(['.step.softmax .title']);
		},
		complete: () => {
			removeFingerFromElements(['.step.softmax .title']);
			if (get(textbookCurrentPageId) === 'output-probabilities') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'output-probabilities'
				});
			}
		}
	},

	{
		id: 'temperature',
		title: '온도',
		content: `<p><strong>온도</strong>는 확률을 조절하는 값이에요.</p><ul><li>온도가 <strong>낮으면</strong> → 확률이 높은 토큰에 집중</li><li>온도가 <strong>높으면</strong> → 여러 토큰이 골고루 뽑힐 수 있음</li></ul><p>위쪽 <strong>온도</strong> 슬라이더를 움직여 보세요.</p>`,
		on: function () {
			if (get(expandedBlock).id !== 'softmax') {
				expandedBlock.set({ id: 'softmax' });
				this.timeoutId = setTimeout(() => {
					highlightElements([
						'.formula-step.scaled',
						'.title-box.scaled',
						'.content-box.scaled',
						'.temperature-input'
					]);
				}, 500);
			} else {
				highlightElements([
					'.formula-step.scaled',
					'.title-box.scaled',
					'.content-box.scaled',
					'.temperature-input'
				]);
			}
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements([
				'.formula-step.scaled',
				'.title-box.scaled',
				'.temperature-input',
				'.content-box.scaled'
			]);
			if (!['temperature', 'sampling'].includes(get(textbookCurrentPageId)))
				expandedBlock.set({ id: null });
		},
		complete: () => {
			removeFingerFromElements(['.temperature-input']);
			if (get(textbookCurrentPageId) === 'temperature') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'temperature'
				});
			}
		}
	},

	{
		id: 'sampling',
		title: '샘플링',
		content: `<p><strong>샘플링</strong>은 후보 토큰의 확률에 따라 하나를 뽑는 것이에요.</p><p>여기서는 확률이 높은 <strong>상위 k개</strong> 후보 중에서 뽑아요. k가 1이면 항상 1등만 골라요.</p>`,
		on: function () {
			if (get(expandedBlock).id !== 'softmax') {
				expandedBlock.set({ id: 'softmax' });
				this.timeoutId = setTimeout(() => {
					highlightElements([
						'.formula-step.sampling',
						'.title-box.sampling',
						'.sampling-input',
						'.content-box.sampling'
					]);
				}, 500);
			} else {
				highlightElements([
					'.formula-step.sampling',
					'.title-box.sampling',
					'.sampling-input',
					'.content-box.sampling'
				]);
			}
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements([
				'.formula-step.sampling',
				'.title-box.sampling',
				'.sampling-input',
				'.content-box.sampling'
			]);
			if (!['temperature', 'sampling'].includes(get(textbookCurrentPageId)))
				expandedBlock.set({ id: null });
		},
		complete: () => {
			removeFingerFromElements(['.sampling-input']);
			if (get(textbookCurrentPageId) === 'sampling') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'sampling'
				});
			}
		}
	},

	{
		id: 'autoregressive',
		title: '문장이 만들어지는 과정',
		content: `<p>뽑힌 토큰을 문장 뒤에 붙이고, 다시 다음 토큰을 예측해요. 이것을 반복해 문장을 만들어요(<strong>자기회귀적 생성</strong>).</p><p><strong>생성하기</strong>를 여러 번 눌러 보세요.</p>`,
		on: () => {
			highlightElements(['.input-form .generate-button']);
		},
		out: () => {
			removeHighlightFromElements(['.input-form .generate-button']);
		}
	}
];
