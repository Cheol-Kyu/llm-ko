"""Split the quantized model into 10MB parts (same scheme as upstream) and
write a manifest the web app reads.

usage: python chunk.py <model.onnx> <out_dir>
"""
import json
import sys
from pathlib import Path

CHUNK = 10 * 1024 * 1024


def main():
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob(src.name + '.part*'):
        old.unlink()
    data = src.read_bytes()
    n = 0
    for i in range(0, len(data), CHUNK):
        (out / f'{src.name}.part{n}').write_bytes(data[i:i + CHUNK])
        n += 1
    (out / 'manifest.json').write_text(json.dumps({'file': src.name, 'chunks': n, 'bytes': len(data)}))
    print(f'{n} chunks, {len(data) / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
