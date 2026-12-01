<script>
	import tailwindConfig from '../../../tailwind.config';
	import resolveConfig from 'tailwindcss/resolveConfig';
</script>

<div id="description">
	<div class="article-section" data-click="article-intro">
		<h1>대규모 언어 모델(LLM)은 어떻게 문장을 만들까?</h1>
		<p>
			LLM은 <strong>“다음에 올 토큰은 무엇일까?”</strong>를 반복해서 예측하며 문장을 만들어요. 이
			페이지에서는 한국어 LLM <strong>Polyglot-Ko</strong>가 여러분의 컴퓨터 안에서 직접 작동해요.
			그 과정은 다음 네 단계예요.
		</p>
	</div>

	<div class="article-section" id="article-token-embedding" data-click="article-embedding">
		<h2>① 토큰화</h2>
		<p>
			문장을 <strong>토큰</strong>이라는 작은 단위로 나누고, 토큰마다 번호(<strong>토큰 ID</strong
			>)를 붙여요. 토큰은 단어와 꼭 같지 않아요. 예를 들어 “하충어빙”은 하 / 충 / 어 / 빙으로
			나뉘어요.
		</p>
		<h2>② 임베딩</h2>
		<p>
			각 토큰을 숫자 여러 개로 된 <strong>벡터</strong>로 바꿔요. 그래야 컴퓨터가 계산할 수 있어요.
		</p>
		<div class="figure">
			<img src="./article_assets/embedding.png" width="35%" />
		</div>
		<div class="figure-caption">“달면 삼키고 쓰면”을 토큰으로 나누고 토큰 ID를 붙인 모습</div>
	</div>

	<div class="article-section" id="self-attention" data-click="article-attention">
		<h2>③ 셀프어텐션</h2>
		<p>
			“용호는 새 컴퓨터를 샀다. 집에 들어와 <strong>그것을</strong>”에서 ‘그것’이 무엇인지 알려면
			‘컴퓨터’를 함께 봐야 해요. <strong>셀프어텐션</strong>은 토큰끼리 얼마나 관련 있는지 계산해서
			문맥을 반영해요. 아래 그림에서 진한 칸일수록 관련이 커요.
		</p>
		<div class="figure">
			<img src="./article_assets/attention.png" width="70%" />
		</div>
		<div class="figure-caption">토큰 사이의 관련성(진할수록 관련이 큼)</div>
	</div>

	<div class="article-section" id="article-prob" data-click="article-prob">
		<h2>④ 다음 토큰의 확률</h2>
		<p>
			모델은 다음에 올 <strong>후보 토큰마다 확률</strong>을 계산해요. “달면 삼키고 쓰면” 다음으로는
			‘뱉’의 확률이 가장 높아요. 하지만 항상 1등만 고르는 것은 아니고, 확률에 따라 하나를 뽑아요.
		</p>
		<div class="figure">
			<img src="./article_assets/softmax.png" width="60%" />
		</div>
		<div class="figure-caption">후보 토큰과 확률</div>
		<ul>
			<li id="article-temperature">
				<strong>온도</strong>: 낮으면 확률이 높은 토큰에 집중하고, 높으면 여러 토큰이 골고루 뽑힐 수
				있어요.
			</li>
			<li id="article-sampling">
				<strong>샘플링</strong>: 확률에 따라 하나를 뽑는 것. 여기서는 상위 k개 후보 중에서 뽑아요.
			</li>
			<li>
				뽑힌 토큰을 문장 뒤에 붙이고 다시 예측하기를 반복해 문장을 만들어요(<strong
					>자기회귀적 생성</strong
				>).
			</li>
		</ul>
	</div>

	<div class="article-section" data-click="article-interactive-features">
		<h1>직접 해 보기</h1>
		<ol>
			<li>“달면 삼키고 쓰면”을 고르고, 어떤 토큰의 확률이 가장 높은지 확인해 보세요.</li>
			<li>온도를 0.2와 2.0으로 바꿔 보고, 확률 막대가 어떻게 달라지는지 비교해 보세요.</li>
			<li>
				“용호는 새 컴퓨터를 샀다. 집에 들어와 그것을”을 고르고 <strong>블록 14 · 헤드 4</strong>에서
				‘그것’ 줄의 진한 칸을 찾아보세요.
			</li>
			<li><strong>생성하기</strong>를 여러 번 눌러 문장이 이어지는 모습을 관찰해 보세요.</li>
		</ol>
	</div>

	<div class="article-section" data-click="article-credit">
		<p class="credit">
			Georgia Tech Polo Club의
			<a href="https://poloclub.github.io/transformer-explainer/" target="_blank"
				>Transformer Explainer</a
			>(MIT)를 한국어 교육용으로 고쳤어요. 모델은 EleutherAI의
			<a href="https://huggingface.co/EleutherAI/polyglot-ko-1.3b" target="_blank"
				>Polyglot-Ko 1.3B</a
			>를 4비트로 압축해 브라우저에서 실행하며, 외부 AI 서버를 사용하지 않아요.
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

	.credit {
		color: theme('colors.gray.500');
		font-size: 0.9rem;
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
