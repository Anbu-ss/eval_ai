-- ============================================================================
-- EvalAI — Normalized MySQL 8.0 Schema
-- AI-Based Automated Handwritten Answer Sheet Evaluation & Result Management
--
-- Tables (12 core + password_reset_tokens helper):
--   1. departments
--   2. users
--   3. subjects
--   4. examinations
--   5. questions
--   6. model_answers
--   7. evaluation_rubrics
--   8. submissions
--   9. answer_pages
--  10. extracted_answers
--  11. evaluations
--  12. final_marks
--   +  password_reset_tokens
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. departments
CREATE TABLE IF NOT EXISTS departments (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code              VARCHAR(20)  NOT NULL,
  name              VARCHAR(150) NOT NULL,
  head_of_department VARCHAR(150) NULL,
  email             VARCHAR(191) NULL,
  building          VARCHAR(120) NULL,
  established_year  SMALLINT UNSIGNED NULL,
  status            ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_departments_code (code),
  KEY idx_departments_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. users (admin, teacher, student)
CREATE TABLE IF NOT EXISTS users (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role              ENUM('admin', 'teacher', 'student') NOT NULL,
  name              VARCHAR(150) NOT NULL,
  email             VARCHAR(191) NOT NULL,
  password_hash     VARCHAR(255) NOT NULL,
  phone             VARCHAR(32)  NULL,
  identifier        VARCHAR(40)  NOT NULL, -- Employee ID (admin/teacher) or Register Number (student)
  department_id     INT UNSIGNED NULL,
  designation       VARCHAR(120) NULL,     -- Teacher/Admin metadata
  specialization    VARCHAR(200) NULL,     -- Teacher metadata
  academic_year     TINYINT UNSIGNED NULL, -- Student year (1-4)
  semester          TINYINT UNSIGNED NULL, -- Student semester (1-8)
  section           VARCHAR(10)  NULL,     -- Student section (A/B/C)
  cgpa              DECIMAL(4,2) NULL,
  joined_date       DATE NULL,
  status            ENUM('active', 'inactive', 'on_leave', 'graduated') NOT NULL DEFAULT 'active',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_identifier (identifier),
  KEY idx_users_role_status (role, status),
  KEY idx_users_department (department_id),
  KEY idx_users_student_cohort (role, department_id, academic_year),
  CONSTRAINT fk_users_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_users_year CHECK (academic_year IS NULL OR academic_year BETWEEN 1 AND 4),
  CONSTRAINT chk_users_semester CHECK (semester IS NULL OR semester BETWEEN 1 AND 8),
  CONSTRAINT chk_users_cgpa CHECK (cgpa IS NULL OR (cgpa >= 0 AND cgpa <= 10))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Helper: hashed password reset tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id           INT UNSIGNED NOT NULL,
  token_hash        CHAR(64) NOT NULL,
  expires_at        DATETIME NOT NULL,
  used_at           DATETIME NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_reset_token_hash (token_hash),
  KEY idx_reset_user (user_id),
  CONSTRAINT fk_reset_tokens_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. subjects
CREATE TABLE IF NOT EXISTS subjects (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code              VARCHAR(30)  NOT NULL,
  name              VARCHAR(180) NOT NULL,
  department_id     INT UNSIGNED NOT NULL,
  teacher_id        INT UNSIGNED NULL,
  semester          TINYINT UNSIGNED NOT NULL DEFAULT 1,
  credits           TINYINT UNSIGNED NOT NULL DEFAULT 3,
  status            ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_subjects_code (code),
  KEY idx_subjects_department (department_id),
  KEY idx_subjects_teacher (teacher_id),
  CONSTRAINT fk_subjects_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_subjects_teacher
    FOREIGN KEY (teacher_id) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_subjects_semester CHECK (semester BETWEEN 1 AND 8),
  CONSTRAINT chk_subjects_credits CHECK (credits BETWEEN 1 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. examinations
CREATE TABLE IF NOT EXISTS examinations (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code                VARCHAR(40)  NOT NULL,
  name                VARCHAR(200) NOT NULL,
  subject_id          INT UNSIGNED NOT NULL,
  department_id       INT UNSIGNED NOT NULL,
  created_by          INT UNSIGNED NULL,
  academic_year       TINYINT UNSIGNED NOT NULL DEFAULT 1,
  exam_date           DATE NOT NULL,
  due_date            DATETIME NULL,
  duration_minutes    SMALLINT UNSIGNED NOT NULL DEFAULT 120,
  max_marks           DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  passing_percentage  DECIMAL(5,2) NOT NULL DEFAULT 40.00,
  question_paper_name VARCHAR(255) NULL,
  question_paper_path VARCHAR(500) NULL,
  question_paper_mime VARCHAR(100) NULL,
  question_paper_size INT UNSIGNED NULL,
  status              ENUM('draft', 'ready', 'scheduled', 'evaluating', 'completed', 'published') NOT NULL DEFAULT 'draft',
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_examinations_code (code),
  KEY idx_examinations_subject (subject_id),
  KEY idx_examinations_department_year (department_id, academic_year),
  KEY idx_examinations_created_by (created_by),
  KEY idx_examinations_status_date (status, exam_date),
  CONSTRAINT fk_exams_subject
    FOREIGN KEY (subject_id) REFERENCES subjects (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_exams_department
    FOREIGN KEY (department_id) REFERENCES departments (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_exams_creator
    FOREIGN KEY (created_by) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_exams_max_marks CHECK (max_marks >= 0),
  CONSTRAINT chk_exams_year CHECK (academic_year BETWEEN 1 AND 4),
  CONSTRAINT chk_exams_passing CHECK (passing_percentage BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. questions
CREATE TABLE IF NOT EXISTS questions (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  examination_id    INT UNSIGNED NOT NULL,
  question_number   SMALLINT UNSIGNED NOT NULL,
  question_type     ENUM('short_answer', 'long_answer', 'numerical', 'diagram', 'mcq') NOT NULL DEFAULT 'short_answer',
  question_text     TEXT NOT NULL,
  max_marks         DECIMAL(6,2) NOT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_questions_exam_number (examination_id, question_number),
  KEY idx_questions_exam (examination_id),
  CONSTRAINT fk_questions_exam
    FOREIGN KEY (examination_id) REFERENCES examinations (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_questions_max_marks CHECK (max_marks > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. model_answers (1-to-1 per question)
CREATE TABLE IF NOT EXISTS model_answers (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  question_id       INT UNSIGNED NOT NULL,
  answer_text       TEXT NOT NULL,
  keywords_json     JSON NULL, -- e.g. ["upper bound", "O(log n)"]
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_model_answers_question (question_id),
  CONSTRAINT fk_model_answers_question
    FOREIGN KEY (question_id) REFERENCES questions (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. evaluation_rubrics (1-to-many per question)
CREATE TABLE IF NOT EXISTS evaluation_rubrics (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  question_id       INT UNSIGNED NOT NULL,
  title             VARCHAR(180) NOT NULL,
  description       TEXT NULL,
  max_marks         DECIMAL(6,2) NOT NULL,
  is_presentation   TINYINT(1) NOT NULL DEFAULT 0, -- Optional presentation rubric flag
  sort_order        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_rubrics_question (question_id),
  CONSTRAINT fk_rubrics_question
    FOREIGN KEY (question_id) REFERENCES questions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_rubrics_max_marks CHECK (max_marks >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. submissions (one active submission per student per examination)
CREATE TABLE IF NOT EXISTS submissions (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  examination_id    INT UNSIGNED NOT NULL,
  student_id        INT UNSIGNED NOT NULL,
  notes             TEXT NULL,
  status            ENUM('submitted', 'processing', 'ai_evaluated', 'under_teacher_review', 'reviewed', 'rejected', 'published', 'withheld') NOT NULL DEFAULT 'submitted',
  submitted_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_submissions_exam_student (examination_id, student_id),
  KEY idx_submissions_student (student_id),
  KEY idx_submissions_status (status),
  CONSTRAINT fk_submissions_exam
    FOREIGN KEY (examination_id) REFERENCES examinations (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_submissions_student
    FOREIGN KEY (student_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. answer_pages (uploaded handwritten pages stored safely outside public/)
CREATE TABLE IF NOT EXISTS answer_pages (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id     INT UNSIGNED NOT NULL,
  page_number       SMALLINT UNSIGNED NOT NULL,
  original_name     VARCHAR(255) NOT NULL,
  storage_key       VARCHAR(500) NOT NULL, -- Relative path inside UPLOAD_STORAGE_DIR
  mime_type         VARCHAR(100) NOT NULL,
  file_size_bytes   INT UNSIGNED NOT NULL,
  ocr_confidence    DECIMAL(5,2) NULL,
  flagged_unclear   TINYINT(1) NOT NULL DEFAULT 0,
  unclear_reason    VARCHAR(255) NULL,
  raw_ocr_text      LONGTEXT NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_answer_pages_submission_num (submission_id, page_number),
  KEY idx_answer_pages_submission (submission_id),
  CONSTRAINT fk_answer_pages_submission
    FOREIGN KEY (submission_id) REFERENCES submissions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_answer_pages_ocr CHECK (ocr_confidence IS NULL OR ocr_confidence BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. extracted_answers (OCR text mapped question-wise)
CREATE TABLE IF NOT EXISTS extracted_answers (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id     INT UNSIGNED NOT NULL,
  question_id       INT UNSIGNED NOT NULL,
  extracted_text    LONGTEXT NOT NULL,
  source_pages_json JSON NULL, -- e.g. [1, 2]
  ocr_confidence    DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  unclear_flag      TINYINT(1) NOT NULL DEFAULT 0,
  unclear_regions   JSON NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_extracted_sub_question (submission_id, question_id),
  KEY idx_extracted_question (question_id),
  CONSTRAINT fk_extracted_submission
    FOREIGN KEY (submission_id) REFERENCES submissions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_extracted_question
    FOREIGN KEY (question_id) REFERENCES questions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_extracted_ocr CHECK (ocr_confidence BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. evaluations (AI + teacher moderated evaluation per question)
CREATE TABLE IF NOT EXISTS evaluations (
  id                        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id             INT UNSIGNED NOT NULL,
  question_id               INT UNSIGNED NOT NULL,
  ai_suggested_marks        DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  teacher_final_marks       DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  evaluation_confidence     DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  explanation               TEXT NULL,
  missing_concepts_json     JSON NULL,
  incorrect_info_json       JSON NULL,
  ai_feedback               TEXT NULL,
  improvement_tips_json     JSON NULL,
  rubric_breakdown_json     JSON NULL,
  teacher_feedback          TEXT NULL,
  decision_status           ENUM('pending_review', 'approved', 'rejected') NOT NULL DEFAULT 'pending_review',
  rejection_reason          VARCHAR(500) NULL,
  reviewed_by               INT UNSIGNED NULL,
  reviewed_at               DATETIME NULL,
  created_at                TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at                TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_evaluations_sub_question (submission_id, question_id),
  KEY idx_evaluations_question (question_id),
  KEY idx_evaluations_reviewer (reviewed_by),
  KEY idx_evaluations_decision (decision_status),
  CONSTRAINT fk_evaluations_submission
    FOREIGN KEY (submission_id) REFERENCES submissions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evaluations_question
    FOREIGN KEY (question_id) REFERENCES questions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_evaluations_reviewer
    FOREIGN KEY (reviewed_by) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_eval_ai_marks CHECK (ai_suggested_marks >= 0),
  CONSTRAINT chk_eval_teacher_marks CHECK (teacher_final_marks >= 0),
  CONSTRAINT chk_eval_confidence CHECK (evaluation_confidence BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. final_marks (aggregated approved/published marks per student per exam)
CREATE TABLE IF NOT EXISTS final_marks (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  examination_id      INT UNSIGNED NOT NULL,
  submission_id       INT UNSIGNED NOT NULL,
  student_id          INT UNSIGNED NOT NULL,
  total_marks         DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  max_marks           DECIMAL(6,2) NOT NULL DEFAULT 0.00,
  percentage          DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  grade               VARCHAR(6)   NOT NULL,
  result_status       ENUM('Pass', 'Fail') NOT NULL,
  publication_status  ENUM('pending_approval', 'approved', 'published', 'withheld') NOT NULL DEFAULT 'pending_approval',
  overall_remark      TEXT NULL,
  approved_by         INT UNSIGNED NULL,
  approved_at         DATETIME NULL,
  published_at        DATETIME NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_final_marks_submission (submission_id),
  UNIQUE KEY uq_final_marks_exam_student (examination_id, student_id),
  KEY idx_final_marks_student_pub (student_id, publication_status),
  KEY idx_final_marks_exam_pub (examination_id, publication_status),
  CONSTRAINT fk_final_marks_exam
    FOREIGN KEY (examination_id) REFERENCES examinations (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_final_marks_submission
    FOREIGN KEY (submission_id) REFERENCES submissions (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_final_marks_student
    FOREIGN KEY (student_id) REFERENCES users (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_final_marks_approver
    FOREIGN KEY (approved_by) REFERENCES users (id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_final_total CHECK (total_marks >= 0 AND total_marks <= max_marks),
  CONSTRAINT chk_final_pct CHECK (percentage BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
