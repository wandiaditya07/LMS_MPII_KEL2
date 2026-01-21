const db = require('../db');

// Mark Attendance
exports.markAttendance = async (req, res) => {
  const { student_id, schedule_id, status } = req.body;

  try {
    // Cek duplikat
    const [existing] = await db.query(
      'SELECT * FROM attendances WHERE student_id = ? AND schedule_id = ?', 
      [student_id, schedule_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'Attendance already marked' });
    }

    await db.query(
      'INSERT INTO attendances (schedule_id, student_id, status) VALUES (?, ?, ?)',
      [schedule_id, student_id, status || 'present']
    );

    res.status(201).json({ message: 'Attendance marked' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Schedules + Attendance Status (Student)
exports.getStudentAttendance = async (req, res) => {
  const { student_id } = req.params;
  try {
    // Ambil jadwal dan status kehadiran siswa jika ada
    const [history] = await db.query(`
      SELECT sch.*, c.title as course_title, att.status as my_status, att.recorded_at
      FROM schedules sch
      JOIN courses c ON sch.course_id = c.id
      LEFT JOIN attendances att ON sch.id = att.schedule_id AND att.student_id = ?
      ORDER BY sch.session_date DESC`, 
      [student_id]
    );
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Calendar Data (For Report)
exports.getAttendanceCalendar = async (req, res) => {
    const { student_id } = req.params;
    try {
        // Ambil semua jadwal yang sudah lewat (Past Schedules)
        // Join dengan kehadiran siswa
        // Kita asumsikan siswa enroll di semua course yang ada jadwalnya (untuk simplifikasi)
        // Atau filter by enrollment jika ada
        
        const [records] = await db.query(`
            SELECT 
                DATE_FORMAT(sch.session_date, '%Y-%m-%d') as date,
                sch.id as schedule_id,
                att.status as attendance_status
            FROM schedules sch
            JOIN enrollments e ON sch.course_id = e.course_id
            LEFT JOIN attendances att ON sch.id = att.schedule_id AND att.student_id = ?
            WHERE e.student_id = ? AND sch.session_date <= NOW()
        `, [student_id, student_id]);

        // Transform ke format object { "YYYY-MM-DD": "present" | "absent" }
        // Jika ada attendance_status -> 'present', jika null -> 'absent' (Alpha)
        
        const calendarData = {};
        records.forEach(row => {
            if (row.attendance_status === 'present') {
                calendarData[row.date] = 'present';
            } else {
                calendarData[row.date] = 'absent';
            }
        });

        res.json(calendarData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Attendance List for Instructor (By Course/Schedule)
exports.getInstructorAttendance = async (req, res) => {
    const { teacher_id } = req.params;
    try {
        const [schedules] = await db.query(`
            SELECT sch.*, c.title as course_title,
            (SELECT COUNT(*) FROM attendances WHERE schedule_id = sch.id) as present_count
            FROM schedules sch
            JOIN courses c ON sch.course_id = c.id
            WHERE c.teacher_id = ?
            ORDER BY sch.session_date DESC
        `, [teacher_id]);
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Detail Attendees for a Schedule
exports.getScheduleAttendees = async (req, res) => {
    const { schedule_id } = req.params;
    try {
        const [attendees] = await db.query(`
            SELECT u.name, u.email, att.status, att.recorded_at
            FROM attendances att
            JOIN users u ON att.student_id = u.id
            WHERE att.schedule_id = ?
        `, [schedule_id]);
        res.json(attendees);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};