import { getDbPool } from "../src/lib/db";
import { isDatabaseConfigured } from "../src/config/env";
import { hashPassword } from "../src/lib/auth/password";

/**
 * Seeds initial normalized sample data into MySQL.
 * Requires SEED_DEFAULT_PASSWORD (min 8 chars) in .env.local so zero
 * hardcoded passwords are committed to source control.
 */
async function seed() {
  if (!isDatabaseConfigured()) {
    console.error("MySQL is not configured. Update .env.local first.");
    process.exit(1);
  }

  const seedPassword = process.env.SEED_DEFAULT_PASSWORD || process.env.DEV_AUTH_PASSWORD;
  if (!seedPassword || seedPassword.length < 8) {
    console.error(
      "Set SEED_DEFAULT_PASSWORD (8+ characters) in .env.local before running db:seed."
    );
    process.exit(1);
  }

  const pool = getDbPool();
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // 1. Departments
    await conn.query(
      `INSERT IGNORE INTO departments (code, name, head_of_department, email, building, established_year, status)
       VALUES
         ('CSE', 'Computer Science & Engineering', 'Dr. Priya Nair', 'cse.hod@evalai.edu', 'Academic Block A', 2004, 'active'),
         ('AIDS', 'Artificial Intelligence & Data Science', 'Dr. Meenakshi Iyer', 'aids.hod@evalai.edu', 'Innovation Center', 2020, 'active'),
         ('ECE', 'Electronics & Communication', 'Dr. Karthik Subramanian', 'ece.hod@evalai.edu', 'Academic Block B', 2006, 'active'),
         ('ME', 'Mechanical Engineering', 'Prof. Rajesh Kulkarni', 'me.hod@evalai.edu', 'Engineering Wing C', 2001, 'active')`
    );

    const [deptRows] = await conn.query("SELECT id, code FROM departments");
    const deptMap = new Map(
      (deptRows as Array<{ id: number; code: string }>).map((d) => [d.code, d.id])
    );

    const cseId = deptMap.get("CSE")!;
    const aidsId = deptMap.get("AIDS")!;
    const eceId = deptMap.get("ECE")!;
    const pwHash = await hashPassword(seedPassword);

    // 2. Users (admin, teacher, student)
    await conn.query(
      `INSERT IGNORE INTO users
         (role, name, email, password_hash, phone, identifier, department_id, designation, specialization, academic_year, semester, section, cgpa, joined_date, status)
       VALUES
         ('admin',   'Aarav Mehta',      'admin@evalai.local',   ?, '+91 98400 10001', 'ADM-1001', ?, 'Examination Controller', NULL, NULL, NULL, NULL, NULL, '2020-01-10', 'active'),
         ('teacher', 'Dr. Priya Nair',   'teacher@evalai.local', ?, '+91 98401 22104', 'FAC-2048', ?, 'Professor & HOD', 'Algorithms & Distributed Systems', NULL, NULL, NULL, NULL, '2016-07-12', 'active'),
         ('teacher', 'Prof. Arjun Menon','arjun.menon@evalai.edu', ?, '+91 98401 44512', 'FAC-2091', ?, 'Associate Professor', 'Database Systems', NULL, NULL, NULL, NULL, '2019-01-20', 'active'),
         ('teacher', 'Dr. Meenakshi Iyer','meenakshi.iyer@evalai.edu', ?, '+91 98403 65219', 'FAC-2136', ?, 'Professor & HOD', 'Machine Learning', NULL, NULL, NULL, NULL, '2020-06-15', 'active'),
         ('student', 'Rohan Sharma',     'student@evalai.local', ?, '+91 90001 10201', '22CSE001', ?, NULL, NULL, 3, 6, 'A', 8.74, '2022-08-18', 'active'),
         ('student', 'Ananya Krishnan',  'ananya.k@student.evalai.edu', ?, '+91 90001 10214', '22CSE014', ?, NULL, NULL, 3, 6, 'A', 9.21, '2022-08-18', 'active'),
         ('student', 'Divya Bharathi',   'divya.b@student.evalai.edu', ?, '+91 90001 20109', '22ECE009', ?, NULL, NULL, 3, 6, 'A', 8.56, '2022-08-18', 'active')`,
      [pwHash, cseId, pwHash, cseId, pwHash, cseId, pwHash, aidsId, pwHash, cseId, pwHash, cseId, pwHash, eceId]
    );

    const [userRows] = await conn.query("SELECT id, email FROM users");
    const userMap = new Map(
      (userRows as Array<{ id: number; email: string }>).map((u) => [u.email, u.id])
    );

    const teacherId = userMap.get("teacher@evalai.local")!;
    const arjunId = userMap.get("arjun.menon@evalai.edu")!;
    const studentId = userMap.get("student@evalai.local")!;

    // 3. Subjects
    await conn.query(
      `INSERT IGNORE INTO subjects (code, name, department_id, teacher_id, semester, credits, status)
       VALUES
         ('CS401', 'Design & Analysis of Algorithms', ?, ?, 6, 4, 'active'),
         ('CS304', 'Database Management Systems', ?, ?, 6, 4, 'active'),
         ('CS602', 'Distributed Computing', ?, ?, 6, 3, 'active')`,
      [cseId, teacherId, cseId, arjunId, cseId, teacherId]
    );

    const [subRows] = await conn.query("SELECT id, code FROM subjects");
    const subMap = new Map(
      (subRows as Array<{ id: number; code: string }>).map((s) => [s.code, s.id])
    );

    // 4. Examination (MID-2026-CS401 with Q1=2, Q2=2, Q3=13)
    const cs401Sub = subMap.get("CS401")!;
    const cs602Sub = subMap.get("CS602")!;
    await conn.query(
      `INSERT IGNORE INTO examinations
         (code, name, subject_id, department_id, created_by, academic_year, exam_date, due_date, duration_minutes, max_marks, status)
       VALUES
         ('MID-2026-CS401', 'Algorithms Mid-Semester Assessment', ?, ?, ?, 3, '2026-11-18', '2026-11-18 16:00:00', 120, 17.00, 'published'),
         ('END-2026-CS602', 'Distributed Computing Final Exam', ?, ?, ?, 3, '2026-12-24', '2026-12-24 17:00:00', 180, 100.00, 'scheduled')`,
      [cs401Sub, cseId, teacherId, cs602Sub, cseId, teacherId]
    );

    const [examRows] = await conn.query(
      "SELECT id, code FROM examinations WHERE code = 'MID-2026-CS401'"
    );
    const cs401ExamId = (examRows as Array<{ id: number }>)[0]?.id;

    if (cs401ExamId) {
      await conn.query(
        `INSERT IGNORE INTO questions (examination_id, question_number, question_type, question_text, max_marks)
         VALUES
           (?, 1, 'short_answer', 'Define Big-O notation and state the time complexity of binary search in the worst case.', 2.00),
           (?, 2, 'short_answer', 'Differentiate between greedy approach and dynamic programming.', 2.00),
           (?, 3, 'long_answer', 'Explain Dijkstra''s shortest path algorithm with pseudocode, dry run on a weighted graph, and analyze its time complexity using a binary heap.', 13.00)`,
        [cs401ExamId, cs401ExamId, cs401ExamId]
      );

      const [qRows] = await conn.query(
        "SELECT id, question_number FROM questions WHERE examination_id = ? ORDER BY question_number",
        [cs401ExamId]
      );
      const qList = qRows as Array<{ id: number; question_number: number }>;

      for (const q of qList) {
        if (q.question_number === 1) {
          await conn.query(
            `INSERT IGNORE INTO model_answers (question_id, answer_text, keywords_json)
             VALUES (?, ?, ?)`,
            [
              q.id,
              "Big-O notation expresses the upper bound of an algorithm's growth rate as input size n grows. Worst-case time complexity of binary search is O(log n).",
              JSON.stringify(["upper bound", "growth rate", "O(log n)"]),
            ]
          );
          await conn.query(
            `INSERT INTO evaluation_rubrics (question_id, title, description, max_marks, sort_order)
             SELECT ?, 'Definition of Big-O', 'Clearly states asymptotic upper bound meaning.', 1.00, 1
             WHERE NOT EXISTS (SELECT 1 FROM evaluation_rubrics WHERE question_id = ?)`,
            [q.id, q.id]
          );
        }
        if (q.question_number === 2) {
          await conn.query(
            `INSERT IGNORE INTO model_answers (question_id, answer_text, keywords_json)
             VALUES (?, ?, ?)`,
            [
              q.id,
              "Greedy makes locally optimal choices without reconsidering previous decisions, whereas dynamic programming solves overlapping subproblems and stores results.",
              JSON.stringify(["locally optimal", "overlapping subproblems", "memoization"]),
            ]
          );
        }
        if (q.question_number === 3) {
          await conn.query(
            `INSERT IGNORE INTO model_answers (question_id, answer_text, keywords_json)
             VALUES (?, ?, ?)`,
            [
              q.id,
              "Dijkstra's algorithm computes single-source shortest paths for graphs with non-negative edge weights using a priority queue with O((V + E) log V) complexity.",
              JSON.stringify(["non-negative weights", "priority queue", "edge relaxation", "O((V + E) log V)"]),
            ]
          );
        }
      }

      // Seed one published submission for student@evalai.local
      await conn.query(
        `INSERT IGNORE INTO submissions (examination_id, student_id, notes, status)
         VALUES (?, ?, 'Seeded sample submission', 'published')`,
        [cs401ExamId, studentId]
      );
      const [submRows] = await conn.query(
        "SELECT id FROM submissions WHERE examination_id = ? AND student_id = ?",
        [cs401ExamId, studentId]
      );
      const submId = (submRows as Array<{ id: number }>)[0]?.id;

      if (submId) {
        await conn.query(
          `INSERT IGNORE INTO final_marks
             (examination_id, submission_id, student_id, total_marks, max_marks, percentage, grade, result_status, publication_status, overall_remark, approved_by, approved_at, published_at)
           VALUES (?, ?, ?, 15.00, 17.00, 88.24, 'A+', 'Pass', 'published', 'Strong conceptual clarity across asymptotic notation and graph algorithms.', ?, NOW(), NOW())`,
          [cs401ExamId, submId, studentId, teacherId]
        );
      }
    }

    await conn.commit();
    console.log("EvalAI MySQL seed completed successfully.");
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
