"""polyglot-ko-1.3b (GPT-NeoX) -> ONNX (fp32) for the Korean Transformer Explainer.

The graph has one input and three outputs:
  input        int64 [1, T]          token ids
  logits       float [1, V]          next-token logits (last position only)
  attn_scores  float [L, H, T, T]    raw Q.K^T (before scaling / masking)
  attn_probs   float [L, H, T, T]    softmax attention weights

The forward pass is written out by hand (instead of using transformers'
GPTNeoXForCausalLM) so the attention internals become graph outputs.
The token embedding table is stored as int8 + per-row scale so the
browser download stays small; every Linear layer is later quantized to
4-bit (MatMulNBits) by quantize_q4.py.

usage: python export_polyglot.py <hf_model_dir> <out.onnx>
"""
import json
import math
import sys
from pathlib import Path

import torch
from safetensors.torch import load_file


def load_weights(model_dir: Path):
    sd = {}
    for f in sorted(model_dir.glob('*.safetensors')):
        sd.update({k: v.float() for k, v in load_file(str(f)).items()})
    return sd


class NeoX(torch.nn.Module):
    def __init__(self, cfg, sd):
        super().__init__()
        self.L = cfg['num_hidden_layers']
        self.H = cfg['num_attention_heads']
        self.D = cfg['hidden_size']
        self.hd = self.D // self.H
        self.rot = int(self.hd * cfg['rotary_pct'])
        self.eps = cfg['layer_norm_eps']
        self.parallel = cfg.get('use_parallel_residual', True)

        # int8 token embedding (symmetric, per row)
        emb = sd['gpt_neox.embed_in.weight']
        scale = emb.abs().amax(dim=1, keepdim=True).clamp(min=1e-8) / 127.0
        self.register_buffer('emb_q', torch.round(emb / scale).to(torch.int8))
        self.register_buffer('emb_scale', scale)

        # rotary tables
        inv = 1.0 / (cfg.get('rotary_emb_base', 10000) ** (torch.arange(0, self.rot, 2).float() / self.rot))
        t = torch.arange(cfg['max_position_embeddings']).float()
        freqs = torch.outer(t, inv)
        embf = torch.cat([freqs, freqs], dim=-1)
        self.register_buffer('cos', embf.cos())
        self.register_buffer('sin', embf.sin())

        def lin(prefix, bias=True):
            m = torch.nn.Linear(*sd[prefix + '.weight'].shape[::-1], bias=bias)
            m.weight.data = sd[prefix + '.weight']
            if bias:
                m.bias.data = sd[prefix + '.bias']
            return m

        def ln(prefix):
            m = torch.nn.LayerNorm(self.D, eps=self.eps)
            m.weight.data = sd[prefix + '.weight']
            m.bias.data = sd[prefix + '.bias']
            return m

        self.blocks = torch.nn.ModuleList()
        for i in range(self.L):
            p = f'gpt_neox.layers.{i}'
            b = torch.nn.Module()
            b.ln1 = ln(p + '.input_layernorm')
            b.ln2 = ln(p + '.post_attention_layernorm')
            b.qkv = lin(p + '.attention.query_key_value')
            b.dense = lin(p + '.attention.dense')
            b.fc1 = lin(p + '.mlp.dense_h_to_4h')
            b.fc2 = lin(p + '.mlp.dense_4h_to_h')
            self.blocks.append(b)
        self.ln_f = ln('gpt_neox.final_layer_norm')
        self.head = lin('embed_out', bias=False)

    @staticmethod
    def rotate_half(x):
        x1, x2 = x.chunk(2, dim=-1)
        return torch.cat((-x2, x1), dim=-1)

    def rope(self, x, cos, sin):
        xr, xp = x[..., : self.rot], x[..., self.rot:]
        xr = xr * cos + self.rotate_half(xr) * sin
        return torch.cat([xr, xp], dim=-1)

    def attention(self, b, x, cos, sin, mask):
        B, T, _ = x.shape
        qkv = b.qkv(x).view(B, T, self.H, 3 * self.hd).permute(0, 2, 1, 3)
        q, k, v = qkv[..., : self.hd], qkv[..., self.hd: 2 * self.hd], qkv[..., 2 * self.hd:]
        q, k = self.rope(q, cos, sin), self.rope(k, cos, sin)
        scores = q @ k.transpose(-1, -2)  # raw Q.K^T  [B,H,T,T]
        scaled = scores / math.sqrt(self.hd)
        masked = scaled.masked_fill(mask, torch.finfo(scaled.dtype).min)
        probs = torch.softmax(masked, dim=-1)
        out = (probs @ v).permute(0, 2, 1, 3).reshape(B, T, self.D)
        return b.dense(out), scores[0], probs[0]

    def forward(self, ids):
        T = ids.shape[1]
        x = self.emb_q[ids].float() * self.emb_scale[ids]
        cos, sin = self.cos[:T], self.sin[:T]
        mask = torch.ones(T, T, dtype=torch.bool).triu(1)
        all_scores, all_probs = [], []
        for b in self.blocks:
            a, s, p = self.attention(b, b.ln1(x), cos, sin, mask)
            all_scores.append(s)
            all_probs.append(p)
            if self.parallel:
                x = x + a + b.fc2(torch.nn.functional.gelu(b.fc1(b.ln2(x))))
            else:
                x = x + a
                x = x + b.fc2(torch.nn.functional.gelu(b.fc1(b.ln2(x))))
        x = self.ln_f(x[:, -1, :])
        return self.head(x), torch.stack(all_scores), torch.stack(all_probs)


def main():
    model_dir, out = Path(sys.argv[1]), Path(sys.argv[2])
    cfg = json.loads((model_dir / 'config.json').read_text())
    sd = load_weights(model_dir)
    model = NeoX(cfg, sd).eval()
    del sd
    out.parent.mkdir(parents=True, exist_ok=True)
    dummy = torch.tensor([[2340, 4230, 1100, 3]], dtype=torch.long)
    with torch.no_grad():
        torch.onnx.export(
            model,
            (dummy,),
            str(out),
            input_names=['input'],
            output_names=['logits', 'attn_scores', 'attn_probs'],
            dynamic_axes={
                'input': {1: 'T'},
                'attn_scores': {2: 'T', 3: 'T'},
                'attn_probs': {2: 'T', 3: 'T'},
            },
            opset_version=17,
            do_constant_folding=True,
            dynamo=False,
        )
    print('saved', out)


if __name__ == '__main__':
    main()
