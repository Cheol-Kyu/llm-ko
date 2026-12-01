# 모델 변환 (polyglot-ko-1.3b → 4비트 ONNX)

브라우저에서 쓰는 `static/model-ko/`와 예시 데이터 `src/constants/examples/ex*.json`을 만드는 방법입니다.
필요 사양: Python 3.10+, 메모리 약 12GB, 디스크 약 10GB.

```bash
python -m venv .venv && . .venv/bin/activate
```

```bash
pip install torch transformers safetensors onnx onnxruntime tokenizers huggingface_hub
```

```bash
huggingface-cli download EleutherAI/polyglot-ko-1.3b --local-dir hf/polyglot-ko-1.3b --include "*.json" "*.safetensors"
```

```bash
python model/export_polyglot.py hf/polyglot-ko-1.3b out/fp32/polyglot-ko-1.3b.onnx
```

```bash
python model/quantize_q4.py out/fp32/polyglot-ko-1.3b.onnx out/polyglot-ko-1.3b-q4.onnx 32
```

```bash
python model/chunk.py out/polyglot-ko-1.3b-q4.onnx static/model-ko
```

검증(선택) — 직접 작성한 순전파가 transformers 구현과 같은지, 4비트 모델의 예측이 유지되는지 확인:

```bash
python model/verify.py hf/polyglot-ko-1.3b out/fp32/polyglot-ko-1.3b.onnx out/polyglot-ko-1.3b-q4.onnx
```

예시 문장 결과 다시 만들기(예시 문장을 바꿨을 때, `src/store/index.ts`의 `inputTextExample`과 순서를 맞출 것):

```bash
python model/make_examples.py out/polyglot-ko-1.3b-q4.onnx static/tokenizer/polyglot-ko-1.3b/tokenizer.json src/constants/examples
```

## 그래프 구성

- 입력 `input` int64 `[1, T]`
- 출력 `logits` `[1, 30080]` (마지막 위치), `attn_scores` `[24, 16, T, T]` (스케일·마스크 전 Q·Kᵀ), `attn_probs`
- 선형층 97개(블록당 4개 + 출력층)는 MatMulNBits 4비트(block 32), 토큰 임베딩 표는 int8 + 행별 스케일
- 화면의 “내적 / 크기 조정·가리기 / 소프트맥스” 행렬은 `attn_scores`로부터 브라우저에서 계산합니다 (`src/utils/attention.ts`)

## 확인한 결과 (4비트 모델, top-1)

| 입력                                                       | 예측 |
| ---------------------------------------------------------- | ---- |
| 달면 삼키고 쓰면                                           | 뱉   |
| 용호는 새 컴퓨터를 샀다. 집에 들어와 그것을                | 켜   |
| 용호는 도서관에서 소설책을 빌린 후, 열람실로 들어와 그것을 | 읽   |
| 나는 학교에                                                | 가   |
| 대한민국의 수도는                                          | 서울 |
