from itertools import combinations
import json,sys,pathlib,csv,random
BASE=pathlib.Path(__file__).parent

def subsets(U):
 u=sorted(U)
 for n in range(len(u)+1):
  for x in combinations(u,n): yield frozenset(x)

def parse(text):
 lines=[s.strip() for s in text.strip().splitlines() if s.strip()]
 U=frozenset(a.strip() for a in lines[0].split(','));F=[]
 for line in lines[1:]:
  l,r=line.split('->');x=frozenset(a.strip() for a in l.split(',') if a.strip())
  for a in r.split(','):
   a=a.strip()
   if not x<=U or a not in U: raise ValueError('依赖中出现未知属性')
   F.append((x,a))
 return U,F

def closure(X,F):
 result=set(X)
 while True:
  old=set(result)
  for x,a in F:
   if x<=result:result.add(a)
  if result==old:return frozenset(result)

def find_candidate_keys(U,F):
 required=frozenset(U)-{a for _,a in F};keys=[]
 for extra in subsets(set(U)-required):
  x=required|extra
  if any(k<=x for k in keys):continue
  if closure(x,F)>=set(U):keys.append(x)
 return keys

def minimal_cover(F):
 G=list(dict.fromkeys((frozenset(x),a) for x,a in F if a not in x))
 for i in range(len(G)):
  x,a=G[i]
  for b in sorted(x):
   if a in closure(x-{b},G):x=x-{b};G[i]=(x,a)
 i=0
 while i<len(G):
  x,a=G[i]
  if a in closure(x,G[:i]+G[i+1:]):G.pop(i)
  else:i+=1
 return list(dict.fromkeys(G))

def check_3nf(U,F):
 keys=find_candidate_keys(U,F);prime=set().union(*keys)
 # 枚举F+的全部非平凡单右部依赖，而非仅检查输入列表。
 bad=[(x,a) for x in subsets(U) if closure(x,F)!=frozenset(U) for a in sorted(closure(x,F)-x-prime)]
 return not bad,bad

def project(S,F):
 return [(x,a) for x in subsets(S) for a in sorted((closure(x,F)&S)-x)]

def decompose_3nf(U,F):
 if check_3nf(U,F)[0]:return [frozenset(U)]
 G=minimal_cover(F);groups={}
 for x,a in G:groups.setdefault(x,set(x)).add(a)
 schemas=list(set(frozenset(s) for s in groups.values()))
 schemas=[s for s in schemas if not any(s<t for t in schemas)]
 keys=find_candidate_keys(U,F)
 if not any(k<=s for k in keys for s in schemas):schemas.append(keys[0])
 return sorted(schemas,key=lambda s:tuple(sorted(s)))

def armstrong(U,F,domains):
 closed=[x for x in subsets(U) if closure(x,F)==x and x!=frozenset(U)]
 # 基准行全用第0个值；每个闭集外使用该行独享的非0值。
 needed=len(closed)+1
 for a in U:
  if a not in domains or len(domains[a])<needed or len(set(domains[a]))!=len(domains[a]):raise ValueError(f'{a}的域需要至少{needed}个互不重复的值')
 rows=[{a:domains[a][0] for a in U}]
 for i,C in enumerate(closed):
  rows.append({a:domains[a][0 if a in C else i+1] for a in U})
 return rows

def holds(rows,X,a):
 seen={}
 for row in rows:
  k=tuple(row[b] for b in sorted(X))
  if k in seen and seen[k]!=row[a]:return False
  seen[k]=row[a]
 return True

def chase_lossless(U,F,schemas):
 u=sorted(U);t=[[('a',a) if a in s else ('b',i,a) for a in u] for i,s in enumerate(schemas)]
 changed=True
 while changed:
  changed=False
  for x,a in F:
   j=u.index(a)
   for i in range(len(t)):
    for k in range(i):
     if all(t[i][u.index(b)]==t[k][u.index(b)] for b in x) and t[i][j]!=t[k][j]:
      p,q=t[i][j],t[k][j];winner=p if p[0]=='a' else q;loser=q if winner==p else p
      for row in t:
       for c in range(len(u)):
        if row[c]==loser:row[c]=winner
      changed=True
 return any(all(row[j]==('a',a) for j,a in enumerate(u)) for row in t)

def run_case(text):
 U,F=parse(text);S=decompose_3nf(U,F);G=minimal_cover(F)
 assert all(closure(x,F)==closure(x,G) for x in subsets(U))
 assert all(check_3nf(s,project(s,F))[0] for s in S)
 P=[fd for s in S for fd in project(s,F)]
 assert all(a in closure(x,P) for x,a in F)
 assert chase_lossless(U,F,S)
 return {'候选键':[sorted(k) for k in find_candidate_keys(U,F)],'属于3NF':check_3nf(U,F)[0],'最小覆盖':[(sorted(x),a) for x,a in G],'违规FD':[(sorted(x),a) for x,a in check_3nf(U,F)[1]],'违规原因':[{'依赖':','.join(sorted(x))+'->'+a,'原因':'左部{'+','.join(sorted(x))+'}不是超键，且右部属性'+a+'不是素属性'} for x,a in check_3nf(U,F)[1]],'分解':[sorted(s) for s in S]}

def print_3nf_result(U, F):
    """按题目要求紧凑展示全部结果，FD右部采用单属性形式。"""
    fmt = lambda attrs: ','.join(sorted(attrs)) if attrs else '∅'
    keys = find_candidate_keys(U, F)
    ok, bad = check_3nf(U, F)
    G = minimal_cover(F)
    schemas = decompose_3nf(U, F)
    # 输出前执行等价、子关系范式、依赖保持和无损检查。
    if not all(closure(X, F) == closure(X, G) for X in subsets(U)):
        raise AssertionError('最小覆盖不等价')
    projected = [fd for S in schemas for fd in project(S, F)]
    if not all(check_3nf(S, project(S, F))[0] for S in schemas):
        raise AssertionError('子关系不满足3NF')
    if not all(a in closure(X, projected) for X, a in F):
        raise AssertionError('分解不保持依赖')
    if not chase_lossless(U, F, schemas):
        raise AssertionError('分解不是无损连接')
    print('候选键：' + '；'.join('{' + fmt(k) + '}' for k in keys))
    print('判定结论：' + ('属于3NF' if ok else '不属于3NF'))
    print('最小覆盖：' + '；'.join(fmt(X) + '->' + a for X, a in G))
    print(f'违规FD（共{len(bad)}条）：')
    if not bad:
        print('  无')
    for i, (X, a) in enumerate(bad, 1):
        print(f'  {i}. {fmt(X)}->{a}；原因：左部非超键，右部非素属性')
    print('分解结果：' if not ok else '关系结果（已满足3NF，保留原关系）：')
    for i, S in enumerate(schemas, 1):
        local = minimal_cover(project(S, F))
        fds = '；'.join(fmt(X) + '->' + a for X, a in local) or '无非平凡函数依赖'
        print(f'  R{i}({fmt(S)})  FD：{fds}')
    print('验证：最小覆盖等价、各子关系满足3NF、保持依赖、无损连接，均通过。')
    print('注：子关系FD以投影依赖的最小覆盖表示。')


if __name__=='__main__':
 if len(sys.argv)>1:
  text=pathlib.Path(sys.argv[1]).read_text(encoding='utf-8');U,F=parse(text)
  if len(sys.argv)>2 and sys.argv[2]=='keys':
   for k in find_candidate_keys(U,F):print(','.join(sorted(k)))
  elif len(sys.argv)>3 and sys.argv[2]=='armstrong':
   domains=json.loads(pathlib.Path(sys.argv[3]).read_text(encoding='utf-8'));rows=armstrong(U,F,domains)
   assert all(holds(rows,x,a)==(a in closure(x,F)) for x in subsets(U) for a in U)
   print(json.dumps(rows,ensure_ascii=False,indent=2))
  else:print_3nf_result(U,F)
