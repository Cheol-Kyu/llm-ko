<script>
	import tailwindConfig from '../../../tailwind.config';
	import resolveConfig from 'tailwindcss/resolveConfig';
	import Katex from '~/utils/Katex.svelte';
</script>

<div id="description">
	<div class="article-section" data-click="article-intro">
		<h1>트랜스포머(Transformer)란?</h1>

		<p>
			<strong>자연어처리(NLP)</strong>는 컴퓨터가 인간의 언어를 이해하고 활용하도록 돕는 인공지능의
			한 분야예요. <strong>대규모 언어 모델(Large Language Model, LLM)</strong>은 엄청난 양의 텍스트
			데이터를 학습해 번역, 요약, 질의응답 같은 여러 자연어처리 과제를 하나의 모델로 수행하는
			인공지능 모델이에요. 흔히 사용하는 Chat GPT, Gemini와 같은 생성형 AI 서비스에도 LLM이
			활용돼요.
		</p>
		<p>
			많은 LLM은 2017년 논문
			<a
				href="https://dl.acm.org/doi/10.5555/3295222.3295349"
				title="ACM Digital Library"
				target="_blank">“Attention is All You Need”</a
			>에서 처음 소개된 <strong>트랜스포머</strong> 구조를 사용해요. 문장을 만드는 트랜스포머 모델의
			기본 원리는 <strong>다음 토큰 예측</strong>이에요. 즉, 입력된 문장을 보고
			<em>다음에 올 가능성이 높은 토큰(단어 또는 단어의 일부)</em>이 무엇인지 계산하는 거예요.
			트랜스포머의 핵심은 <strong>셀프어텐션</strong>으로, 문장 속 토큰 사이의 관계를 한꺼번에 살펴
			문맥을 반영할 수 있어요.
		</p>
		<p>
			이 페이지에서는 EleutherAI가 공개한 한국어 언어 모델
			<a
				href="https://huggingface.co/EleutherAI/polyglot-ko-1.3b"
				title="Hugging Face"
				target="_blank">Polyglot-Ko 1.3B</a
			>(매개변수 약 13억 개)를 사용해요. 최신 생성형 AI보다 훨씬 작은 모델이지만, 같은 트랜스포머
			구조를 가지고 있어서 LLM의 작동 원리를 이해하기에 알맞아요. 이 모델은 4비트로 압축되어
			<strong>여러분의 브라우저 안에서 직접</strong> 실행되며, 입력한 문장을 외부 AI 서버로 보내지 않아요.
		</p>
	</div>

	<div class="article-section" data-click="article-overview">
		<h1>트랜스포머의 구조</h1>

		<p>문장을 만드는 트랜스포머는 다음 <strong>세 부분</strong>으로 이루어져 있어요.</p>
		<ol>
			<li>
				<strong class="bold-purple">임베딩</strong>: 입력한 문장을 토큰이라는 작은 단위로 나누고, 각
				토큰을 컴퓨터가 계산할 수 있는 숫자 벡터로 바꿔요.
			</li>
			<li>
				<strong class="bold-purple">트랜스포머 블록</strong>: 모델의 핵심 처리 단위예요. 각 블록에는
				다음 두 가지가 들어 있어요.
				<ul class="">
					<li>
						<strong>셀프어텐션</strong>: 토큰끼리 정보를 주고받아, 토큰 사이의 관계와 문맥을
						반영해요.
					</li>
					<li>
						<strong>MLP(다층 퍼셉트론)</strong>: 각 토큰의 정보를 따로따로 다듬어요. 어텐션이 토큰
						<em>사이</em>의 정보를 섞는다면, MLP는 토큰 <em>각각</em>을 정리해요.
					</li>
				</ul>
			</li>
			<li>
				<strong class="bold-purple">다음 토큰 확률</strong>: 처리된 정보를 바탕으로 다음에 올 후보
				토큰마다 확률을 계산해요.
			</li>
		</ol>
	</div>

	<div class="article-section" id="embedding" data-click="article-embedding">
		<h2>임베딩(Embedding)</h2>
		<p>
			예를 들어 <code>“달면 삼키고 쓰면”</code>이라는 문장을 입력했다고 해 봐요. 모델이 이 문장을
			계산하려면 먼저 숫자로 바꿔야 해요. 이 일을 하는 단계가 임베딩이에요. 임베딩은 ① 문장을
			토큰으로 나누고(토큰화), ② 각 토큰의 벡터를 찾고(토큰 임베딩), ③ 순서 정보를 더해 ④ 최종
			임베딩을 만드는 순서로 이루어져요.
		</p>
		<div class="figure">
			<img src="./article_assets/embedding.png" width="65%" />
		</div>
		<div class="figure-caption">
			그림 <span class="attention">1</span>. 임베딩 단계를 펼친 모습. 입력 문장이
			<span class="fig-numbering">(1)</span> 토큰화, (2) 토큰 임베딩, (3) 위치 정보를 거쳐 (4) 최종 임베딩
			벡터가 돼요.
		</div>
		<div class="article-subsection">
			<h3>1단계: 토큰화(Tokenization)</h3>
			<p>
				토큰화는 문장을 <strong>토큰</strong>이라는 작은 단위로 나누는 과정이에요. 띄어쓰기를
				기준으로 나누는 <strong>단어 수준 토큰화</strong>는 간단하지만, 한국어처럼 ‘벌레가’,
				‘벌레는’, ‘벌레를’처럼 조사가 붙는 언어에서는 비슷한 단어를 모두 다른 단어로 저장해야 하고,
				처음 보는 단어는 아예 알아볼 수 없다는 한계가 있어요.
			</p>
			<p>
				그래서 Polyglot-Ko는 <strong>BPE(Byte Pair Encoding)</strong>라는 서브워드 토큰화를
				사용해요. BPE는 많은 텍스트에서 자주 함께 나타나는 글자 조합을 찾아 하나의 토큰으로 묶어요.
				예를 들어
				<code>“여름 벌레에게 얼음을 이야기할 수 없다는 하충어빙”</code>은 <code>여름</code>,
				<code> 벌레</code>, <code>에게</code>, <code> 얼음</code>, <code>을</code>, … ,
				<code> 하</code>, <code>충</code>, <code>어</code>, <code>빙</code>처럼 14개 토큰으로
				나뉘어요. 드문 단어인 ‘하충어빙’도 작은 토큰을 조합해 표현할 수 있지요. 토큰의 경계가
				단어·어근·조사의 경계와 꼭 같지는 않다는 점에 유의하세요.
			</p>
			<p>
				각 토큰에는 컴퓨터가 구별하기 위한 숫자 번호인 <strong>토큰 ID</strong>가 붙어요.
				Polyglot-Ko의 어휘 사전에는 <code>30,080</code>개의 토큰이 있어요. 숫자의 크기 자체에는
				특별한 의미가 없고, 사용하는 토크나이저에 따라 값이 달라져요.
			</p>
		</div>
		<div class="article-subsection" id="article-token-embedding">
			<h3>2단계: 토큰 임베딩</h3>
			<p>
				토큰 ID만으로는 단어 사이의 의미 관계를 알 수 없어요. 그래서 각 토큰을 여러 개의 숫자로 된
				<strong>벡터</strong>로 바꾸는데, 이것을 <strong>임베딩</strong>이라고 해요. Polyglot-Ko는
				각 토큰을 <code>2,048</code>개의 숫자로 이루어진 벡터로 나타내요. 모든 토큰의 벡터는
				<code>(30,080, 2,048)</code> 크기의 커다란 표에 저장되어 있고(숫자 약 6,160만 개), 이 값들은
				학습을 통해 정해졌어요. 토큰 ID는 이 표에서 몇 번째 줄을 꺼낼지 알려 주는 번호인 셈이에요.
			</p>
			<p class="callout">
				<strong>[더 알아보기] 코사인 유사도</strong><br />
				임베딩 벡터의 방향이 비슷할수록 의미도 비슷한 경우가 많아요. 두 벡터 사이의 각도로 방향이 얼마나
				비슷한지 나타낸 값을 <strong>코사인 유사도</strong>라고 해요. 보통 -1에서 1 사이의 값을
				가지며, 1에 가까울수록 방향이 비슷하고, 0이면 직각에 가까우며, -1에 가까울수록 반대
				방향이에요.
			</p>
		</div>
		<div class="article-subsection" id="article-positional-embedding">
			<h3>3단계: 위치 정보</h3>
			<p>
				같은 토큰이라도 순서가 바뀌면 문장의 뜻이 달라져요. 그래서 모델은 각 토큰이 몇 번째에
				있는지도 알아야 해요. 원래의 트랜스포머(GPT-2 등)는 위치마다 정해진 벡터를 임베딩에
				더하지만, Polyglot-Ko는 <strong>RoPE(회전 위치 임베딩)</strong>를 사용해요. RoPE는 어텐션을
				계산할 때 쿼리와 키 벡터를 토큰의 위치만큼 조금씩 <strong>회전</strong>시켜서, 두 토큰이
				얼마나 떨어져 있는지가 어텐션 점수에 자연스럽게 반영되도록 해요. 이 화면에서는 이해를 돕기
				위해 임베딩 단계에 “위치 정보”로 함께 표시했어요.
			</p>
		</div>
		<div class="article-subsection">
			<h3>4단계: 최종 임베딩</h3>
			<p>
				이렇게 만들어진 벡터가 문장을 숫자로 표현한 최종 임베딩이에요. 이제 이 벡터들이 트랜스포머
				블록으로 들어가요.
			</p>
		</div>
	</div>

	<div class="architecture-section">
		<h2>트랜스포머 블록</h2>
		<p>
			트랜스포머가 하는 처리의 대부분은 트랜스포머 블록 안에서 일어나요. 블록은 멀티 헤드
			셀프어텐션과 MLP로 이루어져 있어요. 같은 구조의 블록을 여러 번 쌓아서, 위쪽 블록으로 갈수록
			토큰 표현에 문맥이 더 풍부하게 담기도록 해요. Polyglot-Ko 1.3B에는 블록이 <code>24</code>개
			있어요.
		</p>
	</div>

	<div class="article-section" id="self-attention" data-click="article-attention">
		<h3>멀티 헤드 셀프어텐션</h3>
		<p>
			다음 문장을 살펴봐요. <code>“용호는 새 컴퓨터를 샀다. 집에 들어와 그것을 켰다.”</code> 여기서
			‘그것을’이 무엇을 가리키는지 이해하려면 앞에 나온 ‘컴퓨터를’과의 관계를 함께 고려해야 해요.
			<strong>셀프어텐션</strong>은 하나의 입력 안에서 각 토큰이 다른 토큰과 어떤 관계를 가지는지
			계산해, 문맥이 반영된 표현을 만들어요. 그래서 같은 토큰이라도 주변에 어떤 토큰이 있는지에 따라
			서로 다른 정보를 갖게 돼요.
		</p>
		<div class="article-subsection-l2">
			<h4>1단계: 쿼리, 키, 밸류 만들기</h4>
			<div class="figure pt-10">
				<img src="./article_assets/QKV.png" width="80%" />
				<div class="text-xs">
					<Katex
						displayMode
						math={`
		QKV_{ij} = ( \\sum_{d=1}^{2048} \\text{Embedding}_{i,d} \\cdot \\text{Weights}_{d,j}) + \\text{Bias}_j
		`}
					/>
				</div>
			</div>
			<div class="figure-caption">
				그림 <span class="attention">2</span>. 토큰 임베딩에 학습된 가중치를 곱하고 편향을 더해
				쿼리(Q), 키(K), 밸류(V) 벡터를 만들어요.
			</div>
			<p>
				각 토큰의 임베딩 벡터는 <span class="q-color font-medium">쿼리(Query)</span>,
				<span class="k-color font-medium">키(Key)</span>,
				<span class="v-color font-medium">밸류(Value)</span>라는 세 벡터로 바뀌어요. 도서관에서 책을
				찾는 상황에 빗대어 볼 수 있어요.
			</p>
			<ul>
				<li>
					<strong class="q-color font-medium">쿼리</strong>는 검색창에 입력하는 질문이에요. “나와
					관련 있는 토큰은 무엇일까?”를 묻지요.
				</li>
				<li>
					<strong class="k-color font-medium">키</strong>는 책마다 붙어 있는 제목·이름표예요. 쿼리와
					키가 얼마나 잘 맞는지로 관련성을 재요.
				</li>
				<li>
					<strong class="v-color font-medium">밸류</strong>는 책의 실제 내용이에요. 관련성이 높은
					토큰의 밸류를 더 많이 가져와요.
				</li>
			</ul>
		</div>
		<div class="article-subsection-l2">
			<h4>2단계: 여러 헤드로 나누기</h4>
			<p>
				쿼리·키·밸류 벡터는 여러 개의 <strong>헤드</strong>로 나뉘어요. Polyglot-Ko는
				<code>16</code>개 헤드를 사용하고, 각 헤드는 <code>128</code>개 숫자로 된 작은 벡터를
				맡아요. 헤드마다 문법, 의미, 가리키는 대상 등 서로 다른 관계에 주목할 수 있어요.
			</p>
		</div>
		<div class="article-subsection-l2">
			<h4>3단계: 어텐션 점수 계산(미래 가리기 포함)</h4>
			<div class="figure">
				<img src="./article_assets/attention.png" width="80%" align="middle" />
			</div>
			<div class="figure-caption">
				그림 <span class="attention">3</span>. 쿼리·키·밸류로 어텐션을 계산하는 과정.
			</div>
			<p>각 헤드에서는 다음 순서로 계산해요.</p>
			<ul>
				<li>
					<strong>내적</strong>: <span class="q-color">쿼리</span>와
					<span class="k-color">키</span>의 같은 자리 숫자끼리 곱해서 모두 더해요. 결과가 클수록 두
					토큰의 관련성이 커요.
				</li>
				<li>
					<strong>크기 조정과 미래 가리기</strong>: 점수를 적당한 크기로 나눈 뒤, 아직 나오지 않은
					뒤쪽 토큰은 볼 수 없도록 가려요. 다음 토큰을 예측해야 하는데 정답을 미리 보면 안 되니까요.
				</li>
				<li>
					<strong>소프트맥스</strong>: 점수를 0과 1 사이이며 한 줄의 합이 1인 비율로 바꿔요. 이
					비율이 각 토큰이 다른 토큰에 얼마나 주목하는지를 나타내요.
				</li>
			</ul>
		</div>
		<div class="article-subsection-l2">
			<h4>4단계: 출력과 이어 붙이기</h4>
			<p>
				각 헤드는 어텐션 비율만큼 <span class="v-color">밸류</span>를 섞어서 출력을 만들어요. 16개
				헤드의 출력을 이어 붙이면 다시 2,048개 숫자의 벡터가 되고, 한 번 더 가중치를 곱해 정리해요.
			</p>
		</div>
	</div>

	<div class="article-section" id="article-activation" data-click="article-mlp">
		<h3>MLP(다층 퍼셉트론)</h3>
		<div class="figure">
			<img src="./article_assets/mlp.png" width="70%" align="middle" />
		</div>
		<div class="figure-caption">
			그림 <span class="attention">4</span>. MLP는 벡터를 넓혔다가(2,048 → 8,192) 활성화
			함수(GELU)를 거쳐 다시 줄여요(8,192 → 2,048).
		</div>
		<p>
			어텐션으로 문맥을 반영한 뒤에는 <strong>MLP</strong>가 각 토큰의 정보를 다듬어요. 먼저 벡터를
			<code>2,048</code>개에서 <code>8,192</code>개 숫자로 넓혀 더 많은 특징을 담을 수 있게 하고,
			<strong>활성화 함수(GELU)</strong>로 각 값을 얼마나 통과시킬지 정한 다음, 다시
			<code>2,048</code>개로 줄여요.
		</p>
	</div>

	<div class="article-section" id="article-prob" data-click="article-prob">
		<h2>다음 토큰을 예측하는 확률적 생성</h2>
		<p>
			24개 블록을 모두 지나면 <strong>마지막 토큰</strong>의 벡터에는 앞 토큰들의 문맥이 모두
			담겨요. 모델은 이 벡터에 마지막 가중치를 곱해 어휘 사전의 30,080개 토큰마다 점수를 매기는데,
			이 점수를
			<strong>로짓(logit)</strong>이라고 해요. 그리고 <strong>소프트맥스</strong>로 로짓을 0과 1
			사이의, 모두 더하면 1인 <strong>확률</strong>로 바꿔요.
		</p>
		<div class="figure">
			<img src="./article_assets/softmax.png" width="70%" />
		</div>
		<div class="figure-caption">
			그림 <span class="attention">5</span>. 로짓에 온도와 샘플링을 적용해 다음 토큰의 확률을
			계산하는 과정.
		</div>
		<p>
			예를 들어 <code>“달면 삼키고 쓰면”</code> 다음에 올 후보 토큰의 확률이 다음과 같다고 해 봐요.
		</p>
		<table class="prob-table">
			<thead><tr><th>후보 토큰</th><th>예측 확률</th></tr></thead>
			<tbody>
				<tr><td>토한다</td><td>0.29</td></tr>
				<tr><td>뱉는다</td><td>0.50</td></tr>
				<tr><td>웃는다</td><td>0.01</td></tr>
				<tr><td>재밌다</td><td>0.20</td></tr>
			</tbody>
		</table>
		<p>
			‘뱉는다’의 확률이 가장 높다고 해서 모델이 항상 ‘뱉는다’만 고르는 것은 아니에요. 생성 방식에
			따라 가장 높은 확률의 토큰을 고를 수도 있고, 여러 후보의 확률을 바탕으로 하나를 뽑을 수도
			있어요. 화면 위쪽에서 실제 모델이 계산한 확률을 확인해 보세요. (실제 모델은 ‘뱉는다’를 ‘ 뱉’ +
			‘는다’처럼 여러 토큰으로 나누어 생성할 수 있어요.)
		</p>
		<p id="article-temperature" data-click="article-temperature">
			<strong>온도(Temperature)</strong>는 다음 토큰을 선택하기 전에 후보 토큰의 확률 분포를
			조절하는 값이에요. 로짓을 온도로 나눈 뒤 소프트맥스를 적용해요.
		</p>
		<div class="text-xs">
			<Katex
				displayMode
				math={`P(\\text{토큰}_i) = \\frac{\\exp(\\text{logit}_i / T)}{\\sum_j \\exp(\\text{logit}_j / T)}`}
			/>
		</div>
		<ul>
			<li>
				<code>온도 = 1</code>: 로짓을 1로 나누므로 확률이 바뀌지 않아요.
			</li>
			<li>
				<code>온도 &lt; 1</code>: 확률이 높은 토큰에 선택이 더 집중돼요. 예측하기 쉬운 문장이
				나와요.
			</li>
			<li>
				<code>온도 &gt; 1</code>: 여러 후보 토큰이 선택될 가능성이 상대적으로 커져요. 더 다양하고
				창의적인(때로는 엉뚱한) 문장이 나와요.
			</li>
		</ul>
		<p id="article-sampling" data-click="article-sampling">
			<strong>샘플링(Sampling)</strong>은 후보 토큰의 확률을 바탕으로 하나를 선택하는 것이에요. 이
			화면에서는 두 가지 방법을 고를 수 있어요.
		</p>
		<ul>
			<li>
				<strong>Top-k 샘플링</strong>: 확률이 높은 순서로 k개 후보만 남기고 그중에서 뽑아요.
			</li>
			<li>
				<strong>Top-p 샘플링</strong>: 확률을 높은 순서로 더해 가다가 합이 p에 이를 때까지의 후보만
				남기고 그중에서 뽑아요. 확신이 클 때는 후보가 적고, 애매할 때는 후보가 많아져요.
			</li>
		</ul>
		<p class="callout">
			<strong>[더 알아보기] 자기회귀적 생성(Autoregressive Generation)</strong><br />
			뽑힌 토큰은 다시 입력 문장 뒤에 붙어 모델에 들어가고, 모델은 다음 토큰의 확률을 다시 계산해요.
			LLM은 이 과정을 반복하며 한 번에 문장 전체를 만드는 것이 아니라 토큰을 하나씩 순서대로 생성해요.
			화면 위의 <strong>생성하기</strong> 버튼을 여러 번 눌러 확인해 보세요.
		</p>
	</div>

	<div class="article-section" data-click="article-pretraining">
		<h2>LLM은 어떻게 학습할까?</h2>
		<p>
			<strong>사전학습</strong>은 모델이 특정한 업무를 수행하기 전에, 대규모 데이터로 언어의
			일반적인 패턴을 먼저 익히는 초기 훈련 단계예요. LLM은 웹 페이지, 책, 논문, 소스 코드 등 방대한
			텍스트로 사전학습을 해요. 이때 사람이 정답을 일일이 붙이는 대신, 앞의 문맥을 주고 다음 토큰을
			맞히게 하는
			<strong>자기지도학습</strong> 방식을 사용해요. 문장 자체가 문제와 정답이 되는 셈이지요.
		</p>
		<p>
			사전학습을 마친 모델은 사람의 요구에 더 알맞은 답을 하도록 <strong>후속 학습</strong>을 할 수
			있어요.
		</p>
		<ul>
			<li>
				<strong>지도 미세 조정(SFT)</strong>: 질문–답변 쌍으로 된 데이터로 챗봇처럼 답하는 법을
				가르쳐요. (예: 대한민국의 수도 → 서울)
			</li>
			<li>
				<strong>인간 피드백 기반 강화학습(RLHF)</strong>: 여러 답변 중 어느 것이 더 자연스럽고
				도움이 되는지 사람이 점수를 매기면, 모델이 더 좋은 답을 고르도록 학습해요.
			</li>
		</ul>
		<p>
			이 페이지의 Polyglot-Ko 1.3B는 <strong>사전학습만 마친 모델</strong>이에요. 그래서 질문에
			대답하기보다는 입력한 문장을 자연스럽게 이어 쓰는 데 더 익숙해요.
		</p>
	</div>

	<div class="article-section" data-click="article-auxiliary">
		<h2>보조 장치</h2>
		<p>
			트랜스포머에는 모델이 안정적으로 잘 작동하도록 돕는 장치들이 더 있어요. 모델 성능에는
			중요하지만, LLM의 핵심 원리를 이해하는 데에는 꼭 필요하지 않으니 가볍게 살펴봐요.
		</p>
		<div class="article-subsection" id="article-ln">
			<h3>층 정규화(Layer Normalization)</h3>
			<p>
				벡터 속 숫자들의 평균과 퍼진 정도를 일정하게 맞춰서 계산이 안정적으로 이루어지게 해요.
				Polyglot-Ko에서는 어텐션 앞, MLP 앞, 그리고 마지막 출력 직전에 사용해요.
			</p>
		</div>
		<div class="article-subsection" id="article-dropout">
			<h3>드롭아웃(Dropout)</h3>
			<p>
				학습할 때 일부 값을 무작위로 꺼서, 모델이 학습 데이터의 특정 패턴에만 지나치게 맞춰지지 않게
				해요. 문장을 생성할 때는 사용하지 않아요.
			</p>
		</div>
		<div class="article-subsection" id="article-residual">
			<h3>잔차 연결(Residual Connection)</h3>
			<p>
				블록에 들어온 값을 결과에 다시 더해 주는 지름길이에요. 블록을 24번이나 지나도 처음 정보가
				사라지지 않고, 학습도 잘 되도록 도와요. Polyglot-Ko는 어텐션과 MLP가 같은 입력을 나란히 받아
				계산한 뒤 두 결과를 입력에 함께 더하는 <strong>병렬 잔차</strong> 방식을 사용해요.
			</p>
		</div>
	</div>

	<div class="article-section" data-click="article-interactive-features">
		<h1>직접 해 보기</h1>
		<p>화면 위쪽의 시뮬레이션으로 다음 활동을 해 보세요.</p>

		<ul>
			<li>
				<strong>다음 토큰 확률 확인하기</strong>: 예시 문장 <code>“달면 삼키고 쓰면”</code>을
				고르고, 오른쪽 <strong>다음 토큰 확률</strong>에서 어떤 후보 토큰이 높은 확률을 받았는지
				확인해 보세요.
			</li>
			<li>
				<strong>온도 바꿔 보기</strong>: 온도를 0.2와 2.0으로 바꿔 가며 확률 막대가 어떻게
				달라지는지 비교해 보세요. 어느 쪽이 더 ‘예측 가능한’ 선택일까요?
			</li>
			<li>
				<strong>문장 속 토큰의 관계 찾아보기</strong>: 예시
				<code>“용호는 도서관에서 소설책을 빌린 후, 열람실로 들어와 그것을”</code>을 고르고 어텐션을
				펼쳐 보세요. <strong>트랜스포머 블록 14 · 헤드 4</strong>에서 ‘그것’ 줄을 보면 ‘소설’·‘책’
				칸이 진하게 칠해져 있어요. 다른 블록과 헤드도 살펴보며 비교해 보세요. (헤드마다 주목하는
				관계가 달라서, 모든 헤드에서 이런 모습이 보이지는 않아요.)
			</li>
			<li>
				<strong>토큰화 비교하기</strong>:
				<code>“여름 벌레에게는 얼음을 말해줄 수 없다는 하충어빙”</code>을 직접 입력하고
				<strong>임베딩</strong>을 펼쳐, 단어 수준 토큰화와 비교해 토큰 수가 어떻게 다른지 세어
				보세요.
			</li>
			<li>
				<strong>자기회귀적 생성 관찰하기</strong>: <strong>생성하기</strong>를 여러 번 눌러, 뽑힌
				토큰이 입력에 붙으며 문장이 이어지는 모습을 관찰해 보세요.
			</li>
		</ul>
	</div>

	<div class="article-section" data-click="article-implementation">
		<h2>이 페이지는 어떻게 만들어졌나요?</h2>
		<p>
			이 페이지는 Georgia Tech Polo Club의
			<a href="https://poloclub.github.io/transformer-explainer/" target="_blank"
				>Transformer Explainer</a
			>(MIT 라이선스)를 한국어 교육용으로 고친 것이에요. 원본의 GPT-2 대신 EleutherAI의
			<a href="https://huggingface.co/EleutherAI/polyglot-ko-1.3b" target="_blank"
				>Polyglot-Ko 1.3B</a
			>
			모델을 <a href="https://onnxruntime.ai/" title="ONNX" target="_blank">ONNX</a> 형식으로 바꾸고
			가중치를 4비트로 양자화(압축)해서, ONNX Runtime Web으로 브라우저 안에서 직접 실행해요. 외부
			LLM API를 사용하지 않으며, 입력한 문장은 여러분의 컴퓨터 밖으로 나가지 않아요. 화면은
			<a href="https://kit.svelte.dev/" title="Svelte" target="_blank">Svelte</a>와
			<a href="https://d3js.org/" title="D3" target="_blank">D3.js</a>로 만들었어요.
		</p>
		<p>
			4비트 양자화 때문에 원래 모델과 확률 값이 조금 다를 수 있고, 첫 방문 때는 모델 파일(약
			0.9GB)을 내려받느라 시간이 걸려요. 한 번 내려받으면 브라우저에 저장되어 다음부터는 빨라요.
		</p>
	</div>

	<div class="article-section" data-click="article-credit">
		<h2>만든 사람</h2>
		<p>
			원본 Transformer Explainer는 Georgia Institute of Technology의
			<a href="https://aereeeee.github.io/" target="_blank">Aeree Cho</a>,
			<a href="https://www.linkedin.com/in/chaeyeonggracekim/" target="_blank">Grace C. Kim</a>,
			<a href="https://alexkarpekov.com/" target="_blank">Alexander Karpekov</a>,
			<a href="https://alechelbling.com/" target="_blank">Alec Helbling</a>,
			<a href="https://zijie.wang/" target="_blank">Jay Wang</a>,
			<a href="https://seongmin.xyz/" target="_blank">Seongmin Lee</a>,
			<a href="https://bhoov.com/" target="_blank">Benjamin Hoover</a>,
			<a href="https://poloclub.github.io/polochau/" target="_blank">Polo Chau</a>가 만들었어요.
			Polyglot-Ko 모델은 <a href="https://www.eleuther.ai/" target="_blank">EleutherAI</a>가
			공개했어요(Apache 2.0 라이선스).
		</p>
	</div>
</div>

<style lang="scss">
	a {
		color: theme('colors.blue.500');

		&:hover {
			color: theme('colors.blue.700');
		}
	}

	.bold-purple {
		color: theme('colors.purple.700');
		font-weight: bold;
	}

	code {
		color: theme('colors.gray.500');
		background-color: theme('colors.gray.50');
		font-family: theme('fontFamily.mono');
	}

	.q-color {
		color: theme('colors.blue.400');
	}

	.k-color {
		color: theme('colors.red.400');
	}

	.v-color {
		color: theme('colors.green.400');
	}

	.purple-color {
		color: theme('colors.purple.500');
	}

	.article-section {
		padding-bottom: 2rem;
	}

	.callout {
		background-color: theme('colors.purple.50');
		border-left: 4px solid theme('colors.purple.300');
		padding: 0.8rem 1rem;
		border-radius: 0.25rem;
	}

	.prob-table {
		margin: 0.5rem 0 1rem;
		border-collapse: collapse;
		font-size: 0.95rem;
		th,
		td {
			border: 1px solid theme('colors.gray.200');
			padding: 0.3rem 1.2rem;
			text-align: center;
		}
		th {
			background-color: theme('colors.gray.50');
			font-weight: 500;
		}
	}
	.architecture-section {
		padding-top: 1rem;
	}
	.video-container {
		position: relative;
		padding-bottom: 56.25%; /* 16:9 aspect ratio */
		height: 0;
		overflow: hidden;
		max-width: 100%;
		background: #000;
	}

	.video-container iframe {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
	}

	#description {
		padding-bottom: 3rem;
		margin-left: auto;
		margin-right: auto;
		max-width: 78ch;
	}

	#description h1 {
		color: theme('colors.purple.700');
		font-size: 2.2rem;
		font-weight: 300;
		padding-top: 1rem;
	}

	#description h2 {
		// color: #444;
		color: theme('colors.purple.700');
		font-size: 2rem;
		font-weight: 300;
		padding-top: 1rem;
	}

	#description h3 {
		color: theme('colors.gray.700');
		font-size: 1.6rem;
		font-weight: 200;
		padding-top: 1rem;
	}

	#description h4 {
		color: theme('colors.gray.700');
		font-size: 1.6rem;
		font-weight: 200;
		padding-top: 1rem;
	}

	#description p {
		margin: 1rem 0;
	}

	#description p img {
		vertical-align: middle;
	}

	#description .figure-caption {
		font-size: 0.8rem;
		margin-top: 0.5rem;
		text-align: center;
		margin-bottom: 2rem;
	}

	#description ol {
		margin-left: 3rem;
		list-style-type: decimal;
	}

	#description li {
		margin: 0.6rem 0;
	}

	#description p,
	#description div,
	#description li {
		color: theme('colors.gray.600');
		line-height: 1.6;
	}

	#description small {
		font-size: 0.8rem;
	}

	#description ol li img {
		vertical-align: middle;
	}

	#description .video-link {
		color: theme('colors.blue.600');
		cursor: pointer;
		font-weight: normal;
		text-decoration: none;
	}

	#description ul {
		list-style-type: disc;
		margin-left: 2.5rem;
		margin-bottom: 1rem;
	}

	#description a:hover,
	#description .video-link:hover {
		text-decoration: underline;
	}

	.figure,
	.video {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
</style>
