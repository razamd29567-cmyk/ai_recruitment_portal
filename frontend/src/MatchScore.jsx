function MatchScore({ score = 85 }) {
  return (
    <div className="match-score-card">
      <h3>AI Match Score</h3>
      <p>{score}%</p>
    </div>
  )
}

export default MatchScore
