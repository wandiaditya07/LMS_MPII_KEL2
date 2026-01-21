const express = require('express');
const { 
    markAttendance, 
    getStudentAttendance, 
    getInstructorAttendance, 
    getScheduleAttendees,
    getAttendanceCalendar 
} = require('../controllers/attendanceController');
const router = express.Router();

// Student
router.post('/mark', markAttendance);
router.get('/:student_id', getStudentAttendance);
router.get('/calendar/:student_id', getAttendanceCalendar);

// Instructor
router.get('/instructor/:teacher_id', getInstructorAttendance);
router.get('/schedule/:schedule_id', getScheduleAttendees);

module.exports = router;
