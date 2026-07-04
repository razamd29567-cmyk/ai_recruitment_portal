# AI Recruitment Portal

A modern, AI-powered recruitment platform built with Flask and SQLite. Manage job postings, applications, and candidate matching.

## Features

✨ **User Authentication**
- Secure registration and login
- Two user types: Recruiters and Candidates
- Password hashing with Werkzeug

💼 **Recruiter Features**
- Post and manage job listings
- Track applications
- AI-powered candidate matching score
- View candidate information

🎯 **Candidate Features**
- Browse and apply for jobs
- Track application status
- View AI match scores for positions
- Manage applications

🤖 **AI Integration**
- AI matching scores for job-candidate compatibility
- Skills matching analysis
- Experience level matching

## Project Structure

```
ai_recruitment_portal/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── database.sql          # Database schema
├── templates/
│   ├── register.html     # Registration page
│   ├── login.html        # Login page
│   └── dashboard.html    # Dashboard (for both user types)
└── static/
    └── style.css         # Application styling
```

## Installation & Setup

### Prerequisites
- Python 3.7 or higher
- pip (Python package manager)

### Step 1: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 2: Run the Application

```bash
python app.py
```

The application will start on `http://localhost:5000`

## Usage

### First Time Setup
1. Visit `http://localhost:5000`
2. Click "Register here" to create an account
3. Choose your user type:
   - **Recruiter**: Post jobs and manage applications
   - **Candidate**: Browse jobs and apply

### For Recruiters
1. Log in with your recruiter account
2. Dashboard shows your active job postings
3. View all applications and AI match scores
4. Edit or close job postings

### For Candidates
1. Log in with your candidate account
2. Dashboard shows your application history
3. Track application status (Pending, Reviewed, Shortlisted, etc.)
4. View AI compatibility scores

## Database

The application uses SQLite with the following main tables:

- **users**: Stores user accounts and profiles
- **jobs**: Job postings by recruiters
- **applications**: Candidate applications to jobs
- **messages**: Communication between recruiters and candidates

All tables are automatically created on first run.

## Configuration

### Secret Key
Update the secret key in `app.py` for production:

```python
app.secret_key = 'your-secret-key-change-this'
```

### Database
- Default database: `recruitment.db` (SQLite)
- Located in the project root directory

## Features Breakdown

### Authentication System
- Email-based registration
- Secure password hashing
- Session management
- Logout functionality

### Job Management
- Create, edit, and close job listings
- Define salary ranges, experience levels
- Categorize by job type (Full-time, Part-time, etc.)
- Track job status (active, closed, archived)

### Application Tracking
- Submit applications to job postings
- Track application status through workflow
- AI-powered matching scores
- Application history

### Dashboard
- Real-time statistics and metrics
- Quick overview of key information
- Responsive design for all devices

## API Endpoints

### Authentication
- `GET /` - Redirect to login/dashboard
- `POST /register` - User registration
- `POST /login` - User login
- `GET /logout` - User logout

### User
- `GET /api/user` - Get current user info (JSON)

### Dashboard
- `GET /dashboard` - View user dashboard (requires login)

## Security Features

✓ Password hashing with werkzeug.security
✓ Session-based authentication
✓ SQL injection prevention (parameterized queries)
✓ Login required decorators for protected routes
✓ User-type specific data access

## Responsive Design

The application is fully responsive and works on:
- Desktop browsers
- Tablets
- Mobile devices

## Future Enhancements

- [ ] Advanced AI matching algorithms
- [ ] Job recommendations
- [ ] Interview scheduling
- [ ] Real-time notifications
- [ ] Resume parsing
- [ ] Skill assessment tests
- [ ] Video interview integration
- [ ] Email notifications
- [ ] Advanced analytics dashboard
- [ ] User profile customization

## Troubleshooting

### Database Issues
If you encounter database errors, delete `recruitment.db` and restart the app:
```bash
rm recruitment.db
python app.py
```

### Port Already in Use
If port 5000 is busy, modify in `app.py`:
```python
app.run(debug=True, port=5001)  # Use different port
```

### Import Errors
Ensure all dependencies are installed:
```bash
pip install -r requirements.txt
```

## License

This project is open source and available for educational purposes.

## Support

For issues or questions, please check the configuration and ensure:
1. Python 3.7+ is installed
2. All dependencies are installed from requirements.txt
3. Port 5000 is available
4. Database file has write permissions

---

Built with ❤️ using Flask and SQLite
