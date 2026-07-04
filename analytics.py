from collections import defaultdict

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import (
    Application,
    ApplicationStatus,
    Job,
    User,
    UserRole,
)
from app.schemas import (
    AnalyticsResponse,
    ApplicationStatusBreakdown,
    JobApplicationStat,
    MonthlyHiring,
)

router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics"],
)
@router.get("", response_model=AnalyticsResponse)
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Returns analytics scoped to the current user:
    - Recruiter: data limited to their own jobs.
    - Candidate: data limited to their own applications.
    - Admin: global data.
    """
    # ── Scope queries ─────────────────────────────────────────────────────────
    if current_user.role == UserRole.admin:
        jobs_q = db.query(Job)
        apps_q = db.query(Application)
    elif current_user.role == UserRole.recruiter:
        jobs_q = db.query(Job).filter(Job.recruiter_id == current_user.id)
        job_ids = [j.id for j in jobs_q.all()]
        apps_q = db.query(Application).filter(Application.job_id.in_(job_ids))
    else:
        # Candidate
        jobs_q = db.query(Job)  # all visible jobs count
        apps_q = db.query(Application).filter(Application.candidate_id == current_user.id)

    all_apps = apps_q.all()
    total_apps = len(all_apps)
    avg_score = (
        round(sum(a.ai_match_score for a in all_apps) / total_apps, 2) if total_apps else 0.0
    )

    # ── Status breakdown (pie chart data) ─────────────────────────────────────
    status_counts: dict[str, int] = defaultdict(int)
    for app in all_apps:
        status_counts[app.status.value] += 1
    status_breakdown = [
        ApplicationStatusBreakdown(status=k, count=v) for k, v in status_counts.items()
    ]

    # ── Monthly hiring (bar chart data, last 6 months) ────────────────────────
    monthly: dict[str, dict[str, int]] = defaultdict(lambda: {"applications": 0, "shortlisted": 0, "hired": 0})
    for app in all_apps:
        month_key = app.applied_at.strftime("%Y-%m")
        monthly[month_key]["applications"] += 1
        if app.status == ApplicationStatus.shortlisted:
            monthly[month_key]["shortlisted"] += 1
        if app.status == ApplicationStatus.hired:
            monthly[month_key]["hired"] += 1

    monthly_hiring = [
        MonthlyHiring(month=k, **v) for k, v in sorted(monthly.items())
    ][-6:]  # last 6 months

    # ── Top jobs by application count ─────────────────────────────────────────
    job_stats: dict[int, dict] = defaultdict(lambda: {"count": 0, "total_score": 0.0, "title": ""})
    for app in all_apps:
        job_stats[app.job_id]["count"] += 1
        job_stats[app.job_id]["total_score"] += app.ai_match_score
        job_stats[app.job_id]["title"] = app.job.title

    top_jobs = sorted(job_stats.values(), key=lambda x: x["count"], reverse=True)[:5]
    top_jobs_stat = [
        JobApplicationStat(
            job_title=j["title"],
            application_count=j["count"],
            avg_match_score=round(j["total_score"] / j["count"], 2) if j["count"] else 0.0,
        )
        for j in top_jobs
    ]

    return AnalyticsResponse(
        jobs_posted=jobs_q.count(),
        total_applications=total_apps,
        avg_match_score=avg_score,
        status_breakdown=status_breakdown,
        monthly_hiring=monthly_hiring,
        top_jobs_by_applications=top_jobs_stat,
    )
