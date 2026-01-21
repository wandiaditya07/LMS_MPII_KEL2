DROP DATABASE IF EXISTS course_edu_db;
CREATE DATABASE course_edu_db;
USE course_edu_db;

-- 1. Tabel Utama (Core Structure)

-- Tabel Users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    role ENUM('admin', 'student', 'teacher', 'manager') NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Course
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200),
    description TEXT,
    teacher_id INT,
    status ENUM('active', 'archived') DEFAULT 'active',
    start_date DATE,
    end_date DATE,
    FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Tabel Enrollment
CREATE TABLE enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    course_id INT,
    enrolled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Tabel Materi
CREATE TABLE materials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT,
    title VARCHAR(255),
    content TEXT,
    file_path VARCHAR(255),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Tabel Tugas
CREATE TABLE assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT,
    title VARCHAR(255),
    description TEXT,
    due_date DATETIME,
    type ENUM('quiz', 'assignment'),
    file_path VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Tabel Jawaban peserta didik
CREATE TABLE submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT,
    student_id INT,
    content TEXT,
    file_path VARCHAR(255),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    score DECIMAL(5,2),
    feedback TEXT,
    FOREIGN KEY (assignment_id) REFERENCES assignments(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
);

-- 2. Manajemen Jadwal dan Kehadiran

-- Jadwal kelas
CREATE TABLE schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT,
    session_topic VARCHAR(255),
    session_date DATETIME,
    location VARCHAR(100),
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Kehadiran
CREATE TABLE attendances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT,
    student_id INT,
    status ENUM('present', 'absent', 'late'),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id),
    FOREIGN KEY (student_id) REFERENCES users(id)
);

-- SEED DATA (DUMMY)
-- Password default: '123456' (Hash: $2b$10$WcDjb/HZbbts4SADdXwGFe9ern2p.0WEvASSwy2bHoM47Eguv8V4.)

-- Users
INSERT INTO users (name, email, password, role) VALUES 
('Budi Guru', 'guru@test.com', '$2b$10$WcDjb/HZbbts4SADdXwGFe9ern2p.0WEvASSwy2bHoM47Eguv8V4.', 'teacher'),
('Siti Siswa', 'siswa@test.com', '$2b$10$WcDjb/HZbbts4SADdXwGFe9ern2p.0WEvASSwy2bHoM47Eguv8V4.', 'student');

-- Courses
INSERT INTO courses (title, description, teacher_id, start_date, end_date) VALUES 
('Pemrograman Web', 'Belajar React & Node', 1, '2026-01-01', '2026-06-30');

-- Enrollments
INSERT INTO enrollments (student_id, course_id) VALUES (2, 1);

-- Schedules (Untuk absen)
INSERT INTO schedules (course_id, session_topic, session_date, location) VALUES 
(1, 'Pengenalan React', '2026-01-18 08:00:00', 'Lab Komputer 1');