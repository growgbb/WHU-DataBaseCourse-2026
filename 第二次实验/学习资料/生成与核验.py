import pathlib,json,importlib.util,random
p=pathlib.Path('第二次实验/学习资料');s=importlib.util.spec_from_file_location('alg',p/'实验2算法.py');m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
data=json.loads((p/'课件提取.json').read_text(encoding='utf-8'));report={}
for section,start,end in [('第三题',8,10),('第四题',13,17),('第五题',19,21)]:
 for page in range(start,end+1):
  lines=data['数据库系统课程实验课-2'][page-1].splitlines();begin=next(i for i,x in enumerate(lines) if ',' in x and '->' not in x and '，' not in x);text='\n'.join(x for x in lines[begin:] if ',' in x or '->' in x)
  name=f'{section}-{chr(97+page-start)}';(p/(name+'.txt')).write_text(text,encoding='utf-8');U,F=m.parse(text);r=m.run_case(text)
  if section=='第五题':
   count=max(1,2*sum(m.closure(x,F)==x and x!=U for x in m.subsets(U)))
   pools={'商品编号':[f'SKU{i:04}' for i in range(1,count+1)],'品牌':[f'环球品牌{i:02}' for i in range(1,count+1)],'原产国':['中国','日本','德国','法国','美国','英国','韩国','意大利','加拿大','澳大利亚','西班牙','葡萄牙','荷兰','瑞典','瑞士','奥地利','丹麦','芬兰','挪威','比利时','巴西','墨西哥','印度','越南','泰国','马来西亚','新加坡','印度尼西亚','新西兰','波兰','捷克','匈牙利'],'关税税率':[f'{i/10:.1f}%' for i in range(count)],'仓库编号':[f'WH{i:03}' for i in range(count)],'仓库名称':[f'环球海外仓{i:03}' for i in range(count)],'库存数量':list(range(100,100+count)),'订单编号':[f'ORD{i:05}' for i in range(count)],'买家编号':[f'BUY{i:05}' for i in range(count)],'收货国家':['中国','日本','德国','法国','美国','英国','韩国','意大利','加拿大','澳大利亚','西班牙','葡萄牙','荷兰','瑞典','瑞士','奥地利','丹麦','芬兰','挪威','比利时','巴西','墨西哥','印度','越南','泰国','马来西亚','新加坡','印度尼西亚','新西兰','波兰','捷克','匈牙利'],'承运商':[f'环球物流{i:02}' for i in range(count)]}
   domains={a:pools[a][:count] for a in U};(p/(name+'-LLM域值.json')).write_text(json.dumps(domains,ensure_ascii=False,indent=2),encoding='utf-8');rows=m.armstrong(U,F,domains)
   assert all(m.holds(rows,x,a)==(a in m.closure(x,F)) for x in m.subsets(U) for a in U)
   (p/(name+'-Armstrong关系.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8');r['Armstrong行数']=len(rows);r['域值数']=count
  report[name]=r
# 独立穷举键、随机FD、chase和投影检查
random.seed(2026)
for i in range(120):
 U=frozenset('ABCD');F=[(random.choice(list(m.subsets(U))),random.choice(sorted(U))) for j in range(random.randrange(8))]
 brute=[x for x in m.subsets(U) if m.closure(x,F)==U and all(m.closure(x-{a},F)!=U for a in x)]
 assert set(brute)==set(m.find_candidate_keys(U,F))
 text='A,B,C,D\n'+'\n'.join(','.join(sorted(x))+'->'+a for x,a in F);m.run_case(text)
 domains={a:list(range(32)) for a in U};rows=m.armstrong(U,F,domains)
 assert all(m.holds(rows,x,a)==(a in m.closure(x,F)) for x in m.subsets(U) for a in U)
(p/'核验结果.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:{x:v for x,v in r.items() if x!='违规FD'} for k,r in report.items()},ensure_ascii=True,indent=2))
