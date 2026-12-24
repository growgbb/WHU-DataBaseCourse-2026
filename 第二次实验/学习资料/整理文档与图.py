import pathlib,json,html,xml.etree.ElementTree as E
p=pathlib.Path('第二次实验/学习资料');data=json.loads((p/'课件提取.json').read_text(encoding='utf-8'));r=json.loads((p/'核验结果.json').read_text(encoding='utf-8'))
fmt=lambda s:'{'+','.join(s)+'}'
f=p/'01-实验2逐题详解.md'
with f.open('a',encoding='utf-8') as w:
 w.write('\n\n## 逐用例完整机器核验输出\n')
 for name,result in r.items():
  w.write('\n### '+name+'\n\n');w.write('题目输入：\n\n```text\n'+(p/(name+'.txt')).read_text(encoding='utf-8')+'\n```\n\n')
  w.write('全部候选键：'+ '、'.join(fmt(k) for k in result['候选键'])+'。\n\n')
  if name.startswith('第四'):
   w.write('判定：'+('属于3NF' if result['属于3NF'] else '不属于3NF')+'。\n\n最小覆盖：\n\n')
   for x,a in result['最小覆盖']:w.write('- '+fmt(x)+' → '+a+'\n')
   w.write('\n全部非平凡单右部违规FD（每条原因均为左部不是超键且右部非素属性）：\n\n')
   for x,a in result['违规FD']:w.write('- '+fmt(x)+' → '+a+'\n')
   if not result['违规FD']:w.write('无。\n')
   w.write('\n分解及子表投影依赖：\n\n')
   import importlib.util
   spec=importlib.util.spec_from_file_location('m',p/'实验2算法.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);U,F=m.parse((p/(name+'.txt')).read_text(encoding='utf-8'))
   for i,S in enumerate(result['分解'],1):w.write('- R'+str(i)+fmt(S)+'；投影依赖的最小覆盖：'+ '；'.join(fmt(x)+'→'+a for x,a in m.minimal_cover(m.project(frozenset(S),F)))+'。\n')
  if name.startswith('第五'):
   rows=json.loads((p/(name+'-Armstrong关系.json')).read_text(encoding='utf-8'));cols=list(rows[0]);w.write('|'+ '|'.join(cols)+'|\n|'+'|'.join(['---']*len(cols))+'|\n')
   for row in rows:w.write('|'+ '|'.join(str(row[a]) for a in cols)+'|\n')

# ER图统一由修正ER图.py生成
import runpy
runpy.run_path(str(p/'修正ER图.py'))
