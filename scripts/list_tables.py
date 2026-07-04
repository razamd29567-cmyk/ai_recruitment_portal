import sqlite3
p='c:/Users/razam/Desktop/ai_recruitment_portal/recruitment.db'
conn=sqlite3.connect(p)
cur=conn.cursor()
cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
print(cur.fetchall())
conn.close()
