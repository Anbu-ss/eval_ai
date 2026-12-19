import type { StudentSubmission, TeacherExam } from "@/types/teacher";

export const TEACHER_DEPARTMENTS = [
  "Computer Science & Engineering",
  "Artificial Intelligence & Data Science",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Management Studies",
] as const;

export const INITIAL_TEACHER_EXAMS: TeacherExam[] = [
  {
    id: "texm-cs401",
    name: "Algorithms Mid-Semester Assessment",
    code: "MID-2026-CS401",
    subject: "Design & Analysis of Algorithms",
    department: "Computer Science & Engineering",
    year: 3,
    examDate: "2026-12-10",
    durationMinutes: 120,
    questionPaper: {
      name: "CS401-MidSem-QuestionPaper.pdf",
      type: "application/pdf",
      sizeBytes: 428612,
      uploadedAt: "2026-12-08",
    },
    questions: [
      {
        id: "q-cs401-1",
        number: 1,
        type: "short_answer",
        text: "Define Big-O notation and state the time complexity of binary search in the worst case.",
        maxMarks: 2,
        modelAnswer:
          "Big-O notation expresses the upper bound of an algorithm's growth rate as input size n grows. Worst-case time complexity of binary search is O(log n).",
        keywords: ["upper bound", "growth rate", "O(log n)"],
        rubric: [
          {
            id: "r-cs401-1a",
            title: "Definition of Big-O",
            description: "Clearly states asymptotic upper bound meaning.",
            maxMarks: 1,
          },
          {
            id: "r-cs401-1b",
            title: "Binary Search Complexity",
            description: "States O(log n) worst-case complexity.",
            maxMarks: 1,
          },
        ],
      },
      {
        id: "q-cs401-2",
        number: 2,
        type: "short_answer",
        text: "Differentiate between greedy approach and dynamic programming.",
        maxMarks: 2,
        modelAnswer:
          "Greedy makes locally optimal choices without reconsidering previous decisions, whereas dynamic programming solves overlapping subproblems and stores results to guarantee a globally optimal solution.",
        keywords: ["locally optimal", "overlapping subproblems", "memoization"],
        rubric: [
          {
            id: "r-cs401-2a",
            title: "Greedy characterization",
            description: "Explains local optimum choice strategy.",
            maxMarks: 1,
          },
          {
            id: "r-cs401-2b",
            title: "DP characterization",
            description: "Mentions overlapping subproblems / optimality.",
            maxMarks: 1,
          },
        ],
      },
      {
        id: "q-cs401-3",
        number: 3,
        type: "long_answer",
        text: "Explain Dijkstra's shortest path algorithm with pseudocode, dry run on a weighted graph, and analyze its time complexity using a binary heap.",
        maxMarks: 13,
        modelAnswer:
          "Dijkstra's algorithm computes single-source shortest paths for graphs with non-negative edge weights. Initialize source distance to 0 and all others to infinity, repeatedly extract the minimum-distance unvisited vertex from a priority queue, and relax outgoing edges. Using a binary min-heap yields O((V + E) log V) time complexity.",
        keywords: [
          "non-negative weights",
          "priority queue",
          "edge relaxation",
          "O((V + E) log V)",
        ],
        rubric: [
          {
            id: "r-cs401-3a",
            title: "Concept & Preconditions",
            description: "Explains single-source shortest path and non-negative weight constraint.",
            maxMarks: 3,
          },
          {
            id: "r-cs401-3b",
            title: "Pseudocode Accuracy",
            description: "Correct initialization, extract-min loop, and relaxation step.",
            maxMarks: 4,
          },
          {
            id: "r-cs401-3c",
            title: "Dry Run / Worked Example",
            description: "Step-by-step table or trace on a valid weighted graph.",
            maxMarks: 4,
          },
          {
            id: "r-cs401-3d",
            title: "Time Complexity Analysis",
            description: "Derives O((V + E) log V) with binary heap.",
            maxMarks: 2,
          },
        ],
      },
    ],
    status: "evaluating",
    createdAt: "2026-12-08",
  },
  {
    id: "texm-cs304",
    name: "DBMS Unit Test II",
    code: "UT2-2026-CS304",
    subject: "Database Management Systems",
    department: "Computer Science & Engineering",
    year: 2,
    examDate: "2026-11-28",
    durationMinutes: 90,
    questionPaper: {
      name: "CS304-UnitTest2.pdf",
      type: "application/pdf",
      sizeBytes: 315420,
      uploadedAt: "2026-11-25",
    },
    questions: [
      {
        id: "q-cs304-1",
        number: 1,
        type: "short_answer",
        text: "What are the ACID properties of a database transaction?",
        maxMarks: 4,
        modelAnswer:
          "Atomicity (all or nothing), Consistency (preserves integrity constraints), Isolation (concurrent transactions do not interfere), and Durability (committed changes persist).",
        keywords: ["Atomicity", "Consistency", "Isolation", "Durability"],
        rubric: [
          {
            id: "r-cs304-1a",
            title: "All four properties named",
            description: "Lists Atomicity, Consistency, Isolation, Durability.",
            maxMarks: 2,
          },
          {
            id: "r-cs304-1b",
            title: "Brief explanations",
            description: "Accurate one-line definition for each property.",
            maxMarks: 2,
          },
        ],
      },
      {
        id: "q-cs304-2",
        number: 2,
        type: "numerical",
        text: "Given relation R(A, B, C, D) with FDs A->B, B->C, C->D, find the candidate key and highest normal form satisfied.",
        maxMarks: 6,
        modelAnswer:
          "Closure A+ = {A, B, C, D}, so A is the candidate key. The relation satisfies 1NF, violates 2NF/3NF due to transitive dependencies B->C and C->D (not prime attributes).",
        keywords: ["A+", "candidate key", "transitive dependency", "2NF"],
        rubric: [
          {
            id: "r-cs304-2a",
            title: "Attribute closure & key",
            description: "Computes A+ and identifies A as candidate key.",
            maxMarks: 3,
          },
          {
            id: "r-cs304-2b",
            title: "Normal form justification",
            description: "Identifies transitive dependency and concludes 2NF.",
            maxMarks: 3,
          },
        ],
      },
    ],
    status: "published",
    createdAt: "2026-11-25",
  },
];

export const INITIAL_SUBMISSIONS: StudentSubmission[] = [
  {
    id: "subm-01",
    examId: "texm-cs401",
    studentName: "Rohan Sharma",
    registerNumber: "22CSE001",
    fileName: "22CSE001_CS401_Script.pdf",
    pageCount: 6,
    submittedAt: "2026-12-10 11:42",
    status: "ai_evaluated",
    evaluations: [
      {
        questionId: "q-cs401-1",
        extractedText:
          "Big-O denotes the asymptotic upper bound on running time. Binary search divides the array in half every step, so worst case is O(log n).",
        aiMarks: 2,
        moderatedMarks: 2,
        aiConfidence: 96,
        aiFeedback: "Accurate definition and complexity match.",
        teacherComment: "",
      },
      {
        questionId: "q-cs401-2",
        extractedText:
          "Greedy chooses the best option available at the current step. Dynamic programming breaks into subproblems and saves previous results to avoid recomputation.",
        aiMarks: 2,
        moderatedMarks: 2,
        aiConfidence: 92,
        aiFeedback: "Covers both approaches concisely.",
        teacherComment: "",
      },
      {
        questionId: "q-cs401-3",
        extractedText:
          "Dijkstra works on graphs with positive weights using a min-heap priority queue. Starts at dist[s]=0, relaxes edges (u,v) if dist[u]+w < dist[v]. Worked example traces vertices A->B->C->D. Complexity is O((V+E) log V).",
        aiMarks: 11,
        moderatedMarks: 11,
        aiConfidence: 87,
        aiFeedback: "Strong explanation and complexity; dry run omits final table row.",
        teacherComment: "",
      },
    ],
  },
  {
    id: "subm-02",
    examId: "texm-cs401",
    studentName: "Ananya Krishnan",
    registerNumber: "22CSE014",
    fileName: "22CSE014_CS401_Script.pdf",
    pageCount: 8,
    submittedAt: "2026-12-10 11:49",
    status: "reviewed",
    evaluations: [
      {
        questionId: "q-cs401-1",
        extractedText:
          "Big-O describes the upper bound of growth rate of an algorithm. Binary search takes O(log n) in the worst case.",
        aiMarks: 2,
        moderatedMarks: 2,
        aiConfidence: 98,
        aiFeedback: "Exact match with model answer.",
        teacherComment: "Clear and concise.",
      },
      {
        questionId: "q-cs401-2",
        extractedText:
          "Greedy commits to local optimal steps. DP solves overlapping subproblems using memoization/tabulation for global optimality.",
        aiMarks: 2,
        moderatedMarks: 2,
        aiConfidence: 95,
        aiFeedback: "Includes key distinction and memoization.",
        teacherComment: "Complete answer.",
      },
      {
        questionId: "q-cs401-3",
        extractedText:
          "Complete preconditions, pseudocode with priority queue, full 5-node weighted graph trace with intermediate distance table, and O((V+E) log V) proof.",
        aiMarks: 12.5,
        moderatedMarks: 13,
        aiConfidence: 94,
        aiFeedback: "Comprehensive answer meeting all rubric criteria.",
        teacherComment: "Full marks awarded after reviewing diagram neatness.",
      },
    ],
  },
  {
    id: "subm-03",
    examId: "texm-cs401",
    studentName: "Siddharth Patel",
    registerNumber: "23CSE032",
    fileName: "23CSE032_CS401_Script.pdf",
    pageCount: 5,
    submittedAt: "2026-12-10 11:55",
    status: "uploaded",
    evaluations: [],
  },
  {
    id: "subm-04",
    examId: "texm-cs401",
    studentName: "Kavya Sundaram",
    registerNumber: "22CSE041",
    fileName: "22CSE041_CS401_Script.jpg",
    pageCount: 4,
    submittedAt: "2026-12-10 12:04",
    status: "queued",
    evaluations: [],
  },
  {
    id: "subm-05",
    examId: "texm-cs304",
    studentName: "Rohan Sharma",
    registerNumber: "22CSE001",
    fileName: "22CSE001_CS304_UT2.pdf",
    pageCount: 3,
    submittedAt: "2026-11-28 10:35",
    status: "published",
    evaluations: [
      {
        questionId: "q-cs304-1",
        extractedText:
          "ACID stands for Atomicity, Consistency, Isolation, Durability with brief explanations for each.",
        aiMarks: 4,
        moderatedMarks: 4,
        aiConfidence: 97,
        aiFeedback: "All four properties correctly defined.",
        teacherComment: "Well structured.",
      },
      {
        questionId: "q-cs304-2",
        extractedText:
          "Found A+ = {A,B,C,D}. Candidate key is A. Identified transitive dependency B->C->D, highest normal form is 2NF.",
        aiMarks: 5.5,
        moderatedMarks: 5.5,
        aiConfidence: 91,
        aiFeedback: "Minor omission in explaining why 1NF holds first.",
        teacherComment: "Good derivation.",
      },
    ],
  },
  {
    id: "subm-06",
    examId: "texm-cs304",
    studentName: "Ananya Krishnan",
    registerNumber: "22CSE014",
    fileName: "22CSE014_CS304_UT2.pdf",
    pageCount: 4,
    submittedAt: "2026-11-28 10:39",
    status: "published",
    evaluations: [
      {
        questionId: "q-cs304-1",
        extractedText:
          "Defined Atomicity, Consistency, Isolation, and Durability with short banking transfer example.",
        aiMarks: 4,
        moderatedMarks: 4,
        aiConfidence: 99,
        aiFeedback: "Full rubric coverage.",
        teacherComment: "Excellent example.",
      },
      {
        questionId: "q-cs304-2",
        extractedText:
          "Computed closure A+ = ABCD, proved minimal candidate key, explained 1NF and 2NF hold and 3NF fails due to transitive dependency.",
        aiMarks: 6,
        moderatedMarks: 6,
        aiConfidence: 96,
        aiFeedback: "Complete derivation.",
        teacherComment: "Accurate.",
      },
    ],
  },
];
