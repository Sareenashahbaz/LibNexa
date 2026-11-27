const intelligenceModel = require("../models/intelligenceModel");

/*
 * =========================================================
 * MEMBER RISK EVALUATOR HELPER
 * =========================================================
 */

const evaluateMemberRisk = (member) => {
    const fineCount = Number(member.fine_count) || 0;
    const totalFines = Number(member.total_fines) || 0;
    const overdueCount = Number(member.overdue_count) || 0;
    const activeLoanCount = Number(member.active_loan_count) || 0;

    let riskLevel = "Low";
    let recommendation = "Account in good standing";

    if (fineCount >= 3 || totalFines >= 2000 || overdueCount >= 2) {
        riskLevel = "High";
        recommendation = "Immediate administrative follow-up: restrict borrowing and demand return/payment";
    } else if (fineCount >= 1 || totalFines >= 500 || overdueCount >= 1) {
        riskLevel = "Medium";
        recommendation = "Send payment/return reminder and monitor upcoming transactions";
    }

    return {
        member_id: member.member_id,
        member_name: member.full_name,
        fine_count: fineCount,
        total_fines: totalFines,
        overdue_count: overdueCount,
        active_loan_count: activeLoanCount,
        risk_level: riskLevel,
        recommendation
    };
};


/*
 * =========================================================
 * SHARED RULE-BASED HEALTH SCORE CALCULATOR
 *
 * IMPORTANT:
 * Single source of truth for the Library Health Score.
 * Both the Intelligence Centre and PDF Reports use this.
 * =========================================================
 */

const calculateHealthScore = (healthData, riskData = []) => {
    const data =
        healthData && healthData.length
            ? healthData[0]
            : {};

    const totalActiveBooks = Number(data.total_active_books) || 0;
    const totalInventoryCopies = Number(data.total_inventory_copies) || 0;
    const outOfStockBooks = Number(data.out_of_stock_books) || 0;
    const pendingReservations = Number(data.total_pending_reservations) || 0;
    const unpaidFinesCount = Number(data.unpaid_fines_count) || 0;
    const unpaidFinesAmount = Number(data.unpaid_fines_amount) || 0;
    const totalActiveLoans = Number(data.total_active_loans) || 0;
    const totalOverdueLoans = Number(data.total_overdue_loans) || 0;
    const totalActiveMembers = Number(data.total_active_members) || 0;

    /*
     * 1. OVERDUE LOAN PENALTY (0 - 30 points)
     * Normalized against total active loans.
     */
    let overduePenalty = 0;
    if (totalOverdueLoans > 0 && totalActiveLoans > 0) {
        const overdueRate = totalOverdueLoans / totalActiveLoans;
        overduePenalty = Math.min(30, Math.round(overdueRate * 30));
    } else if (totalOverdueLoans > 0) {
        overduePenalty = Math.min(30, totalOverdueLoans * 5);
    }

    /*
     * 2. INVENTORY STOCKOUT PENALTY (0 - 25 points)
     * Normalized against total active book titles.
     */
    let inventoryPenalty = 0;
    if (outOfStockBooks > 0 && totalActiveBooks > 0) {
        const stockoutRate = outOfStockBooks / totalActiveBooks;
        inventoryPenalty = Math.min(25, Math.round(stockoutRate * 35));
    } else if (outOfStockBooks > 0) {
        inventoryPenalty = Math.min(25, outOfStockBooks * 5);
    }

    /*
     * 3. RESERVATION QUEUE BACKLOG PENALTY (0 - 25 points)
     * Scaled against library catalog size.
     */
    let reservationPenalty = 0;
    if (pendingReservations > 0 && totalActiveBooks > 0) {
        const reservationRatio = pendingReservations / totalActiveBooks;
        reservationPenalty = Math.min(25, Math.round(reservationRatio * 20) + Math.min(10, pendingReservations * 2));
    } else if (pendingReservations > 0) {
        reservationPenalty = Math.min(25, pendingReservations * 2);
    }

    /*
     * 4. FINANCIAL & MEMBER RISK PENALTY (0 - 20 points)
     * Evaluates unpaid fines and high/medium risk member counts.
     */
    const finePenalty = Math.min(12, Math.round(unpaidFinesAmount / 500));

    let highRiskCount = 0;
    let mediumRiskCount = 0;

    (riskData || []).forEach((rawMember) => {
        const evaluated = evaluateMemberRisk(rawMember);
        if (evaluated.risk_level === "High") {
            highRiskCount += 1;
        } else if (evaluated.risk_level === "Medium") {
            mediumRiskCount += 1;
        }
    });

    const riskMemberPenalty = Math.min(8, highRiskCount * 4 + mediumRiskCount * 2);
    const riskPenalty = Math.min(20, finePenalty + riskMemberPenalty);

    /*
     * FINAL HEALTH SCORE (0 - 100)
     */
    let score = 100 - overduePenalty - inventoryPenalty - reservationPenalty - riskPenalty;
    score = Math.max(0, Math.min(100, Math.round(score)));

    /*
     * HEALTH GRADE
     */
    let healthGrade = "Critical";
    if (score >= 90) {
        healthGrade = "Excellent";
    } else if (score >= 75) {
        healthGrade = "Good";
    } else if (score >= 60) {
        healthGrade = "Fair";
    } else if (score >= 40) {
        healthGrade = "Needs Attention";
    }

    /*
     * ACTIVE OPERATIONAL ISSUES
     */
    const issues = [];

    if (totalOverdueLoans > 0) {
        issues.push(`${totalOverdueLoans} overdue loan(s) pending return`);
    }

    if (outOfStockBooks > 0) {
        issues.push(`${outOfStockBooks} active book title(s) out of stock`);
    }

    if (pendingReservations > 0) {
        issues.push(`${pendingReservations} pending reservation request(s)`);
    }

    if (unpaidFinesCount > 0) {
        issues.push(`${unpaidFinesCount} unpaid fine(s) totaling Rs. ${unpaidFinesAmount.toFixed(2)}`);
    }

    if (highRiskCount > 0) {
        issues.push(`${highRiskCount} high-risk member account(s) detected`);
    }

    return {
        health_score: score,
        health_grade: healthGrade,
        penalties: {
            overduePenalty,
            inventoryPenalty,
            reservationPenalty,
            finePenalty,
            riskMemberPenalty,
            riskPenalty
        },
        metrics: {
            totalActiveBooks,
            totalInventoryCopies,
            outOfStockBooks,
            pendingReservations,
            unpaidFinesCount,
            unpaidFinesAmount,
            totalActiveLoans,
            totalOverdueLoans,
            totalActiveMembers,
            highRiskCount,
            mediumRiskCount
        },
        issues
    };
};


/*
 * =========================================================
 * 1. DEMAND PREDICTION
 * =========================================================
 */

const getDemandPrediction = (req, res) => {
    intelligenceModel.getCategoryDemand((err, results) => {
        if (err) {
            console.error("Demand prediction error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json({
            message: "Demand prediction generated",
            categories: results || []
        });
    });
};


/*
 * =========================================================
 * 2. BASIC ACQUISITION SUGGESTIONS
 * =========================================================
 */

const getAcquisitionSuggestions = (req, res) => {
    intelligenceModel.getAcquisitionSuggestions((err, results) => {
        if (err) {
            console.error("Acquisition suggestions error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json({
            message: "Acquisition suggestions generated",
            suggestions: results || []
        });
    });
};


/*
 * =========================================================
 * 3. ACQUISITION INTELLIGENCE
 * =========================================================
 */

const getAcquisitionIntelligence = (req, res) => {
    intelligenceModel.getAcquisitionData((err, results) => {
        if (err) {
            console.error("Acquisition intelligence error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        const books = results || [];

        const intelligence = books.map((book) => {
            const borrowCount = Number(book.borrow_count) || 0;
            const recentBorrowCount = Number(book.recent_borrow_count) || 0;
            const availableCopies = Number(book.available_copies) || 0;
            const totalCopies = Number(book.total_copies) || 1;
            const pendingReservations = Number(book.pending_reservations) || 0;

            /*
             * Multi-factor scoring
             */
            let demandScore = 0;
            if (recentBorrowCount >= 10 || borrowCount >= 15) {
                demandScore = 4;
            } else if (recentBorrowCount >= 5 || borrowCount >= 8) {
                demandScore = 3;
            } else if (recentBorrowCount >= 2 || borrowCount >= 4) {
                demandScore = 2;
            } else if (recentBorrowCount >= 1 || borrowCount >= 1) {
                demandScore = 1;
            }

            let supplyScore = 0;
            if (demandScore > 0 || pendingReservations > 0) {
                if (availableCopies === 0) {
                    supplyScore = 4;
                } else if (availableCopies <= 1) {
                    supplyScore = 3;
                } else if (availableCopies <= 3) {
                    supplyScore = 2;
                } else if (availableCopies <= 5) {
                    supplyScore = 1;
                }
            }

            let reservationScore = 0;
            if (pendingReservations >= 4) {
                reservationScore = 4;
            } else if (pendingReservations >= 2) {
                reservationScore = 3;
            } else if (pendingReservations >= 1) {
                reservationScore = 2;
            }

            const priorityScore = demandScore + supplyScore + reservationScore;

            let priorityLevel = "Low";
            let classification = "Healthy Stock";
            let recommendation = "Stock level is adequate for current circulation";

            if (borrowCount === 0 && recentBorrowCount === 0 && pendingReservations === 0) {
                priorityLevel = "Low";
                classification = availableCopies === 0 ? "Depleted / Inactive" : "Low Circulation";
                recommendation = "No borrowing demand recorded — acquisition not recommended";
            } else if (availableCopies === 0 && (pendingReservations > 0 || demandScore >= 2)) {
                priorityLevel = "High";
                classification = pendingReservations > 0 ? "Critical Inventory Shortage" : "Stock Depleted";
                recommendation = pendingReservations > 0
                    ? `Purchase additional copies immediately (${pendingReservations} pending reservation${pendingReservations > 1 ? "s" : ""})`
                    : "Out of stock with active demand — restock to meet anticipated borrowing";
            } else if (pendingReservations > 0 && pendingReservations >= availableCopies) {
                priorityLevel = "High";
                classification = "Reservation Pressure";
                recommendation = "Reservation queue exceeds available stock — purchase additional copies";
            } else if (priorityScore >= 8 || (demandScore >= 3 && availableCopies <= 1)) {
                priorityLevel = "High";
                classification = "High Demand / Low Stock";
                recommendation = "High circulation with minimal remaining stock — increase inventory";
            } else if (
                priorityScore >= 5 ||
                (demandScore >= 3 && availableCopies <= 4) ||
                (demandScore >= 3 && pendingReservations >= 1)
            ) {
                priorityLevel = "Medium";
                classification = availableCopies <= 3 ? "Moderate Demand / Low Stock" : "High Demand";
                recommendation = availableCopies <= 3
                    ? "Low available copies — consider restocking if demand grows"
                    : "Popular title — monitor stock levels regularly";
            } else {
                priorityLevel = "Low";
                classification = "Healthy Stock";
                recommendation = "Stock level is adequate for current circulation";
            }

            return {
                book_id: book.book_id,
                title: book.title,
                category: book.category,
                total_copies: totalCopies,
                available_copies: availableCopies,
                borrow_count: borrowCount,
                recent_borrow_count: recentBorrowCount,
                pending_reservations: pendingReservations,
                demand_score: demandScore,
                supply_score: supplyScore,
                reservation_score: reservationScore,
                priority_score: priorityScore,
                priority_level: priorityLevel,
                classification,
                recommendation
            };
        });

        /*
         * Sort: Highest priority score first, then highest pending reservations, then borrow count.
         */
        intelligence.sort((a, b) => {
            if (b.priority_score !== a.priority_score) {
                return b.priority_score - a.priority_score;
            }
            if (b.pending_reservations !== a.pending_reservations) {
                return b.pending_reservations - a.pending_reservations;
            }
            return b.borrow_count - a.borrow_count;
        });

        res.json({
            message: "Acquisition intelligence generated",
            books: intelligence
        });
    });
};


/*
 * =========================================================
 * 4. MEMBER RISK ANALYSIS
 *
 * NOTE: Strictly returns only High and Medium risk members
 * for the administrative watchlist. Low risk members are excluded.
 * =========================================================
 */

const getRiskMembers = (req, res) => {
    intelligenceModel.getMemberRiskData((err, results) => {
        if (err) {
            console.error("Member risk error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        const members = results || [];

        const riskAnalysis = members
            .map(evaluateMemberRisk)
            .filter((member) => member.risk_level === "High" || member.risk_level === "Medium");

        riskAnalysis.sort((a, b) => {
            const riskOrder = { High: 3, Medium: 2, Low: 1 };
            if (riskOrder[b.risk_level] !== riskOrder[a.risk_level]) {
                return riskOrder[b.risk_level] - riskOrder[a.risk_level];
            }
            if (b.total_fines !== a.total_fines) {
                return b.total_fines - a.total_fines;
            }
            return b.overdue_count - a.overdue_count;
        });

        res.json({
            message: "Risk member analysis generated",
            members: riskAnalysis
        });
    });
};


/*
 * =========================================================
 * 5. LIBRARY HEALTH SCORE
 * =========================================================
 */

const getLibraryHealthScore = (req, res) => {
    intelligenceModel.getHealthScoreData((err, healthData) => {
        if (err) {
            console.error("Library health data error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        intelligenceModel.getMemberRiskData((err, riskData) => {
            if (err) {
                console.error("Library health risk data error:", err);
                return res.status(500).json({ message: "Database error" });
            }

            const health = calculateHealthScore(healthData, riskData);

            res.json({
                message: "Library health score generated",
                ...health
            });
        });
    });
};


/*
 * =========================================================
 * 6. RULE-BASED INTELLIGENCE INSIGHTS
 * =========================================================
 */

const getInsights = (req, res) => {
    intelligenceModel.getAcquisitionData((err, books) => {
        if (err) {
            console.error("Insights acquisition error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        intelligenceModel.getMemberRiskData((err, members) => {
            if (err) {
                console.error("Insights member risk error:", err);
                return res.status(500).json({ message: "Database error" });
            }

            intelligenceModel.getHealthScoreData((err, health) => {
                if (err) {
                    console.error("Insights health error:", err);
                    return res.status(500).json({ message: "Database error" });
                }

                const insights = [];

                /*
                 * 1. Critical Inventory Shortage
                 */
                (books || []).forEach((book) => {
                    const availableCopies = Number(book.available_copies) || 0;
                    const pendingReservations = Number(book.pending_reservations) || 0;

                    if (availableCopies === 0 && pendingReservations > 0) {
                        insights.push({
                            severity: "High",
                            type: "Inventory Alert",
                            message: `"${book.title}" is completely out of stock with ${pendingReservations} pending reservation(s).`,
                            action: "Purchase additional copies immediately."
                        });
                    }
                });

                /*
                 * 2. High-Risk Members
                 */
                (members || []).forEach((rawMember) => {
                    const evaluated = evaluateMemberRisk(rawMember);
                    if (evaluated.risk_level === "High") {
                        const reasons = [];
                        if (evaluated.overdue_count > 0) {
                            reasons.push(`${evaluated.overdue_count} active overdue loan(s)`);
                        }
                        if (evaluated.total_fines > 0) {
                            reasons.push(`Rs. ${evaluated.total_fines.toFixed(2)} unpaid fines`);
                        }
                        insights.push({
                            severity: "High",
                            type: "Risk Member",
                            message: `${evaluated.member_name} requires attention: ${reasons.join(" and ") || "multiple risk flags"}.`,
                            action: "Send formal reminder and restrict borrowing."
                        });
                    }
                });

                /*
                 * 3. Overdue Rate Alert
                 */
                const healthRow = health && health.length ? health[0] : {};
                const totalActiveLoans = Number(healthRow.total_active_loans) || 0;
                const totalOverdueLoans = Number(healthRow.total_overdue_loans) || 0;

                if (totalOverdueLoans > 0 && totalActiveLoans > 0) {
                    const overdueRate = (totalOverdueLoans / totalActiveLoans) * 100;
                    if (overdueRate >= 25 || totalOverdueLoans >= 3) {
                        insights.push({
                            severity: overdueRate >= 50 ? "High" : "Medium",
                            type: "Overdue Alert",
                            message: `${totalOverdueLoans} of ${totalActiveLoans} active loans (${Math.round(overdueRate)}%) are overdue.`,
                            action: "Send automated return reminders to affected borrowers."
                        });
                    }
                }

                /*
                 * 4. Financial Alert
                 */
                const unpaidFinesAmount = Number(healthRow.unpaid_fines_amount) || 0;
                if (unpaidFinesAmount >= 2000) {
                    insights.push({
                        severity: "Medium",
                        type: "Financial Alert",
                        message: `Outstanding unpaid fines across library total Rs. ${unpaidFinesAmount.toFixed(2)}.`,
                        action: "Follow up on pending fine collections."
                    });
                }

                /*
                 * 5. High Demand / Near Depletion
                 */
                (books || []).forEach((book) => {
                    const borrowCount = Number(book.borrow_count) || 0;
                    const availableCopies = Number(book.available_copies) || 0;
                    const pendingReservations = Number(book.pending_reservations) || 0;

                    if (borrowCount >= 5 && availableCopies === 1 && pendingReservations === 0) {
                        insights.push({
                            severity: "Medium",
                            type: "Demand Trend",
                            message: `"${book.title}" has high circulation with only 1 available copy remaining.`,
                            action: "Monitor demand and consider increasing inventory."
                        });
                    }
                });

                /*
                 * Severity sorting: High -> Medium -> Low
                 */
                const severityOrder = { High: 3, Medium: 2, Low: 1 };
                insights.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);

                res.json({
                    message: "Rule-based insights generated",
                    total_insights: insights.length,
                    insights
                });
            });
        });
    });
};


module.exports = {
    getDemandPrediction,
    getAcquisitionSuggestions,
    getAcquisitionIntelligence,
    getRiskMembers,
    getLibraryHealthScore,
    getInsights,
    calculateHealthScore,
    evaluateMemberRisk
};