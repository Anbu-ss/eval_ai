import type { SubmissionAiEvaluationBundle } from "@/types/ai-evaluation";

/**
 * Rich hand-crafted mock AI evaluation bundles for immediate teacher testing.
 * Includes low-confidence OCR flagging, missing concepts, factual errors,
 * and question-wise rubrics without awarding marks based on page count.
 */
export const MOCK_EVALUATION_BUNDLES: Record<string, SubmissionAiEvaluationBundle> = {
  "subm-01": {
    submissionId: "subm-01",
    examId: "texm-cs401",
    studentName: "Rohan Sharma",
    registerNumber: "22CSE001",
    decisionStatus: "pending_review",
    evaluatedAt: "2026-12-10 12:14",
    pipelineMode: "mock",
    pages: [
      {
        pageNumber: 1,
        fileName: "22CSE001_CS401_Page1.jpg",
        mimeType: "image/jpeg",
        ocrConfidence: 96,
        flaggedUnclear: false,
        detectedQuestions: [1, 2],
        rawOcrText:
          "Q1. Big-O denotes the asymptotic upper bound on running time as input size n grows. Binary search divides the array in half every step, so worst case time complexity is O(log n).\n\nQ2. Greedy chooses the best option available at the current step without backtracking. Dynamic programming breaks into overlapping subproblems and stores previous results to avoid recomputation.",
        previewLines: [
          "Q1) Big-O denotes the asymptotic upper bound on running time...",
          "Binary search halves array each step -> O(log n) worst case.",
          "Q2) Greedy picks best local option without reconsidering.",
          "DP breaks into overlapping subproblems and stores results.",
        ],
      },
      {
        pageNumber: 2,
        fileName: "22CSE001_CS401_Page2.jpg",
        mimeType: "image/jpeg",
        ocrConfidence: 74,
        flaggedUnclear: true,
        unclearReason:
          "Overwritten pseudocode lines and faint subscript notation in edge relaxation loop (74% OCR confidence).",
        detectedQuestions: [3],
        rawOcrText:
          "Q3. Dijkstra works on graphs with positive weights using a min-heap priority queue. Initialize dist[s]=0 and all others to inf. Repeatedly extract min vertex u and relax edges (u,v): if dist[u] + w(u,v) < dist[v] update dist[v]. Worked example traces vertices A -> B -> C -> D. [unclear notation near step 4] Time complexity stated as O(E log V) with binary heap.",
        previewLines: [
          "Q3) Dijkstra algorithm — single source shortest path.",
          "min-heap priority queue; dist[s] = 0; others = ∞.",
          "[Flagged: faint relaxation condition & overwritten step 4]",
          "Complexity written: O(E log V) with binary heap.",
        ],
      },
      {
        pageNumber: 3,
        fileName: "22CSE001_CS401_Page3.jpg",
        mimeType: "image/jpeg",
        ocrConfidence: 89,
        flaggedUnclear: false,
        detectedQuestions: [3],
        rawOcrText:
          "Continuation of Q3 dry run:\nIteration 1: Visit A (0), relax B=4, C=2\nIteration 2: Visit C (2), relax B=3, D=7\n(Final vertex D update row omitted.)",
        previewLines: [
          "Iteration 1: Visit A (0), B = 4, C = 2",
          "Iteration 2: Visit C (2), B = 3, D = 7",
          "[Dry run ends before settled row for D]",
        ],
      },
    ],
    analyses: [
      {
        questionId: "q-cs401-1",
        questionNumber: 1,
        maxMarks: 2,
        questionText:
          "Define Big-O notation and state the time complexity of binary search in the worst case.",
        extractedAnswer:
          "Big-O denotes the asymptotic upper bound on running time as input size n grows. Binary search divides the array in half every step, so worst case time complexity is O(log n).",
        modelAnswer:
          "Big-O notation expresses the upper bound of an algorithm's growth rate as input size n grows. Worst-case time complexity of binary search is O(log n).",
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
        rubricBreakdown: [
          {
            criterionId: "r-cs401-1a",
            title: "Definition of Big-O",
            maxMarks: 1,
            aiAwarded: 1,
            met: "full",
          },
          {
            criterionId: "r-cs401-1b",
            title: "Binary Search Complexity",
            maxMarks: 1,
            aiAwarded: 1,
            met: "full",
          },
        ],
        aiSuggestedMarks: 2,
        teacherFinalMarks: 2,
        explanation:
          "Both rubric criteria are completely satisfied: asymptotic upper bound is clearly stated and O(log n) worst-case complexity is correct.",
        missingConcepts: [],
        incorrectInformation: [],
        feedback: "Concise and accurate answer covering all required concepts.",
        improvementSuggestions: [
          "No changes required. Consider mentioning sorted input precondition for extra clarity.",
        ],
        teacherFeedback: "",
        ocrConfidence: 96,
        evaluationConfidence: 95,
        unclearHandwritingFlag: false,
        sourcePages: [1],
      },
      {
        questionId: "q-cs401-2",
        questionNumber: 2,
        maxMarks: 2,
        questionText:
          "Differentiate between greedy approach and dynamic programming.",
        extractedAnswer:
          "Greedy chooses the best option available at the current step without backtracking. Dynamic programming breaks into overlapping subproblems and stores previous results to avoid recomputation.",
        modelAnswer:
          "Greedy makes locally optimal choices without reconsidering previous decisions, whereas dynamic programming solves overlapping subproblems and stores results to guarantee a globally optimal solution.",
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
        rubricBreakdown: [
          {
            criterionId: "r-cs401-2a",
            title: "Greedy characterization",
            maxMarks: 1,
            aiAwarded: 1,
            met: "full",
          },
          {
            criterionId: "r-cs401-2b",
            title: "DP characterization",
            maxMarks: 1,
            aiAwarded: 1,
            met: "full",
          },
        ],
        aiSuggestedMarks: 2,
        teacherFinalMarks: 2,
        explanation:
          "Student accurately distinguishes greedy local decision-making from dynamic programming subproblem storage.",
        missingConcepts: [
          "Global optimality guarantee of DP not explicitly stated (minor).",
        ],
        incorrectInformation: [],
        feedback: "Clear conceptual contrast meeting both rubric items.",
        improvementSuggestions: [
          "Add one brief example pair (e.g., Dijkstra/Prim vs. 0/1 Knapsack) for stronger answers.",
        ],
        teacherFeedback: "",
        ocrConfidence: 93,
        evaluationConfidence: 91,
        unclearHandwritingFlag: false,
        sourcePages: [1],
      },
      {
        questionId: "q-cs401-3",
        questionNumber: 3,
        maxMarks: 13,
        questionText:
          "Explain Dijkstra's shortest path algorithm with pseudocode, dry run on a weighted graph, and analyze its time complexity using a binary heap.",
        extractedAnswer:
          "Dijkstra works on graphs with positive weights using a min-heap priority queue. Initialize dist[s]=0 and all others to inf. Repeatedly extract min vertex u and relax edges (u,v): if dist[u] + w(u,v) < dist[v] update dist[v]. Worked example traces vertices A -> B -> C -> D. [unclear notation near step 4] Time complexity stated as O(E log V) with binary heap.",
        modelAnswer:
          "Dijkstra's algorithm computes single-source shortest paths for graphs with non-negative edge weights. Initialize source distance to 0 and all others to infinity, repeatedly extract the minimum-distance unvisited vertex from a priority queue, and relax outgoing edges. Using a binary min-heap yields O((V + E) log V) time complexity.",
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
        rubricBreakdown: [
          {
            criterionId: "r-cs401-3a",
            title: "Concept & Preconditions",
            maxMarks: 3,
            aiAwarded: 2.5,
            met: "partial",
          },
          {
            criterionId: "r-cs401-3b",
            title: "Pseudocode Accuracy",
            maxMarks: 4,
            aiAwarded: 3.5,
            met: "partial",
          },
          {
            criterionId: "r-cs401-3c",
            title: "Dry Run / Worked Example",
            maxMarks: 4,
            aiAwarded: 3,
            met: "partial",
          },
          {
            criterionId: "r-cs401-3d",
            title: "Time Complexity Analysis",
            maxMarks: 2,
            aiAwarded: 1.5,
            met: "partial",
          },
        ],
        aiSuggestedMarks: 10.5,
        teacherFinalMarks: 10.5,
        explanation:
          "Strong core explanation and correct relaxation logic. Half-mark deductions applied for incomplete dry-run termination table, missing zero-weight edge mention, and omitted V term in binary-heap complexity.",
        missingConcepts: [
          "Non-negative (including zero-weight) edge constraint vs. strictly positive weights.",
          "Final settled distance row for vertex D in the dry-run table.",
          "Explicit derivation showing both V extract-min and E decrease-key operations.",
        ],
        incorrectInformation: [
          "Complexity written as O(E log V) instead of O((V + E) log V) for general graphs that may be disconnected.",
        ],
        feedback:
          "Good command of Dijkstra's algorithm and relaxation step. Manual verification recommended on Page 2 where OCR flagged overwritten pseudocode notation.",
        improvementSuggestions: [
          "Include the full V + E term when analyzing binary heap priority queue complexity.",
          "Always complete the final settled iteration row in trace tables.",
          "Avoid overwriting lines in pseudocode so scans remain crisp and legible.",
        ],
        teacherFeedback: "",
        ocrConfidence: 74,
        evaluationConfidence: 79,
        unclearHandwritingFlag: true,
        unclearRegions: [
          "Page 2, lines 6–8 (edge relaxation condition & overwritten step 4)",
        ],
        sourcePages: [2, 3],
      },
    ],
  },
};
