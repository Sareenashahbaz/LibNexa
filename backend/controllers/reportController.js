const Report = require("../models/reportModel");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
const intelligenceModel = require("../models/intelligenceModel");

/* =========================================================
   RULE-BASED MEMBER RISK
   Only unpaid fines should reach this function.
========================================================= */

const getMemberRiskLevel = (member) => {
    const fineCount = Number(member.fine_count || 0);
    const totalFines = Number(member.total_fines || 0);

    if (fineCount >= 3 || totalFines >= 2000) {
        return "High";
    }

    if (fineCount >= 1 || totalFines >= 500) {
        return "Medium";
    }

    return "Low";
};

/* =========================================================
   REPORT COLORS
========================================================= */

const REPORT_COLORS = {
    navy: "#17365D",
    blue: "#1F4E78",
    lightBlue: "#D9EAF7",
    paleBlue: "#F4F8FC",
    border: "#C7D3DF",
    text: "#1F2937",
    muted: "#5B6775"
};

/* =========================================================
   PDF HELPERS
========================================================= */

const ensureReportSpace = (doc, height) => {
    const bottom = doc.page.height - doc.page.margins.bottom;

    if (doc.y + height > bottom) {
        doc.addPage();
    }
};

const drawReportSection = (doc, title) => {
    ensureReportSpace(doc, 34);

    const x = doc.page.margins.left;

    doc.fillColor(REPORT_COLORS.blue)
        .rect(x, doc.y, 5, 22)
        .fill();

    doc.fillColor(REPORT_COLORS.navy)
        .fontSize(15)
        .text(title, x + 12, doc.y + 3);

    doc.moveDown(1.35);
};

const drawReportTable = (doc, columns, rows) => {
    const x = doc.page.margins.left;

    const width =
        doc.page.width -
        doc.page.margins.left -
        doc.page.margins.right;

    const headerHeight = 24;
    const rowHeight = 26;

    const drawHeader = () => {
        ensureReportSpace(doc, headerHeight);

        const y = doc.y;

        doc.fillColor(REPORT_COLORS.navy)
            .rect(x, y, width, headerHeight)
            .fill();

        let currentX = x;

        columns.forEach((column) => {
            const columnWidth = width * column.width;

            doc.fillColor("#FFFFFF")
                .fontSize(9)
                .font("Helvetica-Bold")
                .text(
                    column.label,
                    currentX + 6,
                    y + 7,
                    {
                        width: columnWidth - 12,
                        lineBreak: false,
                        ellipsis: true
                    }
                );

            currentX += columnWidth;
        });

        doc.y = y + headerHeight;
    };

    drawHeader();

    rows.forEach((row, index) => {
        const bottom =
            doc.page.height -
            doc.page.margins.bottom;

        if (doc.y + rowHeight > bottom) {
            doc.addPage();
            drawHeader();
        }

        const y = doc.y;

        doc.fillColor(
            index % 2 === 0
                ? REPORT_COLORS.paleBlue
                : "#FFFFFF"
        )
            .rect(x, y, width, rowHeight)
            .fill();

        doc.strokeColor(REPORT_COLORS.border)
            .lineWidth(0.5)
            .rect(x, y, width, rowHeight)
            .stroke();

        let currentX = x;

        columns.forEach((column) => {
            const columnWidth = width * column.width;

            doc.fillColor(REPORT_COLORS.text)
                .fontSize(9)
                .font("Helvetica")
                .text(
                    String(row[column.key] ?? "—"),
                    currentX + 6,
                    y + 8,
                    {
                        width: columnWidth - 12,
                        lineBreak: false,
                        ellipsis: true
                    }
                );

            currentX += columnWidth;
        });

        doc.y = y + rowHeight;
    });

    doc.moveDown(0.8);
};

const startStandardReport = (doc, title, subtitle) => {
    const pageWidth = doc.page.width;

    doc.fillColor(REPORT_COLORS.navy)
        .rect(0, 0, pageWidth, 112)
        .fill();

    doc.fillColor("#FFFFFF")
        .font("Helvetica-Bold")
        .fontSize(23)
        .text(title, 50, 35, {
            align: "center",
            width: pageWidth - 100
        });

    doc.fillColor("#D9EAF7")
        .font("Helvetica")
        .fontSize(10)
        .text(subtitle, 50, 72, {
            align: "center",
            width: pageWidth - 100
        });

    doc.y = 135;

    drawReportSection(doc, "Report Details");
};

/* =========================================================
   EXCEL HELPERS
========================================================= */

const styleWorksheet = (worksheet) => {
    worksheet.views = [
        {
            state: "frozen",
            ySplit: 1
        }
    ];

    worksheet.autoFilter = {
        from: "A1",
        to: `${String.fromCharCode(
            64 + worksheet.columns.length
        )}1`
    };

    const header = worksheet.getRow(1);

    header.height = 24;

    header.eachCell((cell) => {
        cell.font = {
            bold: true,
            color: {
                argb: "FFFFFFFF"
            }
        };

        cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
                argb: "FF17365D"
            }
        };

        cell.alignment = {
            vertical: "middle",
            horizontal: "center"
        };
    });

    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) {
            return;
        }

        row.eachCell((cell) => {
            cell.alignment = {
                vertical: "middle"
            };

            cell.border = {
                bottom: {
                    style: "thin",
                    color: {
                        argb: "FFD9E2EC"
                    }
                }
            };

            if (rowNumber % 2 === 1) {
                cell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: {
                        argb: "FFF4F8FC"
                    }
                };
            }
        });
    });
};

/* =========================================================
   STANDARD REPORT DATA
========================================================= */

const getBorrowedBooksReport = (req, res) => {
    Report.getBorrowedBooksReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving borrowed books report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Borrowed books report retrieved successfully",
            count: results.length,
            report: results
        });
    });
};

const getOverdueBooksReport = (req, res) => {
    Report.getOverdueBooksReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving overdue books report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Overdue books report retrieved successfully",
            count: results.length,
            report: results
        });
    });
};

const getFineReport = (req, res) => {
    Report.getFineReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving fine report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Fine report retrieved successfully",
            count: results.length,
            report: results
        });
    });
};

const getReservationReport = (req, res) => {
    Report.getReservationReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving reservation report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Reservation report retrieved successfully",
            count: results.length,
            report: results
        });
    });
};

const getMemberActivityReport = (req, res) => {
    Report.getMemberActivityReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error retrieving member activity report",
                error: err.message
            });
        }

        res.status(200).json({
            message: "Member activity report retrieved successfully",
            count: results.length,
            report: results
        });
    });
};

/* =========================================================
   FINE REPORT PDF
========================================================= */

const exportFineReportPDF = (req, res) => {
    Report.getFineReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating PDF report",
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=fine-report.pdf"
        );

        doc.pipe(res);

        startStandardReport(
            doc,
            "Library Fine Report",
            "Fine balances and payment status overview"
        );

        drawReportTable(
            doc,
            [
                {
                    label: "Fine ID",
                    key: "fine_id",
                    width: 0.12
                },
                {
                    label: "Member",
                    key: "full_name",
                    width: 0.25
                },
                {
                    label: "Book",
                    key: "title",
                    width: 0.35
                },
                {
                    label: "Amount",
                    key: "fine_amount",
                    width: 0.15
                },
                {
                    label: "Status",
                    key: "paid_status",
                    width: 0.13
                }
            ],
            results.map((fine) => ({
                ...fine,
                fine_amount: `Rs. ${Number(
                    fine.fine_amount || 0
                ).toFixed(2)}`
            }))
        );

        doc.end();
    });
};

/* =========================================================
   FINE REPORT EXCEL
========================================================= */

const exportFineReportExcel = async (req, res) => {
    Report.getFineReport(async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating Excel report",
                error: err.message
            });
        }

        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Fine Report");

        worksheet.columns = [
            {
                header: "Fine ID",
                key: "fine_id",
                width: 10
            },
            {
                header: "Member",
                key: "full_name",
                width: 25
            },
            {
                header: "Book",
                key: "title",
                width: 40
            },
            {
                header: "Fine Amount",
                key: "fine_amount",
                width: 15
            },
            {
                header: "Payment Status",
                key: "paid_status",
                width: 15
            }
        ];

        results.forEach((fine) => {
            worksheet.addRow(fine);
        });

        styleWorksheet(worksheet);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=fine-report.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();
    });
};

/* =========================================================
   BORROWED BOOKS PDF
========================================================= */

const exportBorrowedBooksPDF = (req, res) => {
    Report.getBorrowedBooksReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating PDF report",
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=borrowed-books-report.pdf"
        );

        doc.pipe(res);

        startStandardReport(
            doc,
            "Borrowed Books Report",
            "Current borrowing activity and due dates"
        );

        drawReportTable(
            doc,
            [
                {
                    label: "Transaction",
                    key: "transaction_id",
                    width: 0.14
                },
                {
                    label: "Member",
                    key: "full_name",
                    width: 0.21
                },
                {
                    label: "Book",
                    key: "title",
                    width: 0.27
                },
                {
                    label: "Issue date",
                    key: "issue_date",
                    width: 0.14
                },
                {
                    label: "Due date",
                    key: "due_date",
                    width: 0.14
                },
                {
                    label: "Status",
                    key: "status",
                    width: 0.10
                }
            ],
            results
        );

        doc.end();
    });
};

/* =========================================================
   BORROWED BOOKS EXCEL
========================================================= */

const exportBorrowedBooksExcel = async (req, res) => {
    Report.getBorrowedBooksReport(async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating Excel report",
                error: err.message
            });
        }

        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Borrowed Books");

        worksheet.columns = [
            {
                header: "Transaction ID",
                key: "transaction_id",
                width: 15
            },
            {
                header: "Member",
                key: "full_name",
                width: 25
            },
            {
                header: "Book",
                key: "title",
                width: 40
            },
            {
                header: "Issue Date",
                key: "issue_date",
                width: 20
            },
            {
                header: "Due Date",
                key: "due_date",
                width: 20
            },
            {
                header: "Return Date",
                key: "return_date",
                width: 20
            },
            {
                header: "Status",
                key: "status",
                width: 15
            }
        ];

        results.forEach((record) => {
            worksheet.addRow(record);
        });

        styleWorksheet(worksheet);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=borrowed-books-report.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();
    });
};

/* =========================================================
   RESERVATION PDF
========================================================= */

const exportReservationReportPDF = (req, res) => {
    Report.getReservationReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating PDF report",
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=reservation-report.pdf"
        );

        doc.pipe(res);

        startStandardReport(
            doc,
            "Reservation Report",
            "Book reservation requests and their current status"
        );

        drawReportTable(
            doc,
            [
                {
                    label: "Reservation",
                    key: "reservation_id",
                    width: 0.16
                },
                {
                    label: "Member",
                    key: "full_name",
                    width: 0.24
                },
                {
                    label: "Book",
                    key: "title",
                    width: 0.31
                },
                {
                    label: "Reservation date",
                    key: "reservation_date",
                    width: 0.17
                },
                {
                    label: "Status",
                    key: "status",
                    width: 0.12
                }
            ],
            results
        );

        doc.end();
    });
};

/* =========================================================
   RESERVATION EXCEL
========================================================= */

const exportReservationReportExcel = async (req, res) => {
    Report.getReservationReport(async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating Excel report",
                error: err.message
            });
        }

        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Reservations");

        worksheet.columns = [
            {
                header: "Reservation ID",
                key: "reservation_id",
                width: 15
            },
            {
                header: "Member",
                key: "full_name",
                width: 25
            },
            {
                header: "Book",
                key: "title",
                width: 40
            },
            {
                header: "Reservation Date",
                key: "reservation_date",
                width: 25
            },
            {
                header: "Status",
                key: "status",
                width: 15
            }
        ];

        results.forEach((record) => {
            worksheet.addRow(record);
        });

        styleWorksheet(worksheet);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=reservation-report.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();
    });
};

/* =========================================================
   MEMBER ACTIVITY PDF
========================================================= */

const exportMemberActivityPDF = (req, res) => {
    Report.getMemberActivityReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating PDF report",
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=member-activity-report.pdf"
        );

        doc.pipe(res);

        startStandardReport(
            doc,
            "Member Activity Report",
            "Member engagement, reservations and outstanding fines"
        );

        drawReportTable(
            doc,
            [
                {
                    label: "Member ID",
                    key: "member_id",
                    width: 0.15
                },
                {
                    label: "Member",
                    key: "full_name",
                    width: 0.33
                },
                {
                    label: "Borrowed",
                    key: "total_books_borrowed",
                    width: 0.16
                },
                {
                    label: "Reservations",
                    key: "total_reservations",
                    width: 0.17
                },
                {
                    label: "Total fines",
                    key: "total_fines",
                    width: 0.19
                }
            ],
            results.map((member) => ({
                ...member,
                total_fines: `Rs. ${Number(
                    member.total_fines || 0
                ).toFixed(2)}`
            }))
        );

        doc.end();
    });
};

/* =========================================================
   MEMBER ACTIVITY EXCEL
========================================================= */

const exportMemberActivityExcel = async (req, res) => {
    Report.getMemberActivityReport(async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating Excel report",
                error: err.message
            });
        }

        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Member Activity");

        worksheet.columns = [
            {
                header: "Member ID",
                key: "member_id",
                width: 15
            },
            {
                header: "Member Name",
                key: "full_name",
                width: 25
            },
            {
                header: "Books Borrowed",
                key: "total_books_borrowed",
                width: 20
            },
            {
                header: "Reservations",
                key: "total_reservations",
                width: 20
            },
            {
                header: "Total Fines",
                key: "total_fines",
                width: 20
            }
        ];

        results.forEach((member) => {
            worksheet.addRow(member);
        });

        styleWorksheet(worksheet);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=member-activity-report.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();
    });
};

/* =========================================================
   OVERDUE BOOKS PDF
========================================================= */

const exportOverdueBooksPDF = (req, res) => {
    Report.getOverdueBooksReport((err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating PDF report",
                error: err.message
            });
        }

        const doc = new PDFDocument();

        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=overdue-books-report.pdf"
        );

        doc.pipe(res);

        startStandardReport(
            doc,
            "Overdue Books Report",
            "Outstanding loans requiring follow-up"
        );

        drawReportTable(
            doc,
            [
                {
                    label: "Transaction",
                    key: "transaction_id",
                    width: 0.15
                },
                {
                    label: "Member",
                    key: "full_name",
                    width: 0.24
                },
                {
                    label: "Book",
                    key: "title",
                    width: 0.32
                },
                {
                    label: "Due date",
                    key: "due_date",
                    width: 0.16
                },
                {
                    label: "Days overdue",
                    key: "overdue_days",
                    width: 0.13
                }
            ],
            results
        );

        doc.end();
    });
};

/* =========================================================
   OVERDUE BOOKS EXCEL
========================================================= */

const exportOverdueBooksExcel = async (req, res) => {
    Report.getOverdueBooksReport(async (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Error generating Excel report",
                error: err.message
            });
        }

        const workbook = new ExcelJS.Workbook();

        const worksheet =
            workbook.addWorksheet("Overdue Books");

        worksheet.columns = [
            {
                header: "Transaction ID",
                key: "transaction_id",
                width: 15
            },
            {
                header: "Member",
                key: "full_name",
                width: 25
            },
            {
                header: "Book",
                key: "title",
                width: 40
            },
            {
                header: "Due Date",
                key: "due_date",
                width: 20
            },
            {
                header: "Overdue Days",
                key: "overdue_days",
                width: 15
            }
        ];

        results.forEach((record) => {
            worksheet.addRow(record);
        });

        styleWorksheet(worksheet);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=overdue-books-report.xlsx"
        );

        await workbook.xlsx.write(res);

        res.end();
    });
};

/* =========================================================
   LIBRARY INTELLIGENCE PDF
========================================================= */

const exportLibraryIntelligencePDF = (req, res) => {

    intelligenceModel.getHealthScoreData((err, healthData) => {

        if (err) {
            console.error("Intelligence report health error:", err);

            return res.status(500).json({
                message: "Database error"
            });
        }

        intelligenceModel.getMemberRiskData((err, riskData) => {

            if (err) {
                console.error("Intelligence report risk error:", err);

                return res.status(500).json({
                    message: "Database error"
                });
            }

            intelligenceModel.getAcquisitionData((err, acquisitionData) => {

                if (err) {
                    console.error(
                        "Intelligence report acquisition error:",
                        err
                    );

                    return res.status(500).json({
                        message: "Database error"
                    });
                }

                /*
                 * =====================================================
                 * PREPARE DATA
                 * =====================================================
                 */

                const health = healthData?.[0] || {};
                const books = acquisitionData || [];
                const members = riskData || [];

                /*
                 * =====================================================
                 * MEMBER RISK
                 *
                 * IMPORTANT:
                 * getMemberRiskData() now returns ONLY UNPAID fines.
                 *
                 * Therefore the report uses exactly the same
                 * risk rules as intelligenceController.js.
                 * =====================================================
                 */

                const memberRiskData = members.map(member => {

                    const fineCount =
                        Number(member.fine_count) || 0;

                    const totalFines =
                        Number(member.total_fines) || 0;

                    let riskLevel = "Low";

                    let recommendation =
                        "No action required";

                    if (
                        fineCount >= 3 ||
                        totalFines >= 2000
                    ) {
                        riskLevel = "High";

                        recommendation =
                            "Monitor borrowing activity and send warning";
                    }
                    else if (
                        fineCount >= 1 ||
                        totalFines >= 500
                    ) {
                        riskLevel = "Medium";

                        recommendation =
                            "Send reminder and monitor future returns";
                    }

                    return {
                        member_id: member.member_id,
                        member_name: member.full_name,
                        fine_count: fineCount,
                        total_fines: totalFines,
                        risk_level: riskLevel,
                        recommendation
                    };
                });

                /*
                 * =====================================================
                 * HEALTH SCORE
                 *
                 * THIS IS IDENTICAL TO intelligenceController.js
                 *
                 * Starting score = 100
                 *
                 * Reservation:
                 *   2 points each, maximum 25
                 *
                 * Unpaid fine amount:
                 *   1 point per Rs. 500, maximum 25
                 *
                 * Out of stock:
                 *   10 points each, maximum 20
                 *
                 * Risk members:
                 *   High = 10
                 *   Medium = 5
                 *   maximum 30
                 * =====================================================
                 */

                const pendingReservations =
                    Number(
                        health.total_pending_reservations
                    ) || 0;

                const unpaidFinesCount =
                    Number(
                        health.unpaid_fines_count
                    ) || 0;

                const unpaidFinesAmount =
                    Number(
                        health.unpaid_fines_amount
                    ) || 0;

                const outOfStockBooks =
                    Number(
                        health.out_of_stock_books
                    ) || 0;


                /*
                 * RESERVATION PENALTY
                 */

                const reservationPenalty =
                    Math.min(
                        pendingReservations * 2,
                        25
                    );


                /*
                 * FINE PENALTY
                 *
                 * IMPORTANT:
                 * Uses unpaid FINE AMOUNT, not fine count.
                 */

                const finePenalty =
                    Math.min(
                        Math.round(
                            unpaidFinesAmount / 500
                        ),
                        25
                    );


                /*
                 * INVENTORY PENALTY
                 */

                const inventoryPenalty =
                    Math.min(
                        outOfStockBooks * 10,
                        20
                    );


                /*
                 * RISK MEMBER PENALTY
                 */

                let riskPenalty = 0;

                members.forEach(member => {

                    const fineCount =
                        Number(member.fine_count) || 0;

                    const totalFines =
                        Number(member.total_fines) || 0;

                    if (
                        fineCount >= 3 ||
                        totalFines >= 2000
                    ) {
                        riskPenalty += 10;
                    }
                    else if (
                        fineCount >= 1 ||
                        totalFines >= 500
                    ) {
                        riskPenalty += 5;
                    }
                });

                riskPenalty =
                    Math.min(
                        riskPenalty,
                        30
                    );


                /*
                 * FINAL SCORE
                 *
                 * SAME FORMULA AS FRONTEND
                 */

                let score =
                    100 -
                    reservationPenalty -
                    finePenalty -
                    inventoryPenalty -
                    riskPenalty;

                score = Math.max(
                    0,
                    Math.min(100, score)
                );


                /*
                 * HEALTH GRADE
                 *
                 * SAME THRESHOLDS AS FRONTEND
                 */

                let healthGrade = "Critical";

                if (score >= 90) {
                    healthGrade = "Excellent";
                }
                else if (score >= 75) {
                    healthGrade = "Good";
                }
                else if (score >= 60) {
                    healthGrade = "Fair";
                }
                else if (score >= 40) {
                    healthGrade = "Needs Attention";
                }


                /*
                 * =====================================================
                 * CREATE PDF
                 * =====================================================
                 */

                const doc = new PDFDocument({
                    margin: 50
                });

                res.setHeader(
                    "Content-Type",
                    "application/pdf"
                );

                res.setHeader(
                    "Content-Disposition",
                    "attachment; filename=library-intelligence-report.pdf"
                );

                doc.pipe(res);


                /*
                 * =====================================================
                 * TITLE
                 * =====================================================
                 */

                const pageWidth = doc.page.width;

                doc.fillColor(REPORT_COLORS.navy)
                    .rect(0, 0, pageWidth, 112)
                    .fill();

                doc.fillColor("#FFFFFF")
                    .fontSize(24)
                    .font("Helvetica-Bold")
                    .text(
                        "Library Intelligence Report",
                        50,
                        35,
                        {
                            align: "center",
                            width: pageWidth - 100
                        }
                    );

                doc.fillColor("#D9EAF7")
                    .fontSize(10)
                    .font("Helvetica")
                    .text(
                        "Performance insights, risk analysis and strategic actions",
                        50,
                        72,
                        {
                            align: "center",
                            width: pageWidth - 100
                        }
                    );

                doc.y = 135;


                /*
                 * =====================================================
                 * EXECUTIVE SUMMARY
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Executive Summary"
                );

                doc.fillColor(REPORT_COLORS.text)
                    .fontSize(10)
                    .font("Helvetica")
                    .text(
                        "This report provides intelligence-driven insights into library performance, inventory pressure, member risk behavior, financial health, and strategic recommendations for decision-making."
                    );

                doc.moveDown();


                /*
                 * =====================================================
                 * LIBRARY HEALTH SCORE
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Library Health Score"
                );

                ensureReportSpace(doc, 102);

                const healthX =
                    doc.page.margins.left;

                const healthWidth =
                    doc.page.width -
                    doc.page.margins.left -
                    doc.page.margins.right;

                const healthY = doc.y;

                doc.fillColor(
                    REPORT_COLORS.lightBlue
                )
                    .rect(
                        healthX,
                        healthY,
                        healthWidth,
                        94
                    )
                    .fill();

                doc.fillColor(
                    REPORT_COLORS.navy
                )
                    .font("Helvetica-Bold")
                    .fontSize(26)
                    .text(
                        `${score}/100`,
                        healthX + 18,
                        healthY + 18
                    );

                doc.fillColor(
                    REPORT_COLORS.blue
                )
                    .fontSize(11)
                    .text(
                        healthGrade.toUpperCase(),
                        healthX + 20,
                        healthY + 52
                    );

                doc.fillColor(
                    REPORT_COLORS.text
                )
                    .font("Helvetica")
                    .fontSize(10)
                    .text(
                        `Pending reservations: ${pendingReservations}`,
                        healthX + 165,
                        healthY + 19
                    )
                    .text(
                        `Unpaid fines: ${unpaidFinesCount}`,
                        healthX + 165,
                        healthY + 39
                    )
                    .text(
                        `Outstanding amount: Rs. ${unpaidFinesAmount.toFixed(2)}`,
                        healthX + 165,
                        healthY + 59
                    )
                    .text(
                        `Out-of-stock books: ${outOfStockBooks}`,
                        healthX + 165,
                        healthY + 79
                    );

                doc.y = healthY + 110;


                /*
                 * =====================================================
                 * PENALTY BREAKDOWN
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Health Score Breakdown"
                );

                drawReportTable(
                    doc,
                    [
                        {
                            label: "Factor",
                            key: "factor",
                            width: 0.45
                        },
                        {
                            label: "Penalty",
                            key: "penalty",
                            width: 0.25
                        },
                        {
                            label: "Basis",
                            key: "basis",
                            width: 0.30
                        }
                    ],
                    [
                        {
                            factor: "Pending Reservations",
                            penalty: `-${reservationPenalty}`,
                            basis: `${pendingReservations} pending`
                        },
                        {
                            factor: "Unpaid Fines",
                            penalty: `-${finePenalty}`,
                            basis: `Rs. ${unpaidFinesAmount.toFixed(2)} unpaid`
                        },
                        {
                            factor: "Out-of-Stock Books",
                            penalty: `-${inventoryPenalty}`,
                            basis: `${outOfStockBooks} books`
                        },
                        {
                            factor: "Risk Members",
                            penalty: `-${riskPenalty}`,
                            basis: "High / Medium risk members"
                        }
                    ]
                );


                /*
                 * =====================================================
                 * CRITICAL ALERTS
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Critical Alerts"
                );

                let alertsFound = false;

                books.forEach(book => {

                    if (
                        Number(book.available_copies) === 0 &&
                        Number(book.pending_reservations) > 0
                    ) {

                        alertsFound = true;

                        doc
                            .fontSize(10)
                            .font("Helvetica")
                            .text(
                                `ALERT: ${book.title} is out of stock with ${book.pending_reservations} pending reservations.`
                            );
                    }
                });


                memberRiskData.forEach(member => {

                    if (
                        Number(member.total_fines) >= 2000
                    ) {

                        alertsFound = true;

                        doc
                            .fontSize(10)
                            .font("Helvetica")
                            .text(
                                `ALERT: ${member.member_name} has accumulated Rs. ${Number(member.total_fines).toFixed(2)} in unpaid fines.`
                            );
                    }
                });


                if (!alertsFound) {

                    doc
                        .fontSize(10)
                        .font("Helvetica")
                        .text(
                            "No critical alerts detected."
                        );
                }

                doc.moveDown();


                /*
                 * =====================================================
                 * MEMBER RISK OVERVIEW
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Member Risk Overview"
                );

                const riskyMembers =
                    memberRiskData.filter(
                        member =>
                            Number(member.total_fines) > 0
                    );

                if (riskyMembers.length === 0) {

                    doc
                        .fontSize(12)
                        .font("Helvetica")
                        .text(
                            "No risk members detected."
                        );

                } else {

                    drawReportTable(
                        doc,
                        [
                            {
                                label: "Member",
                                key: "member_name",
                                width: 0.40
                            },
                            {
                                label: "Fine Count",
                                key: "fine_count",
                                width: 0.17
                            },
                            {
                                label: "Risk Level",
                                key: "risk_level",
                                width: 0.18
                            },
                            {
                                label: "Total Unpaid",
                                key: "total_fines",
                                width: 0.25
                            }
                        ],
                        riskyMembers.map(member => ({
                            ...member,
                            total_fines:
                                `Rs. ${Number(
                                    member.total_fines
                                ).toFixed(2)}`
                        }))
                    );
                }

                doc.moveDown();


                /*
                 * =====================================================
                 * INVENTORY INTELLIGENCE
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Inventory Intelligence"
                );

                const inventoryBooks =
                    books.filter(
                        book =>
                            Number(
                                book.pending_reservations
                            ) > 0 ||
                            Number(
                                book.borrow_count
                            ) > 5
                    );

                if (inventoryBooks.length === 0) {

                    doc
                        .fontSize(12)
                        .font("Helvetica")
                        .text(
                            "No inventory concerns detected."
                        );

                } else {

                    drawReportTable(
                        doc,
                        [
                            {
                                label: "Book",
                                key: "title",
                                width: 0.45
                            },
                            {
                                label: "Borrowed",
                                key: "borrow_count",
                                width: 0.17
                            },
                            {
                                label: "Available",
                                key: "available_copies",
                                width: 0.18
                            },
                            {
                                label: "Pending",
                                key: "pending_reservations",
                                width: 0.20
                            }
                        ],
                        inventoryBooks
                    );
                }

                doc.moveDown();


                /*
                 * =====================================================
                 * DEMAND ANALYSIS
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Demand Analysis"
                );

                const highDemandBooks =
                    books.filter(
                        book =>
                            Number(
                                book.borrow_count
                            ) >= 5
                    );

                if (highDemandBooks.length === 0) {

                    doc
                        .fontSize(12)
                        .font("Helvetica")
                        .text(
                            "No significant demand spikes detected."
                        );

                } else {

                    highDemandBooks.forEach(book => {

                        doc
                            .fontSize(10)
                            .font("Helvetica")
                            .text(
                                `${book.title} is experiencing strong borrowing demand with ${book.borrow_count} borrow transactions.`
                            );
                    });
                }

                doc.moveDown();


                /*
                 * =====================================================
                 * STRATEGIC RECOMMENDATIONS
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Strategic Recommendations"
                );

                doc
                    .fontSize(10)
                    .font("Helvetica")
                    .text(
                        "• Increase inventory for books with reservation pressure."
                    );

                doc.text(
                    "• Follow up on unpaid fines to improve financial health."
                );

                doc.text(
                    "• Monitor high-risk members and repeated overdue returns."
                );

                doc.text(
                    "• Use borrowing trends to guide future acquisitions."
                );

                doc.text(
                    "• Review stock levels in high-demand categories."
                );

                doc.moveDown();


                /*
                 * =====================================================
                 * FOOTER
                 * =====================================================
                 */

                doc
                    .fontSize(10)
                    .font("Helvetica")
                    .text(
                        `Generated on: ${new Date().toLocaleDateString()}`,
                        {
                            align: "right"
                        }
                    );

                doc.end();
            });
        });
    });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    getBorrowedBooksReport,
    getOverdueBooksReport,
    getFineReport,
    getReservationReport,
    getMemberActivityReport,

    exportFineReportPDF,
    exportFineReportExcel,

    exportBorrowedBooksPDF,
    exportBorrowedBooksExcel,

    exportReservationReportPDF,
    exportReservationReportExcel,

    exportMemberActivityPDF,
    exportMemberActivityExcel,

    exportOverdueBooksPDF,
    exportOverdueBooksExcel,

    exportLibraryIntelligencePDF
};