
const pdfParse = require("pdf-parse");
const interviewReportModel = require("../models/interviewReport.model");
const {
    generateInterviewReport,
    generateResumePdf
} = require("../services/ai.service");
const mongoose = require("mongoose");

async function generateInterViewReportController(req, res) {
    try {
        const jobDescription = String(req.body.jobDescription || "").trim();
        const selfDescription = String(req.body.selfDescription || "").trim();

        if (!jobDescription) {
            return res.status(400).json({
                message: "Please provide the target job description."
            });
        }

        let resume = "";

        if (req.file) {
            const parsed = await pdfParse(req.file.buffer);
            resume = String(parsed.text || "").trim();

            if (!resume) {
                return res.status(400).json({
                    message: "We couldn't read text from this PDF. Please upload a text-based PDF or use the self-description field."
                });
            }
        }

        if (!resume && !selfDescription) {
            return res.status(400).json({
                message: "Please upload your resume or provide your profile details."
            });
        }

        const generated = await generateInterviewReport({
            resume,
            selfDescription,
            jobDescription
        });

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume,
            selfDescription,
            jobDescription,
            ...generated
        });

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        });

    } catch (error) {
        console.error("Interview report generation failed:", error);

        return res.status(500).json({
            message: "Unable to generate your interview report. Please try again."
        });
    }
}

async function getInterviewReportByIdController(req, res) {
    try {
        const { interviewId } = req.params;

        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(400).json({
                message: "Invalid interview report ID."
            });
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        });

    } catch (error) {
        console.error("Fetching interview report failed:", error);

        return res.status(500).json({
            message: "Unable to fetch the interview report."
        });
    }
}

async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel.find({
            user: req.user.id
        })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        });

    } catch (error) {
        console.error("Fetching interview reports failed:", error);

        return res.status(500).json({
            message: "Unable to fetch interview reports."
        });
    }
}

async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params;

        if (!mongoose.isValidObjectId(interviewReportId)) {
            return res.status(400).json({
                message: "Invalid interview report ID."
            });
        }

        // A user can only download a resume generated from their own report.
        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        });

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            });
        }

        const resume = String(interviewReport.resume || "").trim();
        const selfDescription = String(interviewReport.selfDescription || "").trim();

        if (!resume && !selfDescription) {
            return res.status(400).json({
                message: "Upload an existing resume or add profile details before downloading a personalized resume."
            });
        }

        const pdfBuffer = await generateResumePdf({
            resume,
            selfDescription,
            jobDescription: interviewReport.jobDescription
        });

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="resume_${interviewReportId}.pdf"`,
            "Content-Length": pdfBuffer.length,
            "Cache-Control": "no-store"
        });

        return res.send(pdfBuffer);

    } catch (error) {
        console.error("Resume PDF generation failed:", error);

        return res.status(500).json({
            message: "Resume PDF could not be generated. Please try again."
        });
    }
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
};
