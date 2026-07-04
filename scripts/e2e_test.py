import requests
import sqlite3
import sys
import time

BASE = 'http://127.0.0.1:5000'
import os

DB = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'recruitment.db'))

report = []

def ok(step, msg):
    print(f"[OK] {step}: {msg}")
    report.append((step, True, msg))

def fail(step, msg):
    print(f"[FAIL] {step}: {msg}")
    report.append((step, False, msg))


def query_db(query, params=()):
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    cur.execute(query, params)
    rows = cur.fetchall()
    conn.close()
    return rows

try:
    # 1. Register Recruiter
    r_sess = requests.Session()
    rec = {'username': 'e2e_rec', 'email': 'e2e_rec@example.test', 'password': 'Secret123', 'confirm_password': 'Secret123', 'user_type': 'recruiter'}
    r = r_sess.post(f'{BASE}/api/register', json=rec, timeout=10)
    if r.status_code == 200:
        ok('Register Recruiter', r.json().get('user',{}).get('email',''))
    else:
        fail('Register Recruiter', f'status {r.status_code} {r.text}'); raise SystemExit(1)

    # 2. Login Recruiter (ensure session)
    r = r_sess.post(f'{BASE}/api/login', json={'email': rec['email'], 'password': rec['password']}, timeout=10)
    if r.status_code == 200:
        ok('Login Recruiter', r.json().get('user',{}).get('email',''))
    else:
        fail('Login Recruiter', r.text); raise SystemExit(1)

    # 3. Create Job
    job_payload = {'title':'E2E Test Job','description':'E2E Description','job_type':'Full-time','company':'E2E Co','location':'Remote','salary_min':50000,'salary_max':70000}
    r = r_sess.post(f'{BASE}/api/jobs', json=job_payload, timeout=10)
    if r.status_code == 201:
        job = r.json().get('job')
        job_id = job.get('id')
        ok('Create Job', f"id={job_id}")
    else:
        fail('Create Job', f'status {r.status_code} {r.text}'); raise SystemExit(1)

    # 4. View Job in Dashboard
    r = r_sess.get(f'{BASE}/api/dashboard', timeout=10)
    if r.status_code == 200 and any(j['id']==job_id for j in r.json().get('jobs',[])):
        ok('View Job in Dashboard', f'job_id_present={job_id}')
    else:
        fail('View Job in Dashboard', r.text); raise SystemExit(1)

    # 5. Logout Recruiter
    r = r_sess.post(f'{BASE}/api/logout', timeout=10)
    if r.status_code == 200:
        ok('Logout Recruiter', 'logged out')
    else:
        fail('Logout Recruiter', r.text); raise SystemExit(1)

    # 6. Register Candidate
    c_sess = requests.Session()
    cand = {'username': 'e2e_cand', 'email': 'e2e_cand@example.test', 'password': 'Secret123', 'confirm_password': 'Secret123', 'user_type': 'candidate'}
    r = c_sess.post(f'{BASE}/api/register', json=cand, timeout=10)
    if r.status_code == 200:
        ok('Register Candidate', r.json().get('user',{}).get('email',''))
    else:
        fail('Register Candidate', r.text); raise SystemExit(1)

    # 7. Login Candidate
    r = c_sess.post(f'{BASE}/api/login', json={'email': cand['email'], 'password': cand['password']}, timeout=10)
    if r.status_code == 200:
        ok('Login Candidate', r.json().get('user',{}).get('email',''))
    else:
        fail('Login Candidate', r.text); raise SystemExit(1)

    # get candidate id
    r = c_sess.get(f'{BASE}/api/user', timeout=10)
    candidate_id = r.json().get('user',{}).get('id')

    # 8. Browse Jobs
    r = c_sess.get(f'{BASE}/api/jobs', timeout=10)
    if r.status_code == 200 and any(j['id']==job_id for j in r.json().get('jobs',[])):
        ok('Browse Jobs', f'found job {job_id}')
    else:
        fail('Browse Jobs', r.text); raise SystemExit(1)

    # 9. Apply to Job
    r = c_sess.post(f'{BASE}/api/apply', json={'job_id': job_id, 'cover_letter':'Automated apply'}, timeout=10)
    if r.status_code == 201:
        app = r.json().get('application')
        app_id = app.get('id')
        ok('Apply to Job', f'application_id={app_id}')
    else:
        fail('Apply to Job', r.text); raise SystemExit(1)

    # wait briefly for DB writes
    time.sleep(0.5)

    # 10. Verify Application in Database
    rows = query_db('SELECT * FROM applications WHERE id = ?', (app_id,))
    if rows and rows[0]['job_id']==job_id and rows[0]['candidate_id']==candidate_id:
        ok('Verify Application in DB', f'application={app_id} present')
    else:
        fail('Verify Application in DB', 'not found'); raise SystemExit(1)

    # 11. Recruiter Login Again
    r_sess2 = requests.Session()
    r = r_sess2.post(f'{BASE}/api/login', json={'email': rec['email'], 'password': rec['password']}, timeout=10)
    if r.status_code == 200:
        ok('Recruiter Login Again', rec['email'])
    else:
        fail('Recruiter Login Again', r.text); raise SystemExit(1)

    # 12. Verify Candidate Application (via DB)
    rows = query_db('SELECT * FROM applications WHERE job_id = ? AND candidate_id = ?', (job_id, candidate_id))
    if rows:
        ok('Verify Candidate Application', f'count={len(rows)}')
    else:
        fail('Verify Candidate Application', 'none'); raise SystemExit(1)

    # 13. Edit Job
    r = r_sess2.put(f'{BASE}/api/jobs/{job_id}', json={'title':'E2E Test Job - Edited'}, timeout=10)
    if r.status_code == 200 and r.json().get('job',{}).get('title')=='E2E Test Job - Edited':
        ok('Edit Job', 'title updated')
    else:
        fail('Edit Job', r.text); raise SystemExit(1)

    # 14. Delete Job
    r = r_sess2.delete(f'{BASE}/api/jobs/{job_id}', timeout=10)
    if r.status_code == 200:
        ok('Delete Job', 'deleted')
    else:
        fail('Delete Job', r.text); raise SystemExit(1)

    # 15. Verify Delete in Database
    rows = query_db('SELECT * FROM jobs WHERE id = ?', (job_id,))
    apps = query_db('SELECT * FROM applications WHERE job_id = ?', (job_id,))
    if not rows and not apps:
        ok('Verify Delete in DB', 'job and applications removed')
    else:
        fail('Verify Delete in DB', f'jobs_found={len(rows)} apps_found={len(apps)}'); raise SystemExit(1)

    print('\nE2E Test Completed Successfully')
    sys.exit(0)

except Exception as e:
    print('\nE2E Test encountered an error:', e)
    sys.exit(2)
