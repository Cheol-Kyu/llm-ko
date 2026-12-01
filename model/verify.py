"""Sanity checks for the export.

1. hand-written NeoX forward (export_polyglot.NeoX) vs transformers' GPTNeoXForCausalLM
2. fp32 ONNX vs 4-bit ONNX (top-1 agreement, attention difference)

usage: python verify.py <hf_model_dir> <fp32.onnx> <q4.onnx>
"""
import json
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
import torch
from tokenizers import Tokenizer

sys.path.insert(0, str(Path(__file__).parent))
from export_polyglot import NeoX, load_weights  # noqa: E402

TEXTS = ['달면 삼키고 쓰면', '용호는 새 컴퓨터를 샀다. 집에 들어와 그것을', '나는 학교에', '대한민국의 수도는']


def main():
    hf_dir, fp32, q4 = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
    tok = Tokenizer.from_file(str(hf_dir / 'tokenizer.json'))
    cfg = json.loads((hf_dir / 'config.json').read_text())

    if '--skip-hf' not in sys.argv:
        from transformers import GPTNeoXForCausalLM
        ref = GPTNeoXForCausalLM.from_pretrained(hf_dir, dtype=torch.float32, attn_implementation='eager').eval()
        mine = NeoX(cfg, load_weights(hf_dir)).eval()
        for t in TEXTS:
            ids = torch.tensor([tok.encode(t).ids])
            with torch.no_grad():
                out = ref(ids, output_attentions=True)
                a = out.logits[0, -1]
                b, _, probs = mine(ids)
            print(f'[torch] {t!r}: top1 ref={tok.decode([int(a.argmax())])!r} mine={tok.decode([int(b[0].argmax())])!r} '
                  f'max|dlogit|={float((a - b[0]).abs().max()):.3f}')
            if out.attentions:
                d = max(float((out.attentions[l][0] - probs[l]).abs().max()) for l in range(len(out.attentions)))
                print(f'        max|dattn|={d:.4f}')
        del ref, mine

    s32 = ort.InferenceSession(fp32, providers=['CPUExecutionProvider'])
    s4 = ort.InferenceSession(q4, providers=['CPUExecutionProvider'])
    for t in TEXTS:
        ids = np.array([tok.encode(t).ids], dtype=np.int64)
        l32, sc32, p32 = s32.run(None, {'input': ids})
        l4, sc4, p4 = s4.run(None, {'input': ids})
        top32 = [tok.decode([int(i)]) for i in np.argsort(-l32[0])[:5]]
        top4 = [tok.decode([int(i)]) for i in np.argsort(-l4[0])[:5]]
        print(f'[onnx] {t!r}\n   fp32 top5={top32}\n   q4   top5={top4}  mean|dattn|={float(np.abs(p32 - p4).mean()):.4f}')


if __name__ == '__main__':
    main()
