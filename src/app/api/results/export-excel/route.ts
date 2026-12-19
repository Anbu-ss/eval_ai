import { NextResponse, type NextRequest } from "next/server";
import ExcelJS from "exceljs";
import { getVerifiedSession } from "@/lib/auth/session";
import type { ExcelExportPayload } from "@/lib/results/analytics";

export async function POST(request: NextRequest) {
  const session = await getVerifiedSession();
  if (!session || (session.role !== "teacher" && session.role !== "admin")) {
    return NextResponse.json(
      { error: "Unauthorized. Teacher or Administrator access required." },
      { status: 403 }
    );
  }

  let body: ExcelExportPayload;
  try {
    body = (await request.json()) as ExcelExportPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  if (!body.examName || !Array.isArray(body.questions) || !Array.isArray(body.rows)) {
    return NextResponse.json(
      { error: "Missing required exam metadata, questions, or rows." },
      { status: 400 }
    );
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "EvalAI";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Marksheet", {
    views: [{ state: "frozen", ySplit: 4 }],
  });

  // Title banner
  const totalCols = 4 + body.questions.length + 4;
  sheet.mergeCells(1, 1, 1, totalCols);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = `EvalAI Consolidated Marksheet — ${body.examName} (${body.examCode})`;
  titleCell.font = { bold: true, size: 14, color: { argb: "FFFFFFFF" } };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1D4ED8" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  sheet.getRow(1).height = 28;

  // Subtitle row
  sheet.mergeCells(2, 1, 2, totalCols);
  const subtitleCell = sheet.getCell(2, 1);
  subtitleCell.value = `Department: ${body.department}  |  Maximum Marks: ${body.maxMarks}  |  Pass Threshold: ${body.passingPercentage}%  |  Generated: ${new Date().toISOString().slice(0, 10)}`;
  subtitleCell.font = { size: 10, color: { argb: "FF475569" } };
  subtitleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF1F5F9" },
  };
  subtitleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  sheet.getRow(2).height = 20;

  sheet.getRow(3).height = 8;

  // Header row (matches all required Excel export columns explicitly)
  const headers = [
    "Student Name",
    "Register Number",
    "Department",
    "Examination Name",
    ...body.questions.map((q) => `Q${q.number} (/${q.maxMarks})`),
    "Total Marks",
    "Maximum Marks",
    "Percentage",
    "Result Status",
  ];

  const headerRow = sheet.getRow(4);
  headers.forEach((label, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = label;
    cell.font = { bold: true, size: 10, color: { argb: "FF0F172A" } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE2E8F0" },
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FFCBD5E1" } },
      bottom: { style: "thin", color: { argb: "FF94A3B8" } },
      left: { style: "thin", color: { argb: "FFCBD5E1" } },
      right: { style: "thin", color: { argb: "FFCBD5E1" } },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: index >= 4 ? "center" : "left",
      wrapText: true,
    };
  });
  headerRow.height = 24;

  // Data rows
  body.rows.forEach((row, rIndex) => {
    const excelRow = sheet.getRow(5 + rIndex);
    const values: Array<string | number> = [
      row.studentName,
      row.registerNumber,
      row.department,
      body.examName,
      ...row.questionMarks.map((mark) => (mark === null ? "—" : mark)),
      row.totalMarks,
      body.maxMarks,
      `${row.percentage.toFixed(1)}%`,
      row.resultStatus,
    ];

    values.forEach((val, cIndex) => {
      const cell = excelRow.getCell(cIndex + 1);
      cell.value = val;
      cell.font = { size: 10, color: { argb: "FF0F172A" } };
      cell.border = {
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: cIndex >= 4 ? "center" : "left",
      };

      if (cIndex === values.length - 1) {
        const isPass = row.resultStatus === "Pass";
        cell.font = {
          bold: true,
          size: 10,
          color: { argb: isPass ? "FF15803D" : "FFB91C1C" },
        };
      }
    });
    excelRow.height = 20;
  });

  // Summary analytics block if provided
  if (body.analytics) {
    const startRow = 6 + body.rows.length;
    sheet.getRow(startRow).height = 10;

    const summaryRows: Array<[string, string | number]> = [
      ["Class Average", `${body.analytics.classAverage} / ${body.maxMarks}`],
      ["Highest Marks", `${body.analytics.highestMarks} / ${body.maxMarks}`],
      ["Lowest Marks", `${body.analytics.lowestMarks} / ${body.maxMarks}`],
      ["Pass Percentage", `${body.analytics.passPercentage}%`],
    ];

    summaryRows.forEach(([label, val], idx) => {
      const r = sheet.getRow(startRow + 1 + idx);
      const labelCell = r.getCell(1);
      const valCell = r.getCell(2);
      labelCell.value = label;
      labelCell.font = { bold: true, size: 10, color: { argb: "FF334155" } };
      labelCell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFF8FAFC" },
      };
      valCell.value = val;
      valCell.font = { bold: true, size: 10, color: { argb: "FF1D4ED8" } };
      r.height = 19;
    });
  }

  // Column widths
  sheet.getColumn(1).width = 24;
  sheet.getColumn(2).width = 18;
  sheet.getColumn(3).width = 28;
  sheet.getColumn(4).width = 30;
  body.questions.forEach((_, idx) => {
    sheet.getColumn(5 + idx).width = 12;
  });
  sheet.getColumn(5 + body.questions.length).width = 14;
  sheet.getColumn(6 + body.questions.length).width = 15;
  sheet.getColumn(7 + body.questions.length).width = 13;
  sheet.getColumn(8 + body.questions.length).width = 15;

  const buffer = await workbook.xlsx.writeBuffer();
  const safeCode = body.examCode.replace(/[^A-Za-z0-9_-]/g, "_") || "EvalAI";

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${safeCode}_marksheet.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
