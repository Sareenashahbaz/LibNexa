const intelligenceModel = require("../models/intelligenceModel");

/*
 * =========================================================
 * SHARED RULE-BASED HEALTH SCORE CALCULATOR
 *
 * IMPORTANT:
 * This is the single source of truth for the Library Health
 * Score. Both the Intelligence Centre and the Intelligence
 * Report must use this same calculation.
 * =========================================================
 */

const calculateHealthScore = (healthData, riskData = []) => {
    const data =
        healthData && healthData.length
            ? healthData[0]
            : {};

    /*
     * Convert MySQL values to numbers.
     */

    const pendingReservations =
        Number(data.total_pending_reservations) || 0;

    const unpaidFinesCount =
        Number(data.unpaid_fines_count) || 0;

    const unpaidFinesAmount =
        Number(data.unpaid_fines_amount) || 0;

    const outOfStockBooks =
        Number(data.out_of_stock_books) || 0;


    /*
     * =====================================================
     * 1. RESERVATION PENALTY
     *
     * 2 points per pending reservation
     * Maximum penalty = 25
     * =====================================================
     */

    const reservationPenalty =
        Math.min(
            pendingReservations * 2,
            25
        );


    /*
     * =====================================================
     * 2. UNPAID FINE PENALTY
     *
     * 1 point per Rs. 500 unpaid
     * Maximum penalty = 25
     *
     * IMPORTANT:
     * Only UNPAID fines are included because the model
     * already filters using paid_status = 'Unpaid'.
     * =====================================================
     */

    const finePenalty =
        Math.min(
            Math.round(
                unpaidFinesAmount / 500
            ),
            25
        );


    /*
     * =====================================================
     * 3. INVENTORY PENALTY
     *
     * 10 points per out-of-stock book
     * Maximum penalty = 20
     * =====================================================
     */

    const inventoryPenalty =
        Math.min(
            outOfStockBooks * 10,
            20
        );


    /*
     * =====================================================
     * 4. MEMBER RISK PENALTY
     *
     * High Risk:
     * - 3+ unpaid fines
     * OR
     * - Rs. 2000+ unpaid fines
     *
     * Medium Risk:
     * - 1+ unpaid fine
     * OR
     * - Rs. 500+ unpaid fines
     *
     * High = 10 points
     * Medium = 5 points
     *
     * Maximum penalty = 30
     * =====================================================
     */

    let riskPenalty = 0;

    (riskData || []).forEach((member) => {

        const fineCount =
            Number(member.fine_count) || 0;

        const totalFines =
            Number(member.total_fines) || 0;


        if (
            fineCount >= 3 ||
            totalFines >= 2000
        ) {

            riskPenalty += 10;

        } else if (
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
     * =====================================================
     * FINAL HEALTH SCORE
     * =====================================================
     */

    let score =
        100 -
        reservationPenalty -
        finePenalty -
        inventoryPenalty -
        riskPenalty;


    score =
        Math.max(
            0,
            Math.min(100, score)
        );


    /*
     * =====================================================
     * HEALTH GRADE
     * =====================================================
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
     * OPERATIONAL ISSUES
     * =====================================================
     */

    const issues = [];


    if (pendingReservations > 0) {

        issues.push(
            `${pendingReservations} pending reservations`
        );
    }


    if (unpaidFinesCount > 0) {

        issues.push(
            `${unpaidFinesCount} unpaid fines`
        );
    }


    if (outOfStockBooks > 0) {

        issues.push(
            `${outOfStockBooks} out-of-stock books`
        );
    }


    if (riskPenalty > 0) {

        issues.push(
            "Risk members detected"
        );
    }


    /*
     * =====================================================
     * RETURN EVERYTHING NEEDED BY FRONTEND + REPORT
     * =====================================================
     */

    return {

        health_score: score,

        health_grade: healthGrade,

        penalties: {
            reservationPenalty,
            finePenalty,
            inventoryPenalty,
            riskPenalty
        },

        metrics: {
            pendingReservations,
            unpaidFinesCount,
            unpaidFinesAmount,
            outOfStockBooks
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

            console.error(
                "Demand prediction error:",
                err
            );

            return res.status(500).json({
                message: "Database error"
            });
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

    intelligenceModel.getAcquisitionSuggestions(
        (err, results) => {

            if (err) {

                console.error(
                    "Acquisition suggestions error:",
                    err
                );

                return res.status(500).json({
                    message: "Database error"
                });
            }


            res.json({
                message:
                    "Acquisition suggestions generated",

                suggestions:
                    results || []
            });

        }
    );
};


/*
 * =========================================================
 * 3. ACQUISITION INTELLIGENCE
 * =========================================================
 */

const getAcquisitionIntelligence = (req, res) => {

    intelligenceModel.getAcquisitionData(
        (err, results) => {

            if (err) {

                console.error(
                    "Acquisition intelligence error:",
                    err
                );

                return res.status(500).json({
                    message: "Database error"
                });
            }


            const books = results || [];


            const intelligence = books.map((book) => {

                const borrowCount =
                    Number(book.borrow_count) || 0;

                const availableCopies =
                    Number(book.available_copies) || 0;

                const pendingReservations =
                    Number(
                        book.pending_reservations
                    ) || 0;


                /*
                 * DEMAND SCORE
                 */

                let demandScore = 1;

                if (borrowCount >= 10) {
                    demandScore = 4;
                }
                else if (borrowCount >= 5) {
                    demandScore = 3;
                }
                else if (borrowCount >= 2) {
                    demandScore = 2;
                }


                /*
                 * SUPPLY SCORE
                 */

                let supplyScore = 0;

                if (availableCopies <= 1) {
                    supplyScore = 3;
                }
                else if (availableCopies <= 4) {
                    supplyScore = 2;
                }
                else if (availableCopies <= 9) {
                    supplyScore = 1;
                }


                /*
                 * RESERVATION SCORE
                 */

                let reservationScore = 0;

                if (pendingReservations >= 6) {
                    reservationScore = 3;
                }
                else if (pendingReservations >= 3) {
                    reservationScore = 2;
                }
                else if (pendingReservations >= 1) {
                    reservationScore = 1;
                }


                /*
                 * PRIORITY SCORE
                 */

                const priorityScore =
                    demandScore +
                    supplyScore +
                    reservationScore;


                /*
                 * PRIORITY LEVEL
                 */

                let priorityLevel = "Low";

                if (priorityScore >= 7) {
                    priorityLevel = "High";
                }
                else if (priorityScore >= 4) {
                    priorityLevel = "Medium";
                }


                /*
                 * CLASSIFICATION
                 */

                let classification =
                    "Moderate Demand";

                let recommendation =
                    "Continue monitoring usage";


                /*
                 * CRITICAL INVENTORY SHORTAGE
                 */

                if (
                    availableCopies === 0 &&
                    pendingReservations > 0
                ) {

                    classification =
                        "Critical Inventory Shortage";

                    recommendation =
                        "Purchase additional copies immediately";
                }


                /*
                 * HIGH DEMAND
                 */

                else if (borrowCount >= 5) {

                    classification =
                        "High Demand";

                    recommendation =
                        "Monitor demand and consider increasing stock";
                }


                /*
                 * HEALTHY STOCK
                 */

                else if (
                    availableCopies >= 5 &&
                    pendingReservations === 0
                ) {

                    classification =
                        "Healthy Stock";

                    recommendation =
                        "No action required";
                }


                /*
                 * LOW INTEREST
                 */

                else if (borrowCount === 0) {

                    classification =
                        "Low Interest";

                    recommendation =
                        "Review relevance of this book";
                }


                return {

                    book_id:
                        book.book_id,

                    title:
                        book.title,

                    category:
                        book.category,

                    borrow_count:
                        borrowCount,

                    available_copies:
                        availableCopies,

                    pending_reservations:
                        pendingReservations,

                    demand_score:
                        demandScore,

                    supply_score:
                        supplyScore,

                    reservation_score:
                        reservationScore,

                    priority_score:
                        priorityScore,

                    priority_level:
                        priorityLevel,

                    classification,

                    recommendation
                };

            });


            /*
             * Highest priority first.
             */

            intelligence.sort((a, b) => {

                if (
                    b.priority_score !==
                    a.priority_score
                ) {

                    return (
                        b.priority_score -
                        a.priority_score
                    );
                }


                return (
                    b.borrow_count -
                    a.borrow_count
                );

            });


            res.json({

                message:
                    "Acquisition intelligence generated",

                books:
                    intelligence

            });

        }
    );
};


/*
 * =========================================================
 * 4. MEMBER RISK ANALYSIS
 * =========================================================
 */

const getRiskMembers = (req, res) => {

    intelligenceModel.getMemberRiskData(
        (err, results) => {

            if (err) {

                console.error(
                    "Member risk error:",
                    err
                );

                return res.status(500).json({
                    message: "Database error"
                });
            }


            const members = results || [];


            const riskAnalysis =
                members.map((member) => {

                    const fineCount =
                        Number(
                            member.fine_count
                        ) || 0;

                    const totalFines =
                        Number(
                            member.total_fines
                        ) || 0;


                    let riskLevel = "Low";

                    let recommendation =
                        "No action required";


                    /*
                     * HIGH RISK
                     */

                    if (
                        fineCount >= 3 ||
                        totalFines >= 2000
                    ) {

                        riskLevel = "High";

                        recommendation =
                            "Monitor borrowing activity and send warning";
                    }


                    /*
                     * MEDIUM RISK
                     */

                    else if (
                        fineCount >= 1 ||
                        totalFines >= 500
                    ) {

                        riskLevel = "Medium";

                        recommendation =
                            "Send reminder and monitor future returns";
                    }


                    return {

                        member_id:
                            member.member_id,

                        member_name:
                            member.full_name,

                        fine_count:
                            fineCount,

                        total_fines:
                            totalFines,

                        risk_level:
                            riskLevel,

                        recommendation
                    };

                });


            /*
             * Highest risk first.
             */

            riskAnalysis.sort((a, b) => {

                const riskOrder = {
                    High: 3,
                    Medium: 2,
                    Low: 1
                };


                if (
                    riskOrder[b.risk_level] !==
                    riskOrder[a.risk_level]
                ) {

                    return (
                        riskOrder[b.risk_level] -
                        riskOrder[a.risk_level]
                    );
                }


                return (
                    b.total_fines -
                    a.total_fines
                );

            });


            res.json({

                message:
                    "Risk member analysis generated",

                members:
                    riskAnalysis

            });

        }
    );
};


/*
 * =========================================================
 * 5. LIBRARY HEALTH SCORE
 *
 * IMPORTANT:
 * Uses the shared calculateHealthScore() function.
 * =========================================================
 */

const getLibraryHealthScore = (req, res) => {

    intelligenceModel.getHealthScoreData(
        (err, healthData) => {

            if (err) {

                console.error(
                    "Library health data error:",
                    err
                );

                return res.status(500).json({
                    message: "Database error"
                });
            }


            intelligenceModel.getMemberRiskData(
                (err, riskData) => {

                    if (err) {

                        console.error(
                            "Library health risk data error:",
                            err
                        );

                        return res.status(500).json({
                            message: "Database error"
                        });
                    }


                    const health =
                        calculateHealthScore(
                            healthData,
                            riskData
                        );


                    res.json({

                        message:
                            "Library health score generated",

                        ...health

                    });

                }
            );

        }
    );
};


/*
 * =========================================================
 * 6. RULE-BASED INTELLIGENCE INSIGHTS
 * =========================================================
 */

const getInsights = (req, res) => {

    intelligenceModel.getAcquisitionData(
        (err, books) => {

            if (err) {

                console.error(
                    "Insights acquisition error:",
                    err
                );

                return res.status(500).json({
                    message: "Database error"
                });
            }


            intelligenceModel.getMemberRiskData(
                (err, members) => {

                    if (err) {

                        console.error(
                            "Insights member risk error:",
                            err
                        );

                        return res.status(500).json({
                            message: "Database error"
                        });
                    }


                    intelligenceModel.getHealthScoreData(
                        (err, health) => {

                            if (err) {

                                console.error(
                                    "Insights health error:",
                                    err
                                );

                                return res.status(500).json({
                                    message: "Database error"
                                });
                            }


                            const insights = [];


                            /*
                             * =================================================
                             * INVENTORY SHORTAGE
                             * =================================================
                             */

                            (books || []).forEach((book) => {

                                const availableCopies =
                                    Number(
                                        book.available_copies
                                    ) || 0;

                                const pendingReservations =
                                    Number(
                                        book.pending_reservations
                                    ) || 0;


                                if (
                                    availableCopies === 0 &&
                                    pendingReservations > 0
                                ) {

                                    insights.push({

                                        severity:
                                            "High",

                                        type:
                                            "Inventory Alert",

                                        message:
                                            `${book.title} has zero available copies and ${pendingReservations} pending reservations.`,

                                        action:
                                            "Purchase additional copies."

                                    });

                                }

                            });


                            /*
                             * =================================================
                             * HIGH DEMAND
                             * =================================================
                             */

                            (books || []).forEach((book) => {

                                const borrowCount =
                                    Number(
                                        book.borrow_count
                                    ) || 0;

                                const availableCopies =
                                    Number(
                                        book.available_copies
                                    ) || 0;

                                const pendingReservations =
                                    Number(
                                        book.pending_reservations
                                    ) || 0;


                                if (
                                    borrowCount >= 5 &&
                                    !(
                                        availableCopies === 0 &&
                                        pendingReservations > 0
                                    )
                                ) {

                                    insights.push({

                                        severity:
                                            "Medium",

                                        type:
                                            "Demand Trend",

                                        message:
                                            `${book.title} is experiencing high borrowing demand.`,

                                        action:
                                            "Monitor demand and increase stock if necessary."

                                    });

                                }

                            });


                            /*
                             * =================================================
                             * HIGH-RISK MEMBERS
                             * =================================================
                             */

                            (members || []).forEach((member) => {

                                const fineCount =
                                    Number(
                                        member.fine_count
                                    ) || 0;

                                const totalFines =
                                    Number(
                                        member.total_fines
                                    ) || 0;


                                if (
                                    fineCount >= 3 ||
                                    totalFines >= 2000
                                ) {

                                    insights.push({

                                        severity:
                                            "High",

                                        type:
                                            "Risk Member",

                                        message:
                                            `${member.full_name} has accumulated Rs. ${totalFines.toFixed(2)} in unpaid fines.`,

                                        action:
                                            "Send warning and monitor borrowing activity."

                                    });

                                }

                            });


                            /*
                             * =================================================
                             * FINANCIAL ALERT
                             * =================================================
                             */

                            const healthData =
                                health &&
                                health.length
                                    ? health[0]
                                    : {};


                            const unpaidFinesAmount =
                                Number(
                                    healthData.unpaid_fines_amount
                                ) || 0;


                            if (
                                unpaidFinesAmount > 2000
                            ) {

                                insights.push({

                                    severity:
                                        "Medium",

                                    type:
                                        "Financial Alert",

                                    message:
                                        `Outstanding unpaid fines total Rs. ${unpaidFinesAmount.toFixed(2)}.`,

                                    action:
                                        "Follow up on pending fine payments."

                                });

                            }


                            /*
                             * =================================================
                             * SORT
                             * =================================================
                             */

                            const severityOrder = {

                                High: 3,
                                Medium: 2,
                                Low: 1

                            };


                            insights.sort(
                                (a, b) =>
                                    severityOrder[b.severity] -
                                    severityOrder[a.severity]
                            );


                            res.json({

                                message:
                                    "Rule-based insights generated",

                                total_insights:
                                    insights.length,

                                insights

                            });

                        }
                    );

                }
            );

        }
    );
};


/*
 * =========================================================
 * EXPORTS
 * =========================================================
 */

module.exports = {

    getDemandPrediction,

    getAcquisitionSuggestions,

    getAcquisitionIntelligence,

    getRiskMembers,

    getLibraryHealthScore,

    getInsights,

    /*
     * Exported so the intelligence report controller can use
     * the EXACT SAME health-score rules.
     */

    calculateHealthScore

};