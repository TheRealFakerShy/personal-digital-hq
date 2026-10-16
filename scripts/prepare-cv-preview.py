"""Regenerate public previews from the two owner-approved 20260806 PDFs.

Authoring only: requires PyMuPDF and Pillow. No originals are copied to public/.
Run: python scripts/prepare-cv-preview.py --source-dir /path/to/private/originals
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import fitz
from PIL import Image

parser = argparse.ArgumentParser()
parser.add_argument('--source-dir', type=Path, required=True)
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
out = root / 'public/cv'
out.mkdir(exist_ok=True)
data = {}
for lang, name in [('en', 'Jinglin_Li_CV_20260806.pdf'), ('zh', '李京霖_中文简历_20260806.pdf')]:
    source = args.source_dir / name
    doc = fitz.open(source)
    if len(doc) != 4:
        raise ValueError('Source changed: review page count and redaction again')
    contact_lines = []
    for block in doc[0].get_text('dict')['blocks']:
        for line in block.get('lines', []):
            if '@gmail.com' in ''.join(span['text'] for span in line['spans']):
                contact_lines.append(fitz.Rect(line['bbox']))
    if len(contact_lines) != 1:
        raise ValueError('Expected exactly one contact line; inspect the source manually')
    doc[0].add_redact_annot(contact_lines[0], fill=(1, 1, 1))
    doc[0].apply_redactions()
    # Reopen a clean in-memory derivative. Never publish a masked original PDF.
    clean = fitz.open(stream=doc.tobytes(garbage=4, deflate=True), filetype='pdf')
    pages = []
    for i, page in enumerate(clean):
        blocks = []
        for block in page.get_text('blocks', sort=True):
            value = block[4].strip()
            if value == str(i + 1):
                continue
            value = value.replace('\n• \n', '\n• ').replace('• \n', '• ')
            if value:
                blocks.append(value)
        if '@gmail.com' in '\n'.join(blocks) or '8111 9124' in '\n'.join(blocks):
            raise ValueError('Direct contact data remains')
        pix = page.get_pixmap(matrix=fitz.Matrix(2.6, 2.6), alpha=False)
        image = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)
        target = out / f'{lang}-{i + 1}.webp'
        temp = target.with_suffix('.tmp')
        with temp.open('wb') as handle:
            image.save(handle, 'WEBP', quality=90, method=6)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp, target)
        with Image.open(target) as check:
            check.load()
        pages.append({'image': f'/cv/{target.name}', 'width': pix.width, 'height': pix.height, 'blocks': blocks})
    data[lang] = {'sourceDate': '2026-08-06', 'pages': pages}
    print(f'{lang}: {len(pages)} verified pages; source SHA-256 {hashlib.sha256(source.read_bytes()).hexdigest()}')
target = root / 'lib/cv-pages.json'
temp = target.with_suffix('.tmp')
with temp.open('w') as handle:
    handle.write(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    handle.flush()
    os.fsync(handle.fileno())
os.replace(temp, target)
