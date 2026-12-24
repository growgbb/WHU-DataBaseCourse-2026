"""独立集合运算对照SQL推荐，并核验边界及约束。"""
from university import University
from datetime import datetime,timedelta
from decimal import Decimal
import json,random
from pathlib import Path
import os
backend=os.environ.get('UNIVERSITY_BACKEND','native')
u=University(backend=backend);checks=[]
def ok(label,condition):
    assert condition,label
    checks.append(label)
def reject(label,fn):
    try:fn()
    except Exception:checks.append(label);return
    raise AssertionError(label)
u.add_department('D','测试院系')
for i in range(8):u.add_student(str(i),'测试'+str(i),'2005-01-01','TEST'+str(i),'虚构')
u.add_course('C','数据库','D',3);u.enroll('0','C');ok('未录入成绩为NULL',u.query('SELECT grade FROM enrollment')[0][0] is None)
u.record_grade('0','C',100);reject('成绩大于100被拒绝',lambda:u.record_grade('0','C',101));reject('重复选课被拒绝',lambda:u.enroll('0','C'));reject('不存在学生被拒绝',lambda:u.enroll('X','C'));reject('未选课不能录成绩',lambda:u.record_grade('1','C',60))
t=datetime(2026,10,30,12);since=t-timedelta(days=30)
edges={('0','2'),('0','3'),('0','4'),('1','2'),('1','3'),('1','4'),('0','5'),('1','5'),('2','3')}
for a,b in sorted(edges):u.add_friend(a,b,since)
reject('反向重复好友拒绝',lambda:u.add_friend('2','0',since));reject('自己加自己拒绝',lambda:u.add_friend('0','0',since))
adj={str(i):set() for i in range(8)}
for a,b in edges:adj[a].add(b);adj[b].add(a)
for at_least in [False,True]:
    expected=[]
    for a in adj:
        for b in adj:
            c=len(adj[a]&adj[b])
            if a<b and b not in adj[a] and (c>=3 if at_least else c==3):expected.append((a,b,c))
    ok('推荐SQL与独立集合对照'+str(at_least),u.recommend(at_least=at_least)==sorted(expected))
ok('4共同好友不属于恰好3',('0','1',4) not in u.recommend());ok('4共同好友属于至少3',('0','1',4) in u.recommend(at_least=True))
u.send_message('m','0','2','你好',t);u.send_message('m2','0','2','再次发送',t);reject('非好友消息拒绝',lambda:u.send_message('m3','0','1','你好',t));reject('空消息拒绝',lambda:u.send_message('m4','0','2',' ',t));reject('好友建立前消息拒绝',lambda:u.send_message('m5','0','2','你好',since-timedelta(seconds=1)))
for i,(amount,at) in enumerate([('400',t-timedelta(days=7)),('350',t-timedelta(days=1)),('250',t),('9999',t-timedelta(days=7,seconds=1)),('9999',t+timedelta(seconds=1))]):u.transfer(str(i),'0','2',amount,at)
ok('累计1000包含两端边界且排除未来',u.large_transfers(t)==[('0',Decimal('1000.00'))]);ok('单笔1000口径不同',u.large_transfers(t,mode='single')==[])
r=u.frequent_transfers(t);ok('恰好三次也命中',r[0][2]==3);ok('最后三次按时间倒序', [x[0] for x in r[0][3]]==['2','1','0'])
u.transfer('extra','0','2','1',t);ok('同时间按编号打破并列且仅三笔',len(u.frequent_transfers(t)[0][3])==3)
reject('非好友转账拒绝',lambda:u.transfer('bad','0','1','1',t));reject('负金额拒绝',lambda:u.transfer('negative','0','2','-1',t));reject('超过两位小数拒绝',lambda:u.transfer('fraction','0','2','1.001',t));reject('重复转账编号拒绝',lambda:u.transfer('0','0','2','1',t))
u.login('l1','0',t);u.login('l2','0',t);ok('同一学生同一时刻可记录多次登录',u.query('SELECT count(*) FROM login_record')[0][0]==2)
u.close();print(backend,'PASS',len(checks))
