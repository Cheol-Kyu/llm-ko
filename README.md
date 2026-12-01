# Transformer Explainer 한국어판

대규모 언어 모델(LLM)이 **다음 토큰을 예측하는 과정**을 직접 조작하며 살펴보는 고등학생용 시뮬레이션입니다.
교재 「대규모 언어 모델(LLM) 작동 원리 이해하기」를 보조하기 위해 만들었습니다.

- 원본: [poloclub/transformer-explainer](https://github.com/poloclub/transformer-explainer) (MIT) — 화면 구성을 그대로 유지
- 모델: GPT-2 대신 [EleutherAI/polyglot-ko-1.3b](https://huggingface.co/EleutherAI/polyglot-ko-1.3b) (Apache 2.0)를 **4비트 양자화**해 브라우저에서 실행
- **외부 LLM API를 쓰지 않습니다.** 토크나이저·모델·ONNX Runtime wasm 모두 같은 서버의 정적 파일로 제공되며, 입력 문장은 사용자 컴퓨터 밖으로 나가지 않습니다.

## 교재와의 연결

| 교재 단원                                      | 화면에서 보는 곳                                |
| ---------------------------------------------- | ----------------------------------------------- |
| 토큰화(BPE), 토큰 ID                           | 임베딩 펼치기 → 토큰화 / 토큰 ID                |
| 임베딩(벡터)                                   | 임베딩 펼치기 → 토큰 임베딩(2,048차원)          |
| 트랜스포머·셀프어텐션 (“그것을” ↔ “컴퓨터를”) | 어텐션 펼치기 → **트랜스포머 블록 14 · 헤드 4** |
| 다음 토큰 확률 (“달면 삼키고 쓰면” → 뱉)       | 다음 토큰 확률 펼치기                           |
| 온도, 샘플링                                   | 위쪽 온도 / 샘플링(Top-k, Top-p)                |
| 자기회귀적 생성                                | 생성하기 버튼을 반복해서 누르기                 |
| 사전학습·후속 학습(SFT, RLHF)                  | 아래 설명 글                                    |

예시 문장(교재 표현): `달면 삼키고 쓰면`, `용호는 새 컴퓨터를 샀다. 집에 들어와 그것을`, `용호는 도서관에서 소설책을 빌린 후, 열람실로 들어와 그것을`, `나는 학교에`, `대한민국의 수도는`

오른쪽 아래 책 아이콘의 안내(9쪽)가 교재 흐름(토큰화 → 임베딩 → 셀프어텐션 → 확률적 생성)대로 화면을 짚어 줍니다.

화면 배치는 원본과 같지만, 교재 범위 밖의 내용(가중치 계산 팝업, 위치 정보, 잔차 연결·층 정규화 등 보조 장치 이름표, Top-p)은 숨겼습니다.

## 실행

```bash
npm install
```

```bash
npm run dev
```

모델 파일은 `static/model-ko/`에 10MB 조각 82개(약 859MB)로 들어 있습니다(원본과 같은 방식). 다시 만드는 방법은 [model/README.md](model/README.md)에 있습니다.

## 배포 (GitHub Pages)

기본 브랜치에 push 하면 `.github/workflows/deploy.yml`이 자동으로 빌드·배포합니다.
처음 한 번만 저장소 **Settings → Pages → Build and deployment → Source** 를 **GitHub Actions** 로 바꿔 주세요.
주소: `https://<사용자명>.github.io/<저장소명>/`

다른 곳에 직접 배포하려면:

```bash
BASE_PATH=/llm-ko npm run build
```

`build/` 폴더를 그대로 올리면 됩니다. 모델을 다른 곳(예: Hugging Face, CDN)에 두려면 빌드할 때 `PUBLIC_MODEL_URL=https://.../model-ko` 를 지정하세요(그 폴더에 `manifest.json`과 `*.part*`가 있어야 합니다).

## 동작 환경

- 데스크톱 Chrome/Edge 권장. WebGPU가 있으면 WebGPU로, 없으면 WebAssembly(CPU)로 자동 전환됩니다.
- 첫 방문 때 약 0.9GB를 내려받고, 이후에는 브라우저 캐시를 사용합니다.
- CPU(WebAssembly)로 실행하면 한 번 생성에 수 초~십여 초가 걸립니다. 모바일에서는 예시 문장만 볼 수 있습니다(원본과 동일).

## 원본에서 바뀐 점

- 모든 화면 문구·안내·설명 글을 교재 수준의 한국어로 다시 쓰고, 교재의 4가지 핵심만 남김
- GPT-2(768차원·12층·12헤드) → Polyglot-Ko 1.3B(2,048차원·24층·16헤드, 어휘 30,080개)
- 원본의 연구용 사용 기록(Google Tag Manager)과 동의 알림 제거, KaTeX·ORT wasm·토크나이저를 CDN 대신 직접 제공
- Linux에서 빌드가 깨지던 import 경로 대소문자, vite 버전 호환 문제 수정
