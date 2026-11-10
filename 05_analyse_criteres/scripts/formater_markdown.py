# -*- coding: utf-8 -*-
from pathlib import Path
import re
D=Path(__file__).resolve().parents[1]
for p in D.glob('*.md'):
 s=p.read_text();parts=re.split(r'(`[^`]*`|https?://[^\s)]+)',s)
 for i in range(0,len(parts),2):
  v=parts[i];v=re.sub(r'(?m)^-(?=\S)','- ',v)
  v=re.sub(r'(\d)(?=[A-Za-zÀ-ÖØ-öø-ÿ])',r'\1 ',v)
  v=re.sub(r'(?<=[a-zà-öø-ÿ])(?=\d)',' ',v)
  v=re.sub(r'(\d)%',r'\1 %',v)
  v=re.sub(r'%([A-Za-zÀ-ÖØ-öø-ÿ])',r'% \1',v)
  parts[i]=v
 p.write_text(''.join(parts))
