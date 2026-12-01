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
		title: '트랜스포머란?',
		content: `<p>Chat GPT, Gemini 같은 생성형 AI에는 <strong>대규모 언어 모델(LLM)</strong>이 활용돼요. 엄청난 양의 텍스트를 학습한 LLM은 번역, 요약, 질의응답 같은 여러 자연어처리 과제를 하나의 모델로 수행할 수 있어요.</p><p>많은 LLM은 <strong>트랜스포머(Transformer)</strong> 구조를 사용해요. 이 화면에서는 한국어 LLM인 <strong>Polyglot-Ko 1.3B</strong>(매개변수 약 13억 개)를 4비트로 압축해 <strong>내 컴퓨터의 브라우저 안에서 직접</strong> 실행해요. 외부 AI 서버에 문장을 보내지 않아요.</p>`,
		on: () => {},
		out: () => {}
	},
	{
		id: 'how-transformers-work',
		title: 'LLM은 어떻게 문장을 만들까?',
		content: `<p>LLM은 한 번에 문장 전체를 만들지 않아요. 매번 이렇게 묻고 답하는 과정을 반복해요.</p>
	<blockquote class="question">
		"지금까지의 문장 다음에 올 토큰은 무엇일까?"
	</blockquote>
	<p>예를 들어 <strong>“달면 삼키고 쓰면”</strong> 다음에는 무엇이 올까요? 문장을 직접 입력하거나 <strong>예시 문장</strong>을 고른 뒤 <strong>생성하기</strong>를 눌러 보세요. 모델을 내려받는 중이라면 먼저 예시 문장으로 살펴볼 수 있어요.</p>`,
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
		id: 'transformer-architecture',
		title: '트랜스포머의 구조',
		content: `<p>화면은 왼쪽에서 오른쪽으로 세 단계로 이루어져 있어요.</p><div class="numbered-list"><div class="numbered-item"><span class="number-circle">1</span><div class="item-content"><strong>임베딩</strong>: 문장을 토큰으로 나누고(토큰화), 각 토큰을 숫자 벡터로 바꿔요.</div></div><div class="numbered-item"><span class="number-circle">2</span><div class="item-content"><strong>트랜스포머 블록</strong>: 셀프어텐션으로 토큰 사이의 관계(문맥)를 반영하고, MLP로 정보를 다듬어요.</div></div><div class="numbered-item"><span class="number-circle">3</span><div class="item-content"><strong>다음 토큰 확률</strong>: 다음에 올 후보 토큰마다 확률을 계산해요.</div></div></div>`,
		on: () => {
			const selectors = [
				'.step.embedding',
				'.step.softmax',
				'.transformer-bounding',
				'.transformer-bounding-title'
			];
			highlightElements(selectors);
			applyTransformerBoundingHeight(['.softmax-bounding', '.embedding-bounding']);
		},
		out: () => {
			const selectors = [
				'.step.embedding',
				'.step.softmax',
				'.transformer-bounding',
				'.transformer-bounding-title'
			];
			removeHighlightFromElements(selectors);
			resetElementsHeight(['.softmax-bounding', '.embedding-bounding']);
		}
	},
	{
		id: 'embedding',
		title: '임베딩(Embedding)',
		content: `<p>컴퓨터는 글자를 그대로 계산할 수 없어요. 그래서 먼저 문장을 작은 단위인 <strong>토큰</strong>으로 나누고, 각 토큰을 숫자 목록인 <strong>벡터</strong>로 바꿔요. 토큰이나 문장 등의 언어 정보를 다차원 벡터로 표현하는 방법을 <strong>임베딩</strong>이라고 해요.</p><p>이 화면에서 벡터는 세로로 긴 사각형으로 그려져요. 사각형에 마우스를 올리면 벡터의 크기(숫자 개수)를 볼 수 있어요. <strong>임베딩</strong> 제목을 누르면 자세히 펼쳐져요.</p>`,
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
		id: 'token-embedding',
		title: '토큰화와 토큰 ID',
		content: `<p><strong>토큰화</strong>는 문장을 토큰으로 나누는 과정이에요. Polyglot-Ko는 <strong>BPE</strong> 방식의 서브워드 토큰화를 사용해서, 자주 함께 나오는 글자 조합을 하나의 토큰으로 묶어요. 그래서 토큰의 경계가 단어·어근·조사의 경계와 꼭 같지는 않아요. (예: “하충어빙” → 하 / 충 / 어 / 빙)</p><p>각 토큰에는 <strong>토큰 ID</strong>라는 번호가 붙어요(어휘 사전 30,080개). 숫자의 크기 자체에는 의미가 없어요. 모델은 이 번호로 표에서 <strong>2,048개의 숫자로 된 벡터</strong>를 찾아와요. 이 표의 값은 학습을 통해 정해졌어요.</p>`,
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
			if (get(textbookCurrentPageId) !== 'positional-encoding') expandedBlock.set({ id: null });
		}
	},
	{
		id: 'positional-encoding',
		title: '위치 정보',
		content: `<p>“용호가 소설책을 빌렸다”와 “소설책이 용호를 빌렸다”처럼 같은 토큰이라도 <strong>순서</strong>가 바뀌면 뜻이 달라져요. 그래서 모델은 각 토큰이 문장의 몇 번째에 있는지도 함께 알아야 해요.</p><p>Polyglot-Ko는 <strong>RoPE(회전 위치 임베딩)</strong>라는 방법으로, 어텐션에서 쿼리·키 벡터를 위치에 따라 조금씩 <strong>회전</strong>시켜 순서를 알려 줘요. 이 화면에서는 이해를 돕기 위해 임베딩 단계에 “위치 정보”로 함께 표시했어요.</p>`,
		on: function () {
			const selectors = [
				'.token-column .column.position-embedding',
				'.token-column .column.symbol'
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
				'.token-column .column.position-embedding',
				'.token-column .column.symbol'
			];
			removeHighlightFromElements(selectors);
			if (get(textbookCurrentPageId) !== 'token-embedding') expandedBlock.set({ id: null });
		}
	},
	{
		id: 'blocks',
		title: '반복되는 트랜스포머 블록',
		content: `<p><strong>트랜스포머 블록</strong>은 모델의 핵심 처리 단위로, 두 부분으로 되어 있어요.</p><ul><li><strong>멀티 헤드 셀프어텐션</strong> – 토큰끼리 정보를 주고받아 문맥을 반영해요.</li><li><strong>MLP</strong> – 각 토큰의 정보를 다듬어요.</li></ul><p>같은 구조의 블록을 여러 번 쌓을수록 토큰의 표현에 문맥이 풍부하게 담겨요. Polyglot-Ko 1.3B에는 블록이 <strong>24개</strong> 있어요. 위쪽 블록 제목의 화살표로 다른 블록을 살펴보세요.</p>`,
		on: function () {
			this.timeoutId = setTimeout(
				() => {
					highlightElements([
						'.transformer-bounding',
						'.step.transformer-blocks .guide',
						'.attention > .title',
						'.mlp > .title'
					]);
					highlightElements(['.transformer-bounding-title'], 'textbook-button-highlight');
					isBoundingBoxActive.set(true);
				},
				get(isExpandOrCollapseRunning) ? 500 : 0
			);
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements([
				'.transformer-bounding',
				'.step.transformer-blocks .guide',
				'.attention > .title',
				'.mlp > .title'
			]);
			removeHighlightFromElements(['.transformer-bounding-title'], 'textbook-button-highlight');
			isBoundingBoxActive.set(false);
		},
		complete: () => {
			removeFingerFromElements(['.transformer-bounding-title']);
			if (get(textbookCurrentPageId) === 'blocks') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'blocks'
				});
			}
		}
	},
	{
		id: 'self-attention',
		title: '셀프어텐션(Self-Attention)',
		content: `<p>“용호는 새 컴퓨터를 샀다. 집에 들어와 <strong>그것을</strong>”에서 ‘그것을’이 무엇을 가리키는지 알려면 앞에 나온 ‘컴퓨터를’과의 관계를 함께 봐야 해요.</p><p><strong>셀프어텐션</strong>은 하나의 입력 안에서 각 토큰이 다른 토큰과 어떤 관계인지 계산해서, <strong>문맥이 반영된 표현</strong>을 만들어요. 그래서 같은 토큰이라도 주변 토큰에 따라 다른 정보를 갖게 돼요.</p>`,
		on: () => {
			highlightElements(['.step.attention']);
		},
		out: () => {
			removeHighlightFromElements(['.step.attention']);
		}
	},
	{
		id: 'qkv',
		title: '쿼리, 키, 밸류',
		content: `
	<p>셀프어텐션을 하려면 각 토큰의 임베딩을 
  <span class="highlight">세 가지 새 벡터</span>로 바꿔요.
  학습된 가중치를 곱해 만들어요.</p>
<ul><li><span class="blue">쿼리(Query)</span>: “나와 관련 있는 토큰은 누구지?” 하고 묻는 질문</li><li><span class="red">키(Key)</span>: 각 토큰이 달고 있는 이름표</li><li><span class="green">밸류(Value)</span>: 실제로 전달할 내용</li></ul>
<p><span class="blue">쿼리</span>와 <span class="red">키</span>를 비교해 관련성을 재고, 관련성이 큰 토큰의 <span class="green">밸류</span>를 더 많이 가져와요.</p>
`,
		on: function () {
			this.timeoutId = setTimeout(
				() => {
					highlightElements(['g.path-group.qkv', '.step.qkv .qkv-column']);
				},
				get(isExpandOrCollapseRunning) ? 500 : 0
			);
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements(['g.path-group.qkv', '.step.qkv .qkv-column']);
			weightPopover.set(null);
		},
		complete: () => {
			removeFingerFromElements(['.step.qkv .qkv-column']);
			if (get(textbookCurrentPageId) === 'qkv') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'qkv'
				});
			}
		}
	},

	{
		id: 'multi-head',
		title: '멀티 헤드',
		content: `<p><span class="blue">Q</span>, <span class="red">K</span>, <span class="green">V</span> 벡터는 여러 개의 <strong>헤드</strong>로 나뉘어요(Polyglot-Ko는 16개). 헤드마다 자기만의 작은 <span class="blue">Q</span>/<span class="red">K</span>/<span class="green">V</span>로 서로 다른 관계(문법, 의미, 가리키는 대상 등)에 주목해요.</p><p>오른쪽 아래의 <strong>헤드</strong> 화살표를 눌러 헤드를 바꿔 보세요. 헤드마다 진하게 칠해지는 칸이 달라요.</p>`,
		on: () => {
			highlightAttentionPath();
			highlightElements(['.multi-head .head-title']);
		},
		out: () => {
			removeAttentionPathHighlight();
			removeHighlightFromElements(['.multi-head .head-title']);
		},
		complete: () => {
			removeFingerFromElements(['.multi-head .head-title']);
			if (get(textbookCurrentPageId) === 'multi-head') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'multi-head'
				});
			}
		}
	},
	{
		id: 'masked-self-attention',
		title: '어텐션 점수 계산',
		content: `<p>각 헤드는 토큰이 다른 토큰에 얼마나 주목할지 세 단계로 계산해요.</p><ul><li><strong>내적</strong> – <span class="blue">쿼리</span>와 <span class="red">키</span>의 같은 자리 숫자끼리 곱해 더하면 <span class="purple">관련성 점수</span>가 돼요.</li><li><strong>미래 가리기</strong> – 아직 나오지 않은 뒤쪽 토큰은 보지 못하게 가려요.</li><li><strong>소프트맥스</strong> – 점수를 합이 1인 비율로 바꿔요.</li></ul><p>예시 “용호는 새 컴퓨터를 샀다. 집에 들어와 그것을”에서 <strong>트랜스포머 블록 14 · 헤드 4</strong>로 가 보세요. ‘그것’ 줄에서 ‘컴퓨터’ 칸이 진하게 칠해져요.</p>`,
		on: () => {
			highlightAttentionPath();
			highlightElements(['.attention-matrix.attention-result']);
		},
		out: () => {
			removeAttentionPathHighlight();
			removeHighlightFromElements(['.attention-matrix.attention-result']);
			expandedBlock.set({ id: null });
		},
		complete: () => {
			removeFingerFromElements(['.attention-matrix.attention-result']);
			if (get(textbookCurrentPageId) === 'masked-self-attention') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'masked-self-attention'
				});
			}
		}
	},
	{
		id: 'output-concatenation',
		title: '어텐션 출력과 이어 붙이기',
		content: `<p>각 헤드는 <span class="highlight"><span class="purple">어텐션 비율</span>만큼 <span class="green">밸류</span>를 섞어서 출력</span>을 만들어요. 이것이 문맥을 고려한 각 토큰의 새로운 표현이에요.</p><p>16개 헤드의 출력(각 128개 숫자)을 이어 붙이면 다시 원래 크기인 2,048개 숫자의 벡터가 돼요.</p>`,
		on: function () {
			this.timeoutId = setTimeout(
				() => {
					highlightElements(['path.to-attention-out.value-to-out', '.attention .column.out']);
				},
				get(isExpandOrCollapseRunning) ? 500 : 0
			);
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements(['path.to-attention-out.value-to-out', '.attention .column.out']);
			weightPopover.set(null);
		},
		complete: () => {
			removeFingerFromElements(['.attention .column.out']);
			if (get(textbookCurrentPageId) === 'output-concatenation') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'output-concatenation'
				});
			}
		}
	},
	{
		id: 'mlp',
		title: 'MLP(다층 퍼셉트론)',
		content: `<p>어텐션 출력은 <strong>MLP</strong>를 지나며 한 번 더 다듬어져요. 벡터를 2,048개에서 8,192개 숫자로 넓혔다가 다시 2,048개로 줄여요.</p><p>중간의 <strong>활성화 함수(GELU)</strong>는 각 값을 얼마나 통과시킬지 정해서, 모델이 복잡한 패턴을 표현할 수 있게 해요. 어텐션이 토큰 <em>사이</em>의 정보를 섞는다면, MLP는 토큰 <em>각각</em>의 정보를 다듬어요.</p>`,
		on: () => {
			highlightElements(['.step.mlp', '.operation-col.activation']);
		},
		out: () => {
			removeHighlightFromElements(['.step.mlp', '.operation-col.activation']);
		}
	},

	{
		id: 'output-logit',
		title: '로짓(점수)',
		content: `<p>24개 블록을 모두 지나면, <strong>마지막 토큰</strong>의 벡터에는 앞 토큰들의 문맥이 모두 담겨요. 이 벡터에 마지막 가중치를 곱해요.</p><p>그 결과가 <strong>로짓</strong>이에요. 어휘 사전의 30,080개 토큰마다 하나씩, 그 토큰이 다음에 올 만한 정도를 나타내는 점수예요.</p>`,
		on: () => {
			highlightElements(['g.path-group.softmax', '.column.final']);
		},
		out: () => {
			removeHighlightFromElements(['g.path-group.softmax', '.column.final']);
			weightPopover.set(null);
		},
		complete: () => {
			removeFingerFromElements(['.column.final']);
			if (get(textbookCurrentPageId) === 'output-logit') {
				window.dataLayer?.push({
					user_id: get(userId),
					event: `textbook-complete`,
					page_id: 'output-logit'
				});
			}
		}
	},
	{
		id: 'output-probabilities',
		title: '다음 토큰의 확률',
		content: `<p>로짓은 그냥 점수라서, 0과 1 사이이고 모두 더하면 1이 되는 <strong>확률</strong>로 바꿔요. 이렇게 하면 후보 토큰마다 다음에 올 가능성을 비교할 수 있어요.</p><p>“달면 삼키고 쓰면” 다음으로 ‘뱉’의 확률이 가장 높더라도, 모델이 항상 그것만 고르는 것은 아니에요. 생성 방식에 따라 여러 후보의 확률을 바탕으로 하나를 고를 수 있어요. <strong>다음 토큰 확률</strong> 제목을 눌러 자세히 보세요.</p>`,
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
		title: '온도(Temperature)',
		content: `<p><strong>온도</strong>는 다음 토큰을 고르기 전에 후보 토큰의 확률 분포를 조절하는 값이에요. 로짓을 온도로 나눈 뒤 확률로 바꿔요.</p><ul><li><strong>온도가 낮으면</strong>(예: 0.2) 확률이 높은 토큰에 선택이 더 집중돼요. → 예측하기 쉬운 문장</li><li><strong>온도가 높으면</strong>(예: 1.0 이상) 여러 후보 토큰이 선택될 가능성이 상대적으로 커져요. → 다양하고 창의적인 문장</li></ul><p>위쪽 <strong>온도</strong> 슬라이더를 움직여 확률 막대가 어떻게 바뀌는지 보세요.</p>`,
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
		title: '샘플링(Sampling)',
		content: `<p><strong>샘플링</strong>은 후보 토큰의 확률을 바탕으로 하나를 고르는 것이에요. 가장 확률이 높은 토큰만 고를 수도 있지만, 보통은 후보를 줄인 뒤 확률에 따라 무작위로 하나를 뽑아요.</p><ul><li><strong>Top-k</strong>: 확률이 높은 순서로 k개만 남겨요.</li><li><strong>Top-p</strong>: 확률을 높은 순서로 더해서 p가 될 때까지의 후보만 남겨요.</li></ul><p>남은 후보의 확률을 다시 합이 1이 되게 맞춘 뒤, 그중 하나를 뽑아요.</p>`,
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
		title: '자기회귀적 생성',
		content: `<p>뽑힌 토큰은 입력 문장 뒤에 붙어 다시 모델에 들어가요. 그러면 모델은 늘어난 문장을 바탕으로 그다음 토큰의 확률을 다시 계산해요.</p><p>이렇게 <strong>앞에서 생성한 토큰을 다시 입력에 포함해 다음 토큰을 예측하는 과정</strong>을 반복하며 문장을 한 토큰씩 순서대로 만들어요. <strong>생성하기</strong>를 여러 번 눌러 문장이 이어지는 모습을 확인해 보세요.</p>`,
		on: () => {
			highlightElements(['.input-form .generate-button']);
		},
		out: () => {
			removeHighlightFromElements(['.input-form .generate-button']);
		}
	},
	{
		id: 'residual',
		title: '잔차 연결',
		content: `<p>트랜스포머에는 성능을 돕는 보조 장치도 있어요. <strong>잔차 연결</strong>은 블록에 들어온 값을 결과에 다시 더해서, 블록을 여러 번 지나도 처음 정보가 사라지지 않게 해 줘요.</p><p>Polyglot-Ko는 어텐션과 MLP가 같은 입력을 <strong>나란히</strong> 받아 계산한 뒤, 두 결과를 입력에 함께 더하는 방식(병렬 잔차)을 사용해요.</p>`,
		on: function () {
			this.timeoutId = setTimeout(
				() => {
					highlightElements(['.operation-col.residual', '.residual-start']);
					drawLine();
				},
				get(isExpandOrCollapseRunning) ? 500 : 0
			);
		},
		out: function () {
			if (this.timeoutId) {
				clearTimeout(this.timeoutId);
				this.timeoutId = undefined;
			}
			removeHighlightFromElements(['.operation-col.residual', '.residual-start']);
			removeLine();
		}
	},
	{
		id: 'layer-normalization',
		title: '층 정규화',
		content: `<p><strong>층 정규화</strong>는 벡터 속 숫자들의 평균과 퍼진 정도를 일정하게 맞춰서 계산이 안정적으로 이루어지게 해요. Polyglot-Ko에서는 어텐션 앞, MLP 앞, 그리고 마지막 출력 직전에 사용해요.</p>`,
		on: () => {
			highlightElements(['.operation-col.ln']);
		},
		out: () => {
			removeHighlightFromElements(['.operation-col.ln']);
		}
	},
	{
		id: 'dropout',
		title: '드롭아웃',
		content: `<p><strong>드롭아웃</strong>은 학습할 때 일부 값을 무작위로 꺼서, 모델이 특정 패턴에만 지나치게 맞춰지지 않게 하는 장치예요. 문장을 생성할 때(지금 이 화면)는 사용하지 않아요.</p>`,
		on: () => {
			highlightElements(['.operation-col.dropout']);
		},
		out: () => {
			removeHighlightFromElements(['.operation-col.dropout']);
		}
	}
	// {
	// 	id: 'final',
	// 	title: `Let's explore!`,
	// 	content: '',
	// 	on: () => {},
	// 	out: () => {}
	// }
];
