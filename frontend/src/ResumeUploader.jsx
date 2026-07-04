import { useState } from 'react'

function ResumeUploader() {
  const [fileName, setFileName] = useState('')

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    if (file) {
      setFileName(file.name)
    }
  }

  return (
    <div className="resume-uploader">
      <h2>Upload Your Resume</h2>
      <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
      {fileName && <p>Selected file: {fileName}</p>}
    </div>
  )
}

export default ResumeUploader
