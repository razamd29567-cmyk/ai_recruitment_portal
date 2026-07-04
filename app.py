from flask import Flask, request, session, jsonify, g
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
from functools import wraps
from datetime import datetime
import random

app = Flask(__name__)
app.secret_key = os.environ.get('FLASK_SECRET', 'change-this-secret')
# Allow cross-site cookies in development; for production use HTTPS and set SECURE=True
app.config.update(
    SESSION_COOKIE_SAMESITE='None',
    SESSION_COOKIE_SECURE=False,
    SESSION_COOKIE_HTTPONLY=True,
)

DATABASE = os.path.join(os.path.dirname(__file__), 'recruitment.db')
ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5000',
    'http://127.0.0.1:5000',

]


# Enable CORS for API routes with credentials support
CORS(app, resources={r"/api/*": {"origins": ALLOWED_ORIGINS}}, supports_credentials=True)

def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        # Ensure foreign key constraints are enforced for each connection
        db.execute('PRAGMA foreign_keys = ON')
        db.row_factory = sqlite3.Row
    return db


@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()


def init_db():
    db = sqlite3.connect(DATABASE)
    db.execute('PRAGMA foreign_keys = ON')
    with open('database.sql', 'r', encoding='utf-8') as f:
        db.executescript(f.read())
    db.commit()
    db.close()


def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function


@app.route('/')
def index():
    return jsonify({'message': 'AI Recruitment Portal backend API'})


@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    username = data.get('username', '').strip()
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    confirm_password = data.get('confirm_password') or ''
    user_type = (data.get('user_type') or '').strip().lower()

    if not all([username, email, password, confirm_password, user_type]):
        return jsonify({'error': 'All fields are required.'}), 400

    if password != confirm_password:
        return jsonify({'error': 'Passwords do not match.'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters.'}), 400

    if user_type not in {'recruiter', 'candidate'}:
        return jsonify({'error': 'User type must be recruiter or candidate.'}), 400

    db = get_db()
    existing_user = db.execute('SELECT id FROM users WHERE email = ?', (email,)).fetchone()
    if existing_user:
        return jsonify({'error': 'Email already registered.'}), 400

    try:
        hashed_password = generate_password_hash(password)
        cur = db.cursor()
        cur.execute(
            'INSERT INTO users (username, email, password, user_type, created_at) VALUES (?, ?, ?, ?, ?)',
            (username, email, hashed_password, user_type, datetime.now()),
        )
        db.commit()
        user_id = cur.lastrowid
        user = db.execute('SELECT id, username, email, user_type FROM users WHERE id = ?', (user_id,)).fetchone()
        session.clear()
        session['user_id'] = user['id']
        session['username'] = user['username']
        session['user_type'] = user['user_type']
        return jsonify({'user': dict(user)})
    except Exception as e:
        return jsonify({'error': f'Registration failed: {str(e)}'}), 500


@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''

    if not email or not password:
        return jsonify({'error': 'Email and password are required.'}), 400

    db = get_db()
    user = db.execute('SELECT id, username, email, password, user_type FROM users WHERE email = ?', (email,)).fetchone()

    if user and check_password_hash(user['password'], password):
        session.clear()
        session['user_id'] = user['id']
        session['username'] = user['username']
        session['user_type'] = user['user_type']
        return jsonify({'user': {'id': user['id'], 'username': user['username'], 'email': user['email'], 'user_type': user['user_type']}})

    return jsonify({'error': 'Invalid email or password.'}), 401


@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out'})


@app.route('/api/user')
@login_required
def get_user():
    db = get_db()
    user = db.execute('SELECT id, username, email, user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    return jsonify({'user': dict(user)})


@app.route('/api/dashboard')
@login_required
def dashboard():
    db = get_db()
    user = db.execute('SELECT id, username, email, user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    result = {'user': dict(user), 'user_type': user['user_type']}

    if user['user_type'] == 'recruiter':
        jobs = db.execute('SELECT * FROM jobs WHERE recruiter_id = ? ORDER BY created_at DESC', (user['id'],)).fetchall()
        result['jobs'] = [dict(row) for row in jobs]
        result['job_count'] = len(result['jobs'])
    else:
        applications = db.execute(
            '''
            SELECT a.*, j.title AS job_title, j.company AS job_company
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.candidate_id = ?
            ORDER BY a.created_at DESC
            ''',
            (user['id'],),
        ).fetchall()
        result['applications'] = [dict(row) for row in applications]
        result['app_count'] = len(result['applications'])

    return jsonify(result)


@app.route('/api/applications', methods=['GET'])
@login_required
def applications_collection():
    db = get_db()
    user = db.execute('SELECT id, user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()

    if user['user_type'] == 'recruiter':
        rows = db.execute(
            '''
            SELECT a.*, j.title AS job_title, j.company AS job_company, u.username AS candidate_name
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            JOIN users u ON a.candidate_id = u.id
            WHERE j.recruiter_id = ?
            ORDER BY a.created_at DESC
            ''',
            (user['id'],),
        ).fetchall()
    else:
        rows = db.execute(
            '''
            SELECT a.*, j.title AS job_title, j.company AS job_company
            FROM applications a
            JOIN jobs j ON a.job_id = j.id
            WHERE a.candidate_id = ?
            ORDER BY a.created_at DESC
            ''',
            (user['id'],),
        ).fetchall()

    return jsonify({'applications': [dict(r) for r in rows]})


@app.route('/api/jobs', methods=['GET', 'POST'])
def jobs_collection():
    db = get_db()
    if request.method == 'GET':
        rows = db.execute('SELECT j.*, u.username AS recruiter_name FROM jobs j JOIN users u ON j.recruiter_id = u.id ORDER BY created_at DESC').fetchall()
        return jsonify({'jobs': [dict(r) for r in rows]})

    # POST -> create job (must be authenticated recruiter)
   # if 'user_id' not in session:
       # return jsonify({'error': 'Authentication required'}), 401

    # verify recruiter role
    user = db.execute('SELECT user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    if not user or user['user_type'] != 'recruiter':
        return jsonify({'error': 'Only recruiters can create jobs.'}), 403

    data = request.get_json() or {}
    title = (data.get('title') or '').strip()
    job_type = (data.get('job_type') or 'Full-time').strip()
    experience_level = (data.get('experience_level') or 'Entry').strip()
    description = (data.get('description') or data.get('qualification') or '').strip()
    required_skills = (data.get('required_skills') or '').strip()
    company = (data.get('company') or 'Company').strip()
    location = (data.get('location') or 'Remote').strip()
    try:
        salary_min = float(data.get('salary_min')) if data.get('salary_min') is not None else None
    except Exception:
        salary_min = None
    try:
        salary_max = float(data.get('salary_max')) if data.get('salary_max') is not None else None
    except Exception:
        salary_max = None

    if not title:
        return jsonify({'error': 'Title is required.'}), 400

    cur = db.cursor()
    try:
        cur.execute(
            '''
            INSERT INTO jobs (recruiter_id, title, company, description, location, salary_min, salary_max, job_type, experience_level, required_skills, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''',
            (
                session['user_id'],
                title,
                company,
                description,
                location,
                salary_min,
                salary_max,
                job_type,
                experience_level,
                required_skills,
                datetime.now(),
            ),
        )
        db.commit()
        job_id = cur.lastrowid
        job = db.execute('SELECT * FROM jobs WHERE id = ?', (job_id,)).fetchone()
        return jsonify({'job': dict(job)}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'error': f'Failed to create job: {str(e)}'}), 500


@app.route('/api/jobs/<int:job_id>', methods=['GET', 'PUT', 'DELETE'])
def job_item(job_id):
    db = get_db()
    if request.method == 'GET':
        job = db.execute('SELECT * FROM jobs WHERE id = ?', (job_id,)).fetchone()
        if not job:
            return jsonify({'error': 'Job not found.'}), 404
        return jsonify({'job': dict(job)})

    if 'user_id' not in session:
        return jsonify({'error': 'Authentication required'}), 401

    # verify recruiter owns the job for PUT/DELETE
    owner = db.execute('SELECT recruiter_id FROM jobs WHERE id = ?', (job_id,)).fetchone()
    if not owner:
        return jsonify({'error': 'Job not found.'}), 404
    if owner['recruiter_id'] != session['user_id']:
        return jsonify({'error': 'Not authorized to modify this job.'}), 403

    if request.method == 'DELETE':
        try:
            db.execute('DELETE FROM jobs WHERE id = ?', (job_id,))
            db.commit()
            return jsonify({'message': 'Job deleted'})
        except Exception as e:
            db.rollback()
            return jsonify({'error': str(e)}), 500

    # PUT -> update
    data = request.get_json() or {}
    allowed = ['title', 'company', 'description', 'location', 'salary_min', 'salary_max', 'job_type', 'experience_level', 'required_skills']
    updates = {k: data[k] for k in allowed if k in data}
    if not updates:
        return jsonify({'error': 'No valid fields to update.'}), 400

    set_clause = ', '.join([f"{k} = ?" for k in updates.keys()])
    params = list(updates.values())
    params.append(job_id)
    try:
        db.execute(f'UPDATE jobs SET {set_clause} WHERE id = ?', params)
        db.commit()
        job = db.execute('SELECT * FROM jobs WHERE id = ?', (job_id,)).fetchone()
        return jsonify({'job': dict(job)})
    except Exception as e:
        db.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/interviews', methods=['GET', 'POST'])
@login_required
def interviews_collection():
    db = get_db()
    user = db.execute('SELECT id, user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    if request.method == 'GET':
        # Recruiter: interviews for their jobs; Candidate: interviews for their applications
        if user['user_type'] == 'recruiter':
            rows = db.execute(
                '''
                SELECT i.*, a.candidate_id, a.job_id, j.title AS job_title, u.username AS candidate_name
                FROM interviews i
                JOIN applications a ON i.application_id = a.id
                JOIN jobs j ON a.job_id = j.id
                JOIN users u ON a.candidate_id = u.id
                WHERE j.recruiter_id = ?
                ORDER BY i.scheduled_at DESC
                ''',
                (user['id'],)
            ).fetchall()
        else:
            rows = db.execute(
                '''
                SELECT i.*, a.candidate_id, a.job_id, j.title AS job_title, u.username AS recruiter_name
                FROM interviews i
                JOIN applications a ON i.application_id = a.id
                JOIN jobs j ON a.job_id = j.id
                JOIN users u ON j.recruiter_id = u.id
                WHERE a.candidate_id = ?
                ORDER BY i.scheduled_at DESC
                ''',
                (user['id'],)
            ).fetchall()
        return jsonify({'interviews': [dict(r) for r in rows]})

    # POST -> schedule interview (recruiter only)
    if user['user_type'] != 'recruiter':
        return jsonify({'error': 'Only recruiters can schedule interviews.'}), 403

    data = request.get_json() or {}
    application_id = data.get('application_id')
    interviewer_id = data.get('interviewer_id')
    scheduled_at = data.get('scheduled_at')
    duration_minutes = data.get('duration_minutes')
    mode = data.get('mode') or 'Remote'

    if not application_id or not scheduled_at:
        return jsonify({'error': 'application_id and scheduled_at are required.'}), 400

    # verify application exists and belongs to one of recruiter's jobs
    row = db.execute(
        '''SELECT a.id, j.recruiter_id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?''',
        (application_id,)
    ).fetchone()
    if not row:
        return jsonify({'error': 'Application not found.'}), 404
    if row['recruiter_id'] != user['id']:
        return jsonify({'error': 'Not authorized to schedule for this application.'}), 403

    try:
        cur = db.cursor()
        cur.execute(
            '''INSERT INTO interviews (application_id, interviewer_id, scheduled_at, duration_minutes, mode, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (application_id, interviewer_id, scheduled_at, duration_minutes, mode, 'Scheduled', datetime.now()),
        )
        db.commit()
        iid = cur.lastrowid
        interview = db.execute('SELECT * FROM interviews WHERE id = ?', (iid,)).fetchone()
        return jsonify({'interview': dict(interview)}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/interviews/<int:interview_id>', methods=['GET', 'PUT', 'DELETE'])
@login_required
def interview_item(interview_id):
    db = get_db()
    user = db.execute('SELECT id, user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    interview = db.execute('SELECT * FROM interviews WHERE id = ?', (interview_id,)).fetchone()
    if not interview:
        return jsonify({'error': 'Interview not found.'}), 404

    if request.method == 'GET':
        return jsonify({'interview': dict(interview)})

    # Only recruiter who owns the job may update or delete; candidate may only view
    # verify recruiter ownership via application -> job
    app_row = db.execute('SELECT a.id, j.recruiter_id, a.candidate_id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?', (interview['application_id'],)).fetchone()
    if not app_row:
        return jsonify({'error': 'Associated application not found.'}), 404

    if user['user_type'] != 'recruiter' or app_row['recruiter_id'] != user['id']:
        return jsonify({'error': 'Not authorized to modify this interview.'}), 403

    if request.method == 'DELETE':
        try:
            db.execute('DELETE FROM interviews WHERE id = ?', (interview_id,))
            db.commit()
            return jsonify({'message': 'Interview deleted'})
        except Exception as e:
            db.rollback()
            return jsonify({'error': str(e)}), 500

    # PUT -> update interview fields (scheduled_at, duration_minutes, mode, status, feedback, interviewer_id)
    data = request.get_json() or {}
    allowed = ['scheduled_at', 'duration_minutes', 'mode', 'status', 'feedback', 'interviewer_id']
    updates = {k: data[k] for k in allowed if k in data}
    if not updates:
        return jsonify({'error': 'No valid fields to update.'}), 400

    set_clause = ', '.join([f"{k} = ?" for k in updates.keys()])
    params = list(updates.values())
    params.append(interview_id)
    try:
        db.execute(f'UPDATE interviews SET {set_clause} WHERE id = ?', params)
        db.commit()
        interview = db.execute('SELECT * FROM interviews WHERE id = ?', (interview_id,)).fetchone()
        return jsonify({'interview': dict(interview)})
    except Exception as e:
        db.rollback()
        return jsonify({'error': str(e)}), 500


@app.route('/api/analytics', methods=['GET'])
@login_required
def analytics():
    db = get_db()
    # Only allow authenticated users to view analytics; optionally restrict to recruiters
    total_jobs = db.execute('SELECT COUNT(*) AS c FROM jobs').fetchone()['c']
    total_applications = db.execute('SELECT COUNT(*) AS c FROM applications').fetchone()['c']
    total_candidates = db.execute("SELECT COUNT(*) AS c FROM users WHERE user_type = 'candidate'").fetchone()['c']
    total_recruiters = db.execute("SELECT COUNT(*) AS c FROM users WHERE user_type = 'recruiter'").fetchone()['c']

    # Hiring rate proxy: completed interviews / applications
    completed_interviews = db.execute("SELECT COUNT(*) AS c FROM interviews WHERE status = 'Completed'").fetchone()['c']
    hiring_rate = round((completed_interviews / total_applications) * 100, 2) if total_applications else 0.0

    return jsonify({
        'total_jobs': total_jobs,
        'total_applications': total_applications,
        'total_candidates': total_candidates,
        'total_recruiters': total_recruiters,
        'hiring_rate': hiring_rate,
    })


@app.route('/api/apply', methods=['POST'])
@login_required
def apply_job():
    db = get_db()
    data = request.get_json() or {}
    job_id = data.get('job_id')
    cover_letter = data.get('cover_letter')
    resume_path = data.get('resume_path')

    if not job_id:
        return jsonify({'error': 'job_id is required.'}), 400

    # ensure candidate
    user = db.execute('SELECT user_type FROM users WHERE id = ?', (session['user_id'],)).fetchone()
    if not user or user['user_type'] != 'candidate':
        return jsonify({'error': 'Only candidates can apply.'}), 403

    try:
        # Placeholder AI match score: simple random for demo
        match_score = round(60 + random.random() * 40, 2)
        cur = db.cursor()
        cur.execute(
            'INSERT INTO applications (job_id, candidate_id, resume_path, cover_letter, status, match_score, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (job_id, session['user_id'], resume_path, cover_letter, 'Pending', match_score, datetime.now()),
        )
        db.commit()
        app_id = cur.lastrowid
        application = db.execute('SELECT * FROM applications WHERE id = ?', (app_id,)).fetchone()
        return jsonify({'application': dict(application)}), 201
    except Exception as e:
        db.rollback()
        return jsonify({'error': str(e)}), 500
if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=5000, debug=True)