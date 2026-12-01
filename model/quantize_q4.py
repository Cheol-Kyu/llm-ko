"""Quantize every MatMul weight of the exported fp32 graph to 4-bit (MatMulNBits).

usage: python quantize_q4.py <in_fp32.onnx> <out_q4.onnx> [block_size]
The result is a single self-contained .onnx file (< 2GB) that
onnxruntime-web can run on WASM or WebGPU.
"""
import sys

import onnx
from onnxruntime.quantization.matmul_nbits_quantizer import MatMulNBitsQuantizer, DefaultWeightOnlyQuantConfig


def main():
    src, dst = sys.argv[1], sys.argv[2]
    block = int(sys.argv[3]) if len(sys.argv) > 3 else 32
    model = onnx.load(src, load_external_data=True)
    cfg = DefaultWeightOnlyQuantConfig(block_size=block, is_symmetric=True, accuracy_level=4)
    q = MatMulNBitsQuantizer(model, algo_config=cfg)
    q.process()
    onnx.save_model(q.model.model, dst)
    print('saved', dst)


if __name__ == '__main__':
    main()
