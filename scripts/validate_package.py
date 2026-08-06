from pathlib import Path
import json, sys
root=Path(__file__).resolve().parents[1]
required=[
 'README.md','prompts/IMPLEMENTATION_PROMPT_EN.md','assets/data/e46-colors.json',
 'prototype/index.html','prototype/styles.css','prototype/app.js',
 'production-starter/package.json','production-starter/src/App.tsx'
]
missing=[p for p in required if not (root/p).exists()]
colors=json.loads((root/'assets/data/e46-colors.json').read_text(encoding='utf-8'))
errors=[]
if missing: errors.append('Missing: '+', '.join(missing))
if not colors or colors[0]['position']!=0 or colors[-1]['position']!=1: errors.append('Color positions must begin at 0 and end at 1.')
if any(colors[i]['position']>=colors[i+1]['position'] for i in range(len(colors)-1)): errors.append('Color positions must be strictly increasing.')
if errors:
 print('\n'.join(errors)); sys.exit(1)
print(f'Package OK: {len(colors)} paint stops and {len(required)} required files found.')
