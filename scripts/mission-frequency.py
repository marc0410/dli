"""Rebuild measured lemma statistics from the licensed, pinned NGSL CSV.
No frequency is inferred for phrases or grammatical constructions.
"""
import csv, json, hashlib
from pathlib import Path
path = Path('docs/mission-sources/NGSL_12_stats.csv')
data = {}
for row in csv.DictReader(path.open(encoding='utf-8-sig')):
    data[row['Lemma']] = {'sfiRank': int(row['SFI Rank']), 'sfi': float(row['SFI']), 'perMillion': float(row['Adjusted Frequency per Million (U)'])}
out = Path('src/features/mission/content/ngsl-statistics.json')
# Only selected lemmas are shipped to the browser; the complete source remains an audit input.
checkpoint = json.loads(Path('docs/mission-content/checkpoint.json').read_text())
lemmas = sorted({u['canonical'] for b in checkpoint['batches'] for u in json.loads(Path(b['path']).read_text())['units'] if ' ' not in u['canonical']})
out.write_text(json.dumps({'source':'ngsl-1.2','sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'lemmas':{w:data[w] for w in lemmas if w in data}},ensure_ascii=False,indent=2)+'\n')
print(f'{len(lemmas)} candidates, {len([w for w in lemmas if w in data])} measured lemma matches')
