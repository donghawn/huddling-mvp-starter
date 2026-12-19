from pathlib import Path
import json, sys
from datetime import date
from collections import Counter
from urllib.parse import urlparse
root = Path(__file__).resolve().parent
rows = json.loads((root/'cases.json').read_text())
assert len(rows) == 100
for key in ('id','name','story'):
    assert len({r[key] for r in rows}) == 100, key
assert Counter(r['region'] for r in rows) == {'국내':50,'해외':50}
for age in range(20,40):
    assert sorted(Counter(r['region'] for r in rows if r['age']==age).values()) == [2,3], age
for r in rows:
    assert all(r[k] for k in ('source','field','job','tag','type','year','story','ageBasis'))
    assert urlparse(r['url']).scheme=='https' and urlparse(r['url']).netloc
    if r['birthDate']:
        b=date.fromisoformat(r['birthDate'])
        t=list(map(int,r['eventDate'].split('-')))
        assert str(t[0])==r['year']
        if len(t)==2:
            assert b.month!=t[1]
            t.append(1)
        e=date(*t)
        assert e.year-b.year-((e.month,e.day)<(b.month,b.day)) == r['age'], r['name']
    else:
        assert r['eventDate'] is None and r['ageBasis']=='출처에 나이 명시'
    f=root/'cases'/(r['id']+'.json')
    if '--sync' in sys.argv:
        f.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
    assert json.loads(f.read_text())==r
assert len(list((root/'cases').glob('*.json')))==100
print('100 unique records, 5 per age, 50/50, individual copies verified')
