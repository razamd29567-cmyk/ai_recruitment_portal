# Quick Start Guide

## Setup (First Time Only)

1. **Install Python packages:**
   ```
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```
   python app.py
   ```

3. **Open in browser:**
   - Navigate to http://localhost:5000
   - The database will be created automatically

## Test Accounts (After Registration)

### Create Test Recruiter
- Email: recruiter@test.com
- Password: password123
- Type: Recruiter

### Create Test Candidate
- Email: candidate@test.com
- Password: password123
- Type: Candidate

## Default Features

✅ User registration and authentication
✅ Role-based dashboards (Recruiter/Candidate)
✅ Job posting management (Recruiter)
✅ Job application tracking (Candidate)
✅ AI match scoring system
✅ Responsive UI
✅ SQLite database

## File Structure After Setup

```
ai_recruitment_portal/
├── recruitment.db          # Auto-created database
├── app.py
├── requirements.txt
├── database.sql
├── README.md
├── QUICKSTART.md
├── templates/
│   ├── login.html
│   ├── register.html
│   └── dashboard.html
└── static/
    └── style.css
```

## Common Tasks

**To reset the database:**
```bash
# Delete the database file and restart
rm recruitment.db
python app.py
```

**To run on a different port:**
Edit app.py and change:
```python
app.run(debug=True, port=5001)  # Change 5000 to any available port
```

**To disable debug mode (production):**
Edit app.py and change:
```python
app.run(debug=False)
```

## Next Steps

1. Register as a Recruiter and post a test job
2. Register as a Candidate and apply to the job
3. Check the AI matching score
4. Explore the dashboard features
5. Customize styling in `static/style.css`

---

Need help? Check README.md for detailed documentation.
