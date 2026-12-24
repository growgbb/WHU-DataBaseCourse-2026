from pathlib import Path
import importlib.util,itertools,json,random
p=Path('第二次实验/学习资料');sp=importlib.util.spec_from_file_location('m',p/'实验2算法.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m)
# 用反模型穷举独立计算蕴含：枚举两行在各列上的相等集合
# 若相等集合遵守所有输入FD，它可作为合法两行关系的相等集合。
def semantic_closure(X,U,F):
 legal=[S for S in m.subsets(U) if all(not x<=S or a in S for x,a in F)]
 return frozenset(a for a in U if all(not X<=S or a in S for S in legal))
rng=random.Random(2310);n=0
for i in range(400):
 U=frozenset('ABCDE'[:3+i%3]);subs=list(m.subsets(U));F=[(rng.choice(subs),rng.choice(sorted(U))) for _ in range(rng.randrange(1,10))]
 for X in subs:assert m.closure(X,F)==semantic_closure(X,U,F)
 G=m.minimal_cover(F)
 assert all(a not in m.closure(x,G[:j]+G[j+1:]) for j,(x,a) in enumerate(G))
 assert all(a not in m.closure(x-{b},G) for x,a in G for b in x)
 keys=[x for x in subs if semantic_closure(x,U,F)==U and all(semantic_closure(x-{a},U,F)!=U for a in x)]
 assert set(keys)==set(m.find_candidate_keys(U,F))
 S=m.decompose_3nf(U,F);assert m.chase_lossless(U,F,S)
 assert all(m.check_3nf(s,m.project(s,F))[0] for s in S)
 P=[fd for s in S for fd in m.project(s,F)];assert all(a in m.closure(x,P) for x,a in F)
 rows=m.armstrong(U,F,{a:list(range(64)) for a in U})
 assert all(m.holds(rows,X,a)==(a in semantic_closure(X,U,F)) for X in subs for a in U)
 n+=1
for f in p.glob('第三题-*.txt'):m.run_case(f.read_text(encoding='utf-8'))
for f in p.glob('第四题-*.txt'):m.run_case(f.read_text(encoding='utf-8'))
for f in p.glob('第五题-?.txt'):
 U,F=m.parse(f.read_text(encoding='utf-8'));rows=json.loads(f.with_name(f.stem+'-Armstrong关系.json').read_text(encoding='utf-8'));assert all(m.holds(rows,X,a)==(a in semantic_closure(X,U,F)) for X in m.subsets(U) for a in U)
print('PASS',n,'independent semantic tests; all supplied cases; saved Armstrong JSON')
