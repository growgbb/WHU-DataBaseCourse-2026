"""学生选课与好友交互系统的Tkinter桌面入口。"""
from pathlib import Path
from datetime import datetime
import json, shutil, tkinter as tk
from tkinter import ttk, filedialog, messagebox
from university import University

ROOT=Path(__file__).resolve().parent
# 名称、业务接口、输入字段、默认示例；空白字段不会被静默替换。
ACTIONS={
 '查看数据概况': ('overview',[]),
 '查看学生': ('students',[]), '查看课程': ('courses',[]),
 '查看选课成绩': ('grades',[]),
 '录入院系': ('add_department',[('dept_id','院系编号','D02'),('name','院系名称','测试学院')]),
 '录入学生': ('add_student',[('sid','学号','S500'),('name','姓名','测试新生'),('birth','出生日期','2005-01-01'),('identity_no','身份证字段（测试值）','SYNTHETIC-500'),('address','地址','虚构地址')]),
 '录入课程': ('add_course',[('cid','课程号','C081'),('name','课程名称','测试课程'),('dept_id','院系编号','TEST'),('credit','学分','3')]),
 '导入课程CSV': ('import_courses',[('path','CSV路径',str(ROOT/'courses.csv')),('dept_id','缺失院系时使用','TEST')]),
 '学生选课': ('enroll',[('sid','学号','S001'),('cid','课程号','C001')]),
 '录入成绩': ('record_grade',[('sid','学号','S001'),('cid','课程号','C001'),('grade','成绩（0—100）','90')]),
 '添加好友': ('add_friend',[('a','学生1','S001'),('b','学生2','S499'),('occurred_at','成为好友时间','2026-10-30 10:00:00')]),
 '发送消息': ('send_message',[('mid','消息编号','M002'),('sender','发送人','S000'),('receiver','接收人','S051'),('content','消息内容','你好'),('occurred_at','发送时间','2026-10-30 10:00:00')]),
 '记录转账': ('transfer',[('tid','转账编号','T003'),('sender','付款人','S000'),('receiver','收款人','S051'),('amount','金额','10.00'),('occurred_at','转账时间','2026-10-30 10:00:00')]),
 '记录登录': ('login',[('lid','登录编号','L002'),('sid','学号','S000'),('occurred_at','登录时间','2026-10-30 10:00:00')]),
 '好友推荐': ('recommend',[('common','共同好友数量','3'),('at_least','至少数量（true/false）','false')]),
 '大额转账查询': ('large_transfers',[('end','观察时刻','2026-10-30 12:00:00'),('threshold','金额阈值','1000'),('mode','口径（total/single）','total')]),
 '频繁转账查询': ('frequent_transfers',[('end','观察时刻','2026-10-30 12:00:00')]),
}

def convert(key,value):
    if key in ('occurred_at','end'):return datetime.fromisoformat(value)
    if key in ('common','credit'):return int(value)
    if key=='at_least':
        if value.lower() not in ('true','false'):raise ValueError('至少数量只能填写true或false')
        return value.lower()=='true'
    return value

class App:
    def __init__(self,window):
        self.window=window;self.u=None;self.inputs={}
        window.title('学生选课与好友交互系统');window.geometry('1100x800');window.minsize(850,650)
        ttk.Style().configure('TLabel',font=('Microsoft YaHei',10))
        panel=ttk.Frame(window,padding=16);panel.pack(fill='both',expand=True)
        ttk.Label(panel,text='学生选课与好友交互系统',font=('Microsoft YaHei',19,'bold')).pack(anchor='w')
        ttk.Label(panel,text='演示数据库只读展示为基准；首次启动自动复制为界面练习库，所有录入写入练习库。').pack(anchor='w',pady=(5,12))
        row=ttk.Frame(panel);row.pack(fill='x')
        self.path=tk.StringVar(value=str(ROOT/'界面练习.duckdb'))
        ttk.Entry(row,textvariable=self.path).pack(side='left',fill='x',expand=True)
        ttk.Button(row,text='选择数据库',command=self.choose).pack(side='left',padx=6)
        self.backend=tk.StringVar(value='native');ttk.Combobox(row,textvariable=self.backend,values=['native','odbc'],state='readonly',width=9).pack(side='left')
        ttk.Button(row,text='连接',command=self.connect).pack(side='left',padx=6)
        selector=ttk.Frame(panel);selector.pack(fill='x',pady=12)
        ttk.Label(selector,text='选择功能').pack(side='left')
        self.action=tk.StringVar(value='查看数据概况')
        combo=ttk.Combobox(selector,textvariable=self.action,values=list(ACTIONS),state='readonly',width=30);combo.pack(side='left',padx=8);combo.bind('<<ComboboxSelected>>',lambda _:self.form())
        ttk.Button(selector,text='执行',command=self.execute).pack(side='left')
        self.fields=ttk.LabelFrame(panel,text='操作参数',padding=10);self.fields.pack(fill='x');self.form()
        ttk.Label(panel,text='执行结果（查询返回完整结果；重复编号或无效参数会提示错误）').pack(anchor='w',pady=(12,4))
        box=ttk.Frame(panel);box.pack(fill='both',expand=True)
        self.output=tk.Text(box,wrap='none',font=('Consolas',11));self.output.pack(side='left',fill='both',expand=True)
        scroll=ttk.Scrollbar(box,command=self.output.yview);scroll.pack(side='right',fill='y');self.output.configure(yscrollcommand=scroll.set)
        self.status=tk.StringVar(value='未连接');ttk.Label(panel,textvariable=self.status).pack(anchor='w',pady=5)
        window.protocol('WM_DELETE_WINDOW',self.close)
        self.connect()
    def choose(self):
        p=filedialog.askopenfilename(filetypes=[('DuckDB数据库','*.duckdb'),('全部文件','*.*')])
        if p:self.path.set(p)
    def connect(self):
        try:
            if self.u:self.u.close();self.u=None
            p=Path(self.path.get()).resolve()
            if p==ROOT/'界面练习.duckdb' and not p.exists():shutil.copy2(ROOT/'university.duckdb',p)
            self.u=University(p,self.backend.get());self.status.set('已连接 '+str(p)+' | '+self.backend.get());self.execute()
        except Exception as e:messagebox.showerror('连接失败',str(e))
    def form(self):
        for w in self.fields.winfo_children():w.destroy()
        self.inputs={}
        for i,(key,label,default) in enumerate(ACTIONS[self.action.get()][1]):
            ttk.Label(self.fields,text=label).grid(row=i,column=0,sticky='w',padx=5,pady=3)
            value=tk.StringVar(value=default);self.inputs[key]=value
            ttk.Entry(self.fields,textvariable=value,width=70).grid(row=i,column=1,sticky='ew',padx=5,pady=3)
        self.fields.columnconfigure(1,weight=1)
    def execute(self):
        if not self.u:messagebox.showwarning('未连接','请先连接数据库');return
        method,_=ACTIONS[self.action.get()]
        try:
            params={k:convert(k,v.get().strip()) for k,v in self.inputs.items()}
            if method=='overview':
                result={t:self.u.query('SELECT count(*) FROM '+t)[0][0] for t in ['student','course','friendship','enrollment','message_record','transfer_record','login_record']}
                result['平均好友数']=2*result['friendship']/result['student'] if result['student'] else 0
            elif method=='students':result=self.u.query('SELECT sid,name,birth,address FROM student ORDER BY sid')
            elif method=='courses':result=self.u.query('SELECT * FROM course ORDER BY cid')
            elif method=='grades':result=self.u.query('SELECT * FROM enrollment ORDER BY sid,cid')
            else:
                result=getattr(self.u,method)(**params)
                if result is None:result={'状态':'操作成功','功能':self.action.get(),'参数':params}
            self.output.delete('1.0','end');self.output.insert('end',json.dumps(result,ensure_ascii=False,indent=2,default=str))
        except Exception as e:messagebox.showerror('操作失败',str(e))
    def close(self):
        if self.u:self.u.close()
        self.window.destroy()

if __name__=='__main__':App(tk.Tk()).window.mainloop()
