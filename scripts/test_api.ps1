$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$regBody = @{username='testrec'; email='rec+test@example.test'; password='secret123'; confirm_password='secret123'; user_type='recruiter'} | ConvertTo-Json
$r = Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/register' -Method Post -Body $regBody -ContentType 'application/json' -WebSession $session
Write-Output "REGISTER: $($r.user.username)"
$cbody = @{title='Automation Job Test'; description='Auto created'; job_type='Full-time'} | ConvertTo-Json
$c = Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/jobs' -Method Post -Body $cbody -ContentType 'application/json' -WebSession $session
Write-Output "CREATE: $($c.job.title)"
$l = Invoke-RestMethod -Uri 'http://127.0.0.1:5000/api/jobs' -Method Get -WebSession $session
Write-Output "LIST COUNT: $($l.jobs.Count)"
