const db = require('../db');

// --- TEACHER SIDE (Instruktur) ---

// Create Assignment
exports.createAssignment = async (req, res) => {
  const { teacher_id, title, description, due_date, course_id, type } = req.body;
  const file_path = req.file ? req.file.path : null;
  
  try {
    await db.query(
      'INSERT INTO assignments (course_id, title, description, due_date, type, file_path) VALUES (?, ?, ?, ?, ?, ?)',
      [course_id || 1, title, description, due_date, type || 'assignment', file_path] 
    );
    res.status(201).json({ message: 'Assignment created successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Assignments by Teacher
exports.getInstructorAssignments = async (req, res) => {
  const { id } = req.params; 
  try {
    const [assignments] = await db.query(`
        SELECT a.*, c.title as course_title,
        (SELECT COUNT(*) FROM submissions WHERE assignment_id = a.id) as submission_count
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        WHERE c.teacher_id = ?
        ORDER BY a.created_at DESC`, 
        [id]
    );
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Grade Submission
exports.gradeSubmission = async (req, res) => {
  const { submission_id, grade, feedback } = req.body;
  try {
    await db.query('UPDATE submissions SET score = ?, feedback = ? WHERE id = ?', [grade, feedback, submission_id]);
    res.json({ message: 'Graded successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAssignmentSubmissions = async (req, res) => {
  const { assignment_id } = req.params;
  try {
    const [submissions] = await db.query(`
      SELECT s.*, u.name as student_name, u.email as student_email
      FROM submissions s 
      JOIN users u ON s.student_id = u.id 
      WHERE s.assignment_id = ?`, 
      [assignment_id]
    );
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// --- STUDENT SIDE ---

// Get Assignments with Submission Status
exports.getStudentAssignmentList = async (req, res) => {
  const { student_id } = req.params;
  try {
    const [assignments] = await db.query(`
      SELECT a.*, c.title as course_title, u.name as instructor_name,
      s.id as submission_id, s.score, s.submitted_at
      FROM assignments a 
      JOIN courses c ON a.course_id = c.id
      JOIN users u ON c.teacher_id = u.id
      LEFT JOIN submissions s ON a.id = s.assignment_id AND s.student_id = ?
      ORDER BY a.created_at DESC
    `, [student_id]);
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Submit Assignment
exports.submitAssignment = async (req, res) => {
  const { assignment_id, student_id } = req.body;
  const file_url = req.file ? req.file.path : null;

  if (!file_url) return res.status(400).json({ message: 'File is required' });

  try {
    const [existing] = await db.query(
      'SELECT * FROM submissions WHERE assignment_id = ? AND student_id = ?', 
      [assignment_id, student_id]
    );

    if (existing.length > 0) {
        await db.query(
            'UPDATE submissions SET file_path = ?, submitted_at = NOW() WHERE id = ?',
            [file_url, existing[0].id]
        );
        return res.json({ message: 'Submission updated' });
    }

    await db.query(
      'INSERT INTO submissions (assignment_id, student_id, file_path) VALUES (?, ?, ?)',
      [assignment_id, student_id, file_url]
    );
    res.status(201).json({ message: 'Submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// My Submissions (For Grades)
exports.getMySubmissions = async (req, res) => {
  const { student_id } = req.params;
  try {
    const [submissions] = await db.query(`
      SELECT s.*, a.title as assignment_title 
      FROM submissions s 
      JOIN assignments a ON s.assignment_id = a.id 
      WHERE s.student_id = ?`, 
      [student_id]
    );
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Student Report (Summary)
exports.getStudentReport = async (req, res) => {
    const { student_id } = req.params;
    try {
        // 1. Average Score & Total Assignments Submitted
        const [scoreStats] = await db.query(`
            SELECT 
                COUNT(*) as submitted_count,
                AVG(score) as average_score
            FROM submissions 
            WHERE student_id = ? AND score IS NOT NULL
        `, [student_id]);

        // 2. Attendance Stats
        const [attendanceStats] = await db.query(`
            SELECT 
                COUNT(*) as present_count
            FROM attendances 
            WHERE student_id = ? AND status = 'present'
        `, [student_id]);

        // 3. Recent Graded Submissions (Expanded with Details)
        const [recentGrades] = await db.query(`
            SELECT 
                s.id as submission_id, s.score, s.feedback, s.submitted_at, s.file_path as submitted_file,
                a.id as assignment_id, a.title, a.description, a.due_date, a.file_path as instructor_file
            FROM submissions s
            JOIN assignments a ON s.assignment_id = a.id
            WHERE s.student_id = ? AND s.score IS NOT NULL
            ORDER BY s.submitted_at DESC
            LIMIT 5
        `, [student_id]);

        res.json({
            average_score: parseFloat(scoreStats[0].average_score || 0).toFixed(1),
            submitted_count: scoreStats[0].submitted_count,
            present_count: attendanceStats[0].present_count,
            recent_grades: recentGrades
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
