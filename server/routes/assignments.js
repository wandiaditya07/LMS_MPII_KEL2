const express = require('express');
const upload = require('../middleware/upload');
const { 
    createAssignment, 
    getInstructorAssignments, 
    getStudentAssignmentList, 
    submitAssignment, 
    getAssignmentSubmissions,
    gradeSubmission,
    getMySubmissions,
    getStudentReport
} = require('../controllers/assignmentController');
const router = express.Router();

// Instructor Routes
router.post('/create', upload.single('file'), createAssignment);
router.get('/instructor/:id', getInstructorAssignments);
router.get('/:assignment_id/submissions', getAssignmentSubmissions);
router.post('/grade', gradeSubmission);

// Student Routes
router.get('/student-list/:student_id', getStudentAssignmentList);
router.post('/submit', upload.single('file'), submitAssignment);
router.get('/student/:student_id', getMySubmissions);
router.get('/report/:student_id', getStudentReport); // New Report Route

module.exports = router;
