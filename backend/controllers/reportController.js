const Report = require("../models/reportModel");
const PDFDocument = require("pdfkit");
const ExcelJS = require("exceljs");
const intelligenceModel = require("../models/intelligenceModel");
const { prepareIntelligenceReportData } = require("../utils/intelligenceReportData");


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

const drawReportSection = (doc, title, reservedSpace = 34) => {
    ensureReportSpace(doc, Math.max(34, reservedSpace));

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

const drawIntelligenceTable = (doc, columns, rows) => {
    const x = doc.page.margins.left;
    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const headerHeight = 28;
    const horizontalPadding = 6;
    const verticalPadding = 6;

    const normalizeText = (value) => String(value).replace(/[–—]/g, "-").replace(/•/g, "-");

    const getRowHeight = (row) => {
        let rowHeight = 20;
        doc.font("Helvetica").fontSize(8);
        columns.forEach((column) => {
            const value = normalizeText(row[column.key] ?? "—");
            const cellWidth = width * column.width - horizontalPadding * 2;
            rowHeight = Math.max(
                rowHeight,
                doc.heightOfString(value, { width: cellWidth }) + verticalPadding * 2
            );
        });
        return rowHeight;
    };

    const drawHeader = () => {
        const y = doc.y;
        doc.fillColor(REPORT_COLORS.navy).rect(x, y, width, headerHeight).fill();

        let currentX = x;
        columns.forEach((column) => {
            const columnWidth = width * column.width;
            doc.fillColor("#FFFFFF")
                .font("Helvetica-Bold")
                .fontSize(8)
                .text(normalizeText(column.label), currentX + horizontalPadding, y + 6, {
                    width: columnWidth - horizontalPadding * 2,
                    height: headerHeight - 8,
                    ellipsis: true
                });
            currentX += columnWidth;
        });
        doc.y = y + headerHeight;
    };

    let headerDrawn = false;
    if (rows.length === 0) {
        drawHeader();
    }

    rows.forEach((row, index) => {
        const values = columns.map((column) => normalizeText(row[column.key] ?? "—"));
        const rowHeight = getRowHeight(row);
        const bottom = doc.page.height - doc.page.margins.bottom;
        if (!headerDrawn) {
            if (doc.y + headerHeight + rowHeight > bottom) {
                doc.addPage();
            }
            drawHeader();
            headerDrawn = true;
        } else if (doc.y + rowHeight > bottom) {
            doc.addPage();
            drawHeader();
        }

        let currentX = x;

        const y = doc.y;
        doc.fillColor(index % 2 === 0 ? REPORT_COLORS.paleBlue : "#FFFFFF")
            .rect(x, y, width, rowHeight)
            .fill();
        doc.strokeColor(REPORT_COLORS.border).lineWidth(0.5).rect(x, y, width, rowHeight).stroke();

        values.forEach((value, columnIndex) => {
            const columnWidth = width * columns[columnIndex].width;
            doc.fillColor(REPORT_COLORS.text)
                .font("Helvetica")
                .fontSize(8)
                .text(value, currentX + horizontalPadding, y + verticalPadding, {
                    width: columnWidth - horizontalPadding * 2
                });
            currentX += columnWidth;
        });

        doc.y = y + rowHeight;
    });

    doc.moveDown(0.8);
};

const drawReportParagraph = (doc, text, fontSize = 10) => {
    const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const normalizedText = String(text).replace(/[–—]/g, "-").replace(/•/g, "-");
    doc.font("Helvetica").fontSize(fontSize);
    const height = doc.heightOfString(normalizedText, { width });
    ensureReportSpace(doc, height + 4);
    doc.fillColor(REPORT_COLORS.text).text(normalizedText, { width });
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
                 * PREPARE DATA USING SHARED ENGINE
                 * =====================================================
                 */

                const reportData = prepareIntelligenceReportData(
                    healthData,
                    riskData,
                    acquisitionData
                );
                const healthCalculation = reportData.health;
                const score = healthCalculation.health_score;
                const healthGrade = healthCalculation.health_grade;
                const penalties = healthCalculation.penalties;
                const metrics = healthCalculation.metrics;

                const books = reportData.books;
                const members = reportData.members;
                const alerts = reportData.alerts;
                const recommendations = reportData.recommendations;

                const pendingReservations = metrics.pendingReservations;
                const unpaidFinesCount = metrics.unpaidFinesCount;
                const unpaidFinesAmount = metrics.unpaidFinesAmount;
                const outOfStockBooks = metrics.outOfStockBooks;

                const riskPenalty = penalties.riskPenalty;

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

                drawReportParagraph(
                    doc,
                    `Operational snapshot: ${metrics.totalOverdueLoans} active overdue loans; ${pendingReservations} active pending reservations; ${unpaidFinesCount} unpaid fines totaling PKR ${unpaidFinesAmount.toFixed(2)}; ${outOfStockBooks} active book titles out of stock.`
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

                ensureReportSpace(doc, 132);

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
                    .rect(healthX, healthY, healthWidth, 122)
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
                        `Outstanding amount: PKR ${unpaidFinesAmount.toFixed(2)}`,
                        healthX + 165,
                        healthY + 59
                    )
                    .text(
                        `Out-of-stock books: ${outOfStockBooks}`,
                        healthX + 165,
                        healthY + 79
                    )
                    .text(
                        `Active overdue loans: ${metrics.totalOverdueLoans}`,
                        healthX + 165,
                        healthY + 99
                    );

                doc.y = healthY + 138;


                /*
                 * =====================================================
                 * PENALTY BREAKDOWN
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Health Score Breakdown",
                    160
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
                            factor: "Overdue Loans",
                            penalty: `-${penalties.overduePenalty || 0}`,
                            basis: `${metrics.totalOverdueLoans || 0} overdue / ${metrics.totalActiveLoans || 0} active`
                        },
                        {
                            factor: "Out-of-Stock Books",
                            penalty: `-${penalties.inventoryPenalty}`,
                            basis: `${outOfStockBooks} books`
                        },
                        {
                            factor: "Pending Reservations",
                            penalty: `-${penalties.reservationPenalty}`,
                            basis: `${pendingReservations} pending`
                        },
                        {
                            factor: "Unpaid Fines & Member Risk",
                            penalty: `-${riskPenalty}`,
                            basis: `PKR ${unpaidFinesAmount.toFixed(2)} unpaid / ${metrics.highRiskCount || 0} high risk`
                        }
                    ]
                );

                drawReportParagraph(
                    doc,
                    `Score reconciliation: 100 - ${penalties.overduePenalty} overdue - ${penalties.inventoryPenalty} inventory - ${penalties.reservationPenalty} reservations - ${penalties.riskPenalty} financial/member risk = ${score}.`,
                    9
                );


                /*
                 * =====================================================
                 * CRITICAL ALERTS
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Critical Alerts",
                    70
                );

                if (alerts.length === 0) {
                    drawReportParagraph(doc, "No current critical or elevated alerts detected.");
                } else {
                    alerts.forEach((alert) => {
                        drawReportParagraph(
                            doc,
                            `${alert.severity} — ${alert.type}: ${alert.message} Action: ${alert.action}`
                        );
                    });
                }

                doc.moveDown();


                /*
                 * =====================================================
                 * MEMBER RISK OVERVIEW
                 * =====================================================
                 */

                drawReportSection(
                    doc,
                    "Member Risk Overview",
                    100
                );

                if (members.length === 0) {

                    doc
                        .fontSize(12)
                        .font("Helvetica")
                        .text(
                            "No risk members detected."
                        );

                } else {

                    drawIntelligenceTable(
                        doc,
                        [
                            {
                                label: "Member",
                                key: "member_name",
                                width: 0.17
                            },
                            {
                                label: "Fine Count",
                                key: "fine_count",
                                width: 0.09
                            },
                            {
                                label: "Outstanding (PKR)",
                                key: "outstanding_balance",
                                width: 0.15
                            },
                            {
                                label: "Overdue Loans",
                                key: "overdue_count",
                                width: 0.11
                            },
                            {
                                label: "Risk Level",
                                key: "risk_level",
                                width: 0.11
                            },
                            {
                                label: "Risk Reason",
                                key: "risk_reason",
                                width: 0.37
                            }
                        ],
                        members.map(member => ({
                            ...member,
                            outstanding_balance: `PKR ${Number(member.total_fines).toFixed(2)}`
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
                    "Inventory Intelligence",
                    100
                );

                if (books.length === 0) {

                    doc
                        .fontSize(12)
                        .font("Helvetica")
                        .text(
                            "No inventory concerns detected."
                        );

                } else {

                    drawIntelligenceTable(
                        doc,
                        [
                            {
                                label: "Book",
                                key: "title",
                                width: 0.26
                            },
                            {
                                label: "Demand (90d)",
                                key: "recent_borrow_count",
                                width: 0.11
                            },
                            {
                                label: "Historical",
                                key: "borrow_count",
                                width: 0.10
                            },
                            {
                                label: "Available",
                                key: "available_copies",
                                width: 0.10
                            },
                            {
                                label: "Pending",
                                key: "pending_reservations",
                                width: 0.10
                            },
                            {
                                label: "Priority",
                                key: "priority_level",
                                width: 0.11
                            },
                            {
                                label: "Recommendation",
                                key: "recommendation",
                                width: 0.22
                            }
                        ],
                        books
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
                    "Demand Analysis - Last 90 Days",
                    70
                );

                const highDemandBooks =
                    books.filter(
                        book =>
                            Number(book.recent_borrow_count) >= 5
                    );

                if (highDemandBooks.length === 0) {

                    drawReportParagraph(doc, "No titles met the high-demand threshold of 5 borrowing transactions in the last 90 days.");

                } else {

                    highDemandBooks.forEach(book => {
                        drawReportParagraph(
                            doc,
                            `${book.title}: ${book.recent_borrow_count} borrowing transactions in the last 90 days; ${book.available_copies} available; ${book.pending_reservations} active pending reservations. ${book.recommendation}`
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
                    "Strategic Recommendations",
                    70
                );

                recommendations.forEach((recommendation) => {
                    drawReportParagraph(doc, `- ${recommendation}`);
                });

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