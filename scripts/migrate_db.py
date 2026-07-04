import sqlite3

import os

DB = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'recruitment.db'))
conn = sqlite3.connect(DB)
cur = conn.cursor()

cur.execute("PRAGMA table_info(applications)")
cols = [r[1] for r in cur.fetchall()]
print('Existing application columns:', cols)

needed = {
    'resume_path': 'TEXT',
    'cover_letter': 'TEXT',
    'status': "TEXT DEFAULT 'Pending'",
    'match_score': 'REAL',
    'created_at': "DATETIME"
}

for col, coltype in needed.items():
    if col not in cols:
        try:
            cur.execute(f'ALTER TABLE applications ADD COLUMN {col} {coltype}')
            print('Added column', col)
        except Exception as e:
            print('Failed to add', col, e)

conn.commit()
conn.close()
print('Migration complete')
