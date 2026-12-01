"""Run the 4-bit ONNX model on the textbook example sentences and save the
results as src/constants/examples/ex{i}.json, so the page can show a
complete walkthrough before the ~0.9GB model finishes downloading.

usage: python make_examples.py <model_q4.onnx> <tokenizer.json> <out_dir>
"""
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

# src/store/index.ts 의 inputTextExample 과 같은 순서
EXAMPLES = [
    '달면 삼키고 쓰면',
    '용호는 새 컴퓨터를 샀다. 집에 들어와 그것을',
    '용호는 도서관에서 소설책을 빌린 후, 열람실로 들어와 그것을',
    '나는 학교에',
    '대한민국의 수도는',
]
TOP = 300  # logits kept per example (the UI only shows the top 50)


def decode(tok, i):
    # same rule as decodeToken() in src/utils/data.ts
    s = tok.decode([i])
    return f'<{i}>' if '\ufffd' in s else s


def main():
    model, tok_path, out = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    tok = Tokenizer.from_file(tok_path)
    sess = ort.InferenceSession(model, providers=['CPUExecutionProvider'])
    for i, text in enumerate(EXAMPLES):
        ids = tok.encode(text).ids
        logits, scores = sess.run(['logits', 'attn_scores'], {'input': np.array([ids], dtype=np.int64)})
        logits = logits[0]
        L, H, T, _ = scores.shape
        top = np.argsort(-logits)[:TOP]
        tokens = [decode(tok, t) for t in ids]
        data = {
            'prompt': text,
            'tokens': tokens,
            'tokenIds': ids,
            'vocabSize': int(logits.shape[0]),
            'layerNum': L,
            'headNum': H,
            'headDim': 2048 // H,
            'topLogits': [[int(t), round(float(logits[t]), 3)] for t in top],
            'topTokens': [decode(tok, int(t)) for t in top[:50]],
            'scores': [round(float(v), 2) for v in scores.reshape(-1)],
        }
        (out / f'ex{i}.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
        print(text, '->', [tok.decode([t]) for t in top[:5]])


if __name__ == '__main__':
    main()
