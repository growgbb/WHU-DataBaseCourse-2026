"""直接调用业务接口的演示，可重复运行，不产生额外数据库文件。"""
from datetime import datetime
from decimal import Decimal
from university import University


def main():
    # 每次创建新的内存数据库，关闭连接后释放，避免重复编号。
    u = University(':memory:', backend='odbc')
    try:
        print('学生选课与好友交互系统：接口调用演示（ODBC）')
        u.add_department('D01', '测试学院')
        u.add_student('A01', '测试甲', '2005-01-01', 'SYNTHETIC-A01', '虚构地址甲')
        u.add_student('A02', '测试乙', '2005-02-01', 'SYNTHETIC-A02', '虚构地址乙')
        u.add_course('C01', '数据库系统', 'D01', 3)
        print('1. 院系、两名学生及课程录入成功。')

        u.enroll('A01', 'C01')
        u.record_grade('A01', 'C01', '88.50')
        grades = u.query('SELECT * FROM enrollment WHERE sid=?', ('A01',))
        assert grades == [('A01', 'C01', Decimal('88.50'))]
        print('2. 选课及成绩查询：', grades)

        u.add_friend('A01', 'A02', datetime(2026, 10, 1))
        print('3. 好友关系：', u.query('SELECT a,b,since FROM friendship'))
        t = datetime(2026, 10, 29, 10)
        u.send_message('M01', 'A01', 'A02', '一起复习', t)
        print('4. 消息记录：', u.query('SELECT mid,sender,receiver,content FROM message_record'))

        u.transfer('T01', 'A01', 'A02', '1000.00', t)
        u.login('L01', 'A01', t)
        large = u.large_transfers(datetime(2026, 10, 30, 12))
        assert large == [('A01', Decimal('1000.00'))]
        print('5. 近7天累计转出达到1000元的用户：', large)
        print('6. 登录记录：', u.query('SELECT lid,sid,occurred_at FROM login_record'))
        print('接口演示完成。使用独立内存数据库，可直接重复运行，不改变演示库或界面练习库。')
    finally:
        u.close()


if __name__ == '__main__':
    main()
