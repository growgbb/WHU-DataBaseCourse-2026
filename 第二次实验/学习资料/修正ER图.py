from pathlib import Path
import xml.etree.ElementTree as E,html,shutil,zipfile
p=Path(__file__).parent
root=E.Element('mxfile');d=E.SubElement(root,'diagram',name='课件Chen记法ER图');r=E.SubElement(E.SubElement(d,'mxGraphModel'),'root');E.SubElement(r,'mxCell',id='0');E.SubElement(r,'mxCell',id='1',parent='0')
sv=['<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="2100" viewBox="0 0 2400 2100"><rect width="2400" height="2100" fill="white"/>'];shapes={};counter=1
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(2400,2100),'white');dr=ImageDraw.Draw(im);font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',19)

def node(label,x,y,w,h,kind='rect',pk=False):
 global counter
 counter+=1;i=str(counter);shapes[i]=(x,y,w,h)
 style={'rect':'rounded=0;','ellipse':'ellipse;','diamond':'rhombus;','text':'shape=text;'}[kind]+'html=1;whiteSpace=wrap;fontSize=19;fillColor=#ffffff;strokeColor=#222222;'
 c=E.SubElement(r,'mxCell',id=i,value='<u>'+label+'</u>' if pk else label,style=style,vertex='1',parent='1');E.SubElement(c,'mxGeometry',x=str(x),y=str(y),width=str(w),height=str(h),attrib={'as':'geometry'})
 if kind=='rect':sv.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="white" stroke="#222"/>');dr.rectangle((x,y,x+w,y+h),outline='#222',width=2)
 if kind=='ellipse':sv.append(f'<ellipse cx="{x+w/2}" cy="{y+h/2}" rx="{w/2}" ry="{h/2}" fill="white" stroke="#222"/>');dr.ellipse((x,y,x+w,y+h),outline='#222',width=2)
 if kind=='diamond':
  pts=[(x+w/2,y),(x+w,y+h/2),(x+w/2,y+h),(x,y+h/2)];sv.append('<polygon points="'+' '.join(f'{a},{b}' for a,b in pts)+'" fill="white" stroke="#222"/>');dr.polygon(pts,outline='#222',width=2)
 sv.append(f'<text x="{x+w/2}" y="{y+h/2+7}" text-anchor="middle" font-family="Microsoft YaHei" font-size="17"'+(' text-decoration="underline"' if pk else '')+'>'+html.escape(label)+'</text>');dr.text((x+w/2,y+h/2),label,fill='#111',font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',15) if len(label)>8 and kind=='ellipse' else font,anchor='mm')
 if pk:
  length=dr.textlength(label,font=font);dr.line((x+w/2-length/2,y+h/2+12,x+w/2+length/2,y+h/2+12),fill='#111')
 return i
def edge(a,b,label=''):
 global counter
 x,y,w,h=shapes[a];xx,yy,ww,hh=shapes[b];cx,cy=x+w/2,y+h/2;dx,dy=xx+ww/2-cx,yy+hh/2-cy
 def cut(w,h,dx,dy):return min(w/2/abs(dx) if dx else 1e9,h/2/abs(dy) if dy else 1e9)
 t=cut(w,h,dx,dy);tt=cut(ww,hh,dx,dy);a1,b1=cx+dx*t,cy+dy*t;a2,b2=cx+dx*(1-tt),cy+dy*(1-tt)
 sv.append(f'<line x1="{a1}" y1="{b1}" x2="{a2}" y2="{b2}" stroke="#333"/>');dr.line((a1,b1,a2,b2),fill='#333',width=1)
 if label:
  lx=(a1+a2)/2+(24 if abs(dx)<1 else 0);ly=(b1+b2)/2-12
  sv.append(f'<text x="{lx}" y="{ly}" text-anchor="middle" font-size="17">{label}</text>');dr.text((lx,ly),label,font=font,fill='#111',anchor='mm')
 counter+=1;c=E.SubElement(r,'mxCell',id=str(counter),value=label,style='endArrow=none;html=1;fontSize=19;',edge='1',parent='1',source=a,target=b);E.SubElement(c,'mxGeometry',relative='1',attrib={'as':'geometry'})
def entity(name,cx,y,attrs):
 a=node(name,cx-100,y,200,70)
 for j,(text,pk) in enumerate(attrs):
  n=len(attrs);ax=cx+(j-(n-1)/2)*155-75
  b=node(text,ax,y-170,150,56,'ellipse',pk);edge(a,b)
 return a
a=entity('卖家',400,330,[('账号标识',1),('店铺名称',0)]);b=entity('企业认证资料',2000,330,[('统一社会信用代码',1),('企业名称',0),('法定代表人',0),('注册资本',0)]);c=node('提交',1125,315,150,100,'diamond');edge(a,c,'1');edge(c,b,'1')
a=entity('买家',400,820,[('买家编号',1),('昵称',0),('注册邮箱',0)]);b=entity('订单',1200,820,[('订单编号',1),('下单时间',0),('收货地址',0),('支付状态',0)]);c=entity('物流运单',2000,820,[('运单编号',1),('承运商',0),('物流费用',0)]);ab=node('创建',725,805,150,100,'diamond');bc=node('服务',1525,805,150,100,'diamond');edge(a,ab,'1');edge(ab,b,'N');edge(b,bc,'1');edge(bc,c,'1')
a=entity('商品',400,1390,[('商品编号',1),('商品名称',0),('商品毛重',0),('申报价值',0)]);b=entity('上架记录',1200,1390,[('商品编号',1),('站点编号',1),('上架批次号',1),('上架时间',0),('销售价格',0)]);c=entity('站点',2000,1390,[('站点编号',1),('站点名称',0),('销售币种',0)]);ab=node('对应商品',725,1375,150,100,'diamond');bc=node('上架于',1525,1375,150,100,'diamond');edge(a,ab,'1');edge(ab,b,'N');edge(b,bc,'N');edge(bc,c,'1')
w=entity('海外仓',2000,1810,[('仓库编号',1),('仓库名称',0),('所在国家',0),('仓库地址',0)]);stock=node('存放',325,1795,150,100,'diamond');edge(a,stock,'M');edge(stock,w,'N');q=node('当前库存数量',300,1960,200,60,'ellipse');edge(stock,q)
sv.append('</svg>');(p/'第一题ER图.svg').write_text(''.join(sv),encoding='utf-8');E.ElementTree(root).write(p/'第一题ER图.drawio',encoding='utf-8',xml_declaration=True);im.save(p/'第一题ER图.png')
old='图用实体框列出属性，以连线表示联系，主键带下划线。概念和基数与第8章相同，列属性的画法便于阅读；若老师要求严格Chen记法，可把框内每个属性改成外接椭圆、把联系名称改成菱形，基数不变。'
new='图严格采用《8——数据库设计》第7—8、11、24页的Chen记法：矩形表示实体，椭圆表示属性，菱形表示联系，两侧标注1、N或M，主键属性文字加下划线。当前库存数量的椭圆连接存放联系的菱形；上架记录以独立实体保留批次，其商品编号、站点编号、上架批次号共同组成组合主键。'
for f in p.parent.rglob('*.md'):
 s=f.read_text(encoding='utf-8-sig');s=s.replace(old,new).replace('![环球购ER图](第一题ER图.svg)','![环球购ER图](第一题ER图.png)');f.write_text(s,encoding='utf-8')
for f in p.glob('第一题ER图.*'):shutil.copy2(f,p.parent/'提交版'/f.name)
# 旧整理脚本只执行文档结果整理，不再允许重建旧图
f=p/'整理文档与图.py';s=f.read_text(encoding='utf-8-sig');idx=s.find('# 图：');s=s[:idx]+"\n# ER图统一由修正ER图.py生成\nimport runpy\nrunpy.run_path(str(p/'修正ER图.py'))\n" if idx>=0 else s;f.write_text(s,encoding='utf-8')
with zipfile.ZipFile(p.parent/'实验2-提交材料.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in (p.parent/'提交版').iterdir():
  if f.is_file() and f.name!='实验2-提交答案.md':z.write(f,f.name)
print('已同步图、报告、讲解、生成脚本与提交包')

