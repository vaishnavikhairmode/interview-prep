

import React, { useState, useRef, useContext } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useNavigate } from 'react-router-dom'
import { AuthContext } from '../../auth/auth.context'

const Home = () => {

    const { loading, generateReport, reports } = useInterview()
    const { handleLogout } = useContext(AuthContext)

    const [jobDescription, setJobDescription] = useState("")
    const [selfDescription, setSelfDescription] = useState("")
    const [selectedFile, setSelectedFile] = useState(null)
    const [formError, setFormError] = useState("")

    const resumeInputRef = useRef()
    const navigate = useNavigate()

    const handleFileChange = (e) => {
        const file = e.target.files?.[0]

        if (!file) return

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setFormError("Please upload your resume as a PDF file.")
            e.target.value = ""
            return
        }

        if (file.size > 5 * 1024 * 1024) {
            setFormError("Resume must be 5MB or smaller.")
            e.target.value = ""
            return
        }

        setFormError("")
        setSelectedFile(file)
    }

    const handleRemoveFile = (e) => {
        e.stopPropagation()

        setSelectedFile(null)

        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleGenerateReport = async () => {
        setFormError("")

        if (!jobDescription.trim()) {
            return setFormError(
                "Please provide the target job description."
            )
        }

        if (!selectedFile && !selfDescription.trim()) {
            return setFormError(
                "Please upload your resume or provide your profile details."
            )
        }

        try {
            const data = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile: selectedFile
            })

            if (data?._id) {
                navigate(`/interview/${data._id}`)
            } else {
                setFormError(
                    "We couldn't generate your interview plan. Please try again."
                )
            }

        } catch (error) {
            console.error("Interview generation failed:", error)

            const status = error?.response?.status
            const errorCode = error?.response?.data?.error?.code

            if (status === 429 || errorCode === 429) {
                setFormError(
                    "Our AI service has temporarily reached its usage limit. Please try again later."
                )
            } else if (
                (status >= 500 && status <= 599) ||
                (errorCode >= 500 && errorCode <= 599)
            ) {
                setFormError(
                    "Our AI service is temporarily unavailable. Please try again later."
                )
            } else {
                setFormError(
                    "Unable to generate your interview plan. Please check your inputs and try again."
                )
            }
        }
    }

    const onLogoutClick = async () => {
        try {
            await handleLogout()
            navigate('/login')
        } catch (error) {
            console.error("Logout failed:", error)
        }
    }

    if (loading) {
        return (
            <main className='loading-screen'>
                <h1>Loading your interview plan...</h1>
            </main>
        )
    }

    return (
        <div className='home-page'>

            {/* Top Bar */}
            <div className='top-action-bar'>
                <button
                    type='button'
                    className='logout-btn'
                    onClick={onLogoutClick}
                >
                    Logout
                </button>
            </div>

            {/* Page Header */}
            <header className='page-header'>
                <h1>
                    Create Your Custom <span className='highlight'>Interview Plan</span>
                </h1>
                <p>
                    Let our AI analyze the job requirements and your unique profile to build a winning strategy.
                </p>
            </header>

            {/* Main Card */}
            <div className='interview-card'>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </span>
                            <h2>Target Job Description</h2>
                            <span className='badge badge--required'>Required</span>
                        </div>

                        <textarea
                            value={jobDescription}
                            onChange={(e) => setJobDescription(e.target.value)}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Frontend Developer requires proficiency in React, JavaScript, and REST APIs...'`}
                            maxLength={5000}
                        />

                        <div className='char-counter'>
                            {jobDescription.length} / 5000 chars
                        </div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume Section */}
                        <div className='upload-section'>
                            <label className='section-label'>
                                Upload Existing Resume
                                <span className='badge badge--best'>Optional</span>
                            </label>

                            <input
                                ref={resumeInputRef}
                                hidden
                                type='file'
                                id='resume'
                                name='resume'
                                accept='.pdf'
                                onChange={handleFileChange}
                            />

                            {!selectedFile ? (
                                <label className='dropzone' htmlFor='resume'>
                                    <span className='dropzone__icon'>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="16 16 12 12 8 16" />
                                            <line x1="12" y1="12" x2="12" y2="21" />
                                            <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                        </svg>
                                    </span>
                                    <p className='dropzone__title'>
                                        Click to upload or drag &amp; drop
                                    </p>
                                    <p className='dropzone__subtitle'>
                                        PDF only (Max 5MB) — optional
                                    </p>
                                </label>
                            ) : (
                                <div className='file-selected-card'>
                                    <div className='file-info'>
                                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                            <polyline points="14 2 14 8 20 8" />
                                            <polyline points="9 15 11 17 15 13" />
                                        </svg>

                                        <div className='file-details'>
                                            <p className='file-name'>
                                                {selectedFile.name}
                                            </p>
                                            <p className='file-meta'>
                                                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • File Ready
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleRemoveFile}
                                        className='remove-file-btn'
                                        title="Remove File"
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Optional Resume Divider */}
                        <div className='or-divider'>
                            <span>OR ADD YOUR PROFILE DETAILS</span>
                        </div>

                        {/* Self Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>
                                Additional Profile Details
                                <span className='badge badge--best'>Optional</span>
                            </label>

                            <textarea
                                value={selfDescription}
                                onChange={(e) => setSelfDescription(e.target.value)}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Add your education, skills, projects, internships or experience. Required if you do not upload a resume."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" />
                                </svg>
                            </span>

                            <p>
                                Your <strong>Job Description</strong> is required. You must also provide either an existing PDF resume or your profile details. If you upload a resume, we'll tailor it to the job description and let you download an improved copy. If you provide profile details without a resume, we'll generate a new resume PDF using the information you provide. You can provide both your resume and additional profile details for more personalized interview preparation. Your original resume will never be modified.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {formError && (
                    <p className='error-message' role='alert'>
                        {formError}
                    </p>
                )}

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    <span className='footer-info'>
                        AI-Powered Strategy Generation &bull; Approx 30s
                    </span>

                    <button
                        type='button'
                        onClick={handleGenerateReport}
                        className='generate-btn'
                        disabled={loading}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L2 9.4h7.6z" />
                        </svg>

                        {loading
                            ? 'Generating your plan...'
                            : 'Generate My Interview Strategy'}
                    </button>
                </div>
            </div>

            {/* Recent Reports */}
            {reports && reports.length > 0 && (
                <section className='recent-reports'>
                    <h2>My Recent Interview Plans</h2>

                    <ul className='reports-list'>
                        {reports.map(report => (
                            <li
                                key={report._id}
                                className='report-item'
                                onClick={() => navigate(`/interview/${report._id}`)}
                            >
                                <h3>
                                    {report.title || 'Untitled Position'}
                                </h3>

                                <p className='report-meta'>
                                    Generated on {new Date(report.createdAt).toLocaleDateString()}
                                </p>

                                {report.matchScore > 0 && (
                                    <p className={`match-score ${
                                        report.matchScore >= 80
                                            ? 'score--high'
                                            : report.matchScore >= 60
                                                ? 'score--mid'
                                                : 'score--low'
                                    }`}>
                                        Match Score: {report.matchScore}%
                                    </p>
                                )}

                                {report.matchScore === 0 && (
                                    <p className='report-meta'>
                                        Role-focused preparation plan
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <a href='#'>Privacy Policy</a>
                <a href='#'>Terms of Service</a>
                <a href='#'>Help Center</a>
            </footer>

        </div>
    )
}

export default Home
