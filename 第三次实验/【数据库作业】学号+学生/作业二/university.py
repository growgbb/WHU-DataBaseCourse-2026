"""实验三：命令行演示与可调用接口。金额按精确小数保存；单进程教学系统。"""
import sys, csv, random, json, argparse
from pathlib import Path
from datetime import datetime, timedelta
from decimal import Decimal
sys.path.insert(0, str(Path(__file__).parent/'依赖'))
sys.path.insert(0, r'D:\004DataBase\运行环境\实验三\Python依赖')
import duckdb

DDL = '''
CREATE TABLE IF NOT EXISTS department(dept_id VARCHAR PRIMARY KEY, name VARCHAR NOT NULL);
CREATE TABLE IF NOT EXISTS student(sid VARCHAR PRIMARY KEY, name VARCHAR NOT NULL, birth DATE NOT NULL, identity_no VARCHAR UNIQUE NOT NULL, address VARCHAR NOT NULL);
CREATE TABLE IF NOT EXISTS course(cid VARCHAR PRIMARY KEY, name VARCHAR NOT NULL, dept_id VARCHAR NOT NULL REFERENCES department(dept_id), credit INTEGER NOT NULL CHECK(credit>0));
CREATE TABLE IF NOT EXISTS enrollment(sid VARCHAR REFERENCES student(sid), cid VARCHAR REFERENCES course(cid), grade DECIMAL(5,2) CHECK(grade BETWEEN 0 AND 100), PRIMARY KEY(sid,cid));
CREATE TABLE IF NOT EXISTS friendship(a VARCHAR REFERENCES student(sid), b VARCHAR REFERENCES student(sid), since TIMESTAMP NOT NULL, PRIMARY KEY(a,b), CHECK(a<b));
CREATE TABLE IF NOT EXISTS transfer_record(tid VARCHAR PRIMARY KEY, sender VARCHAR NOT NULL REFERENCES student(sid), receiver VARCHAR NOT NULL REFERENCES student(sid), amount DECIMAL(18,2) NOT NULL CHECK(amount>0), occurred_at TIMESTAMP NOT NULL, CHECK(sender<>receiver));
CREATE TABLE IF NOT EXISTS message_record(mid VARCHAR PRIMARY KEY, sender VARCHAR NOT NULL REFERENCES student(sid), receiver VARCHAR NOT NULL REFERENCES student(sid), content VARCHAR NOT NULL CHECK(length(trim(content))>0), occurred_at TIMESTAMP NOT NULL, CHECK(sender<>receiver));
CREATE TABLE IF NOT EXISTS login_record(lid VARCHAR PRIMARY KEY, sid VARCHAR NOT NULL REFERENCES student(sid), occurred_at TIMESTAMP NOT NULL);
CREATE OR REPLACE VIEW friends AS SELECT a AS sid,b AS friend FROM friendship UNION ALL SELECT b,a FROM friendship;
'''

class University:
    def __init__(self, database=':memory:', backend='native'):
        """backend=native直接连接DuckDB；odbc使用作业示例的PyODBC驱动。"""
        self.backend=backend
        if backend=='odbc':
            import pyodbc
            self.conn=pyodbc.connect('DRIVER={DuckDB Driver};DATABASE='+str(database)+';',autocommit=True)
            self.db=self.conn.cursor()
        else:
            self.conn=duckdb.connect(str(database)); self.db=self.conn
        for sql in DDL.split(';'):
            if sql.strip():self.db.execute(sql)
    def close(self):
        if self.backend=='odbc':self.db.close()
        self.conn.close()
    def query(self,sql,args=()):return [tuple(r) for r in self.db.execute(sql,args).fetchall()]
    def add_department(self,dept_id,name):self.db.execute('INSERT INTO department VALUES (?,?)',(dept_id,name))
    def add_student(self,sid,name,birth,identity_no,address):self.db.execute('INSERT INTO student VALUES (?,?,?,?,?)',(sid,name,birth,identity_no,address))
    def add_course(self,cid,name,dept_id,credit):self.db.execute('INSERT INTO course VALUES (?,?,?,?)',(cid,name,dept_id,credit))
    def import_courses(self,path,dept_id='TEST'):
        """原CSV没有院系；调用者显式指定补充院系。整批导入原子提交。"""
        with open(path,encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
        self.db.execute('BEGIN TRANSACTION')
        try:
            for r in rows:self.add_course(r['course_id'],r['course_name'],r.get('department_id') or dept_id,int(r['credit']))
            self.db.execute('COMMIT')
        except Exception:
            self.db.execute('ROLLBACK');raise
        return len(rows)
    def enroll(self,sid,cid):self.db.execute('INSERT INTO enrollment VALUES (?,?,NULL)',(sid,cid))
    def record_grade(self,sid,cid,grade):
        if not self.query('SELECT 1 FROM enrollment WHERE sid=? AND cid=?',(sid,cid)):raise ValueError('必须先选课')
        self.db.execute('UPDATE enrollment SET grade=? WHERE sid=? AND cid=?',(grade,sid,cid))
    def add_friend(self,a,b,occurred_at):
        a,b=sorted((a,b));self.db.execute('INSERT INTO friendship VALUES (?,?,?)',(a,b,occurred_at))
    def _friend(self,a,b,occurred_at):
        if not self.query('SELECT 1 FROM friendship WHERE a=? AND b=? AND since<=?',(*sorted((a,b)),occurred_at)):raise ValueError('操作时双方必须已经成为好友')
    def send_message(self,mid,sender,receiver,content,occurred_at):
        self._friend(sender,receiver,occurred_at)
        self.db.execute('INSERT INTO message_record VALUES (?,?,?,?,?)',(mid,sender,receiver,content,occurred_at))
    def transfer(self,tid,sender,receiver,amount,occurred_at):
        """记录已发生的好友转账；题目未给余额，不虚构扣款或支付系统。"""
        amount=Decimal(str(amount))
        if not amount.is_finite() or amount<=0 or amount!=amount.quantize(Decimal('.01')):raise ValueError('金额必须为正数，最多两位小数')
        self._friend(sender,receiver,occurred_at)
        self.db.execute('INSERT INTO transfer_record VALUES (?,?,?,?,?)',(tid,sender,receiver,amount,occurred_at))
    def login(self,lid,sid,occurred_at):self.db.execute('INSERT INTO login_record VALUES (?,?,?)',(lid,sid,occurred_at))
    def recommend(self,common=3,at_least=False):
        op='>=' if at_least else '='
        return self.query('''SELECT x.sid,y.sid,count(*) AS common_count
          FROM friends x JOIN friends y ON x.friend=y.friend AND x.sid<y.sid
          WHERE NOT EXISTS(SELECT 1 FROM friendship f WHERE f.a=x.sid AND f.b=y.sid)
          GROUP BY x.sid,y.sid HAVING count(*) '''+op+' ? ORDER BY x.sid,y.sid',(common,))
    def large_transfers(self,end,threshold='1000',mode='total'):
        """固定观察时刻前7天，闭区间；按付款人累计，支持单笔口径。"""
        start=end-timedelta(days=7)
        if mode=='single':return self.query('SELECT DISTINCT sender FROM transfer_record WHERE occurred_at BETWEEN ? AND ? AND amount>=? ORDER BY sender',(start,end,Decimal(threshold)))
        if mode!='total':raise ValueError('mode只能是total或single')
        return self.query('SELECT sender,sum(amount) FROM transfer_record WHERE occurred_at BETWEEN ? AND ? GROUP BY sender HAVING sum(amount)>=? ORDER BY sender',(start,end,Decimal(threshold)))
    def frequent_transfers(self,end):
        """同一付款人到同一收款人，7天至少3次；返回每组最后3笔。不用课件外窗口函数。"""
        start=end-timedelta(days=7)
        groups=self.query('SELECT sender,receiver,count(*) FROM transfer_record WHERE occurred_at BETWEEN ? AND ? GROUP BY sender,receiver HAVING count(*)>=3 ORDER BY sender,receiver',(start,end))
        result=[]
        for sender,receiver,n in groups:
            records=self.query('SELECT tid,sender,receiver,amount,occurred_at FROM transfer_record WHERE sender=? AND receiver=? AND occurred_at BETWEEN ? AND ? ORDER BY occurred_at DESC,tid DESC LIMIT 3',(sender,receiver,start,end))
            result.append((sender,receiver,n,records))
        return result

def demo(database,csv_path,backend='native'):
    u=University(database,backend=backend)
    if u.query('SELECT count(*) FROM student')[0][0]:u.close();raise ValueError('演示要求新数据库，避免重复导入；请换一个数据库文件名')
    u.add_department('TEST','测试院系（原CSV未提供院系）')
    n=u.import_courses(csv_path)
    # 大模型设计的合成用户规则；固定种子保证复现。虚构身份证不冒充有效身份证。
    for i in range(500):u.add_student(f'S{i:03}',f'测试学生{i:03}','2005-01-01',f'SYNTHETIC-{i:03}',f'虚构地址{i:03}')
    rng=random.Random(20261030);pairs=[(i,j) for i in range(500) for j in range(i+1,500)];rng.shuffle(pairs)
    for i,j in pairs[:5000]:u.add_friend(f'S{i:03}',f'S{j:03}',datetime(2026,10,1))
    first=u.query('SELECT a,b FROM friendship ORDER BY a,b LIMIT 1')[0];a,b=first
    u.enroll(a,'C001');u.record_grade(a,'C001','88.50');u.send_message('M001',a,b,'合成测试消息',datetime(2026,10,29));u.login('L001',a,datetime(2026,10,30,9))
    for i,amount in enumerate(['400','350','250']):u.transfer(f'T{i:03}',a,b,amount,datetime(2026,10,27+i,10))
    end=datetime(2026,10,30,12)
    stats={'courses':n,'users':500,'friendships':5000,'average_friends':20,'recommendations_exact3':len(u.recommend()),'large':u.large_transfers(end),'frequent':u.frequent_transfers(end),'sample_recommendations':u.recommend()[:10]}
    u.close();print(json.dumps(stats,ensure_ascii=False,indent=2,default=str))

if __name__=='__main__':
    p=argparse.ArgumentParser(description='实验三：初始化、导入并演示全部功能');p.add_argument('--db',default='university.duckdb');p.add_argument('--csv',default=str(Path(__file__).parent/'courses.csv'));p.add_argument('--backend',choices=['native','odbc'],default='native');a=p.parse_args();demo(a.db,a.csv,a.backend)


