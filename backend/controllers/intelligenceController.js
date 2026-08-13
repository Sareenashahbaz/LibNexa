const intelligenceModel = require('../models/intelligenceModel');

const getDemandPrediction = (req, res) => {

    intelligenceModel.getCategoryDemand((err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        res.json({
            message: 'Demand prediction generated',
            categories: results
        });
    });
};
const getAcquisitionSuggestions = (req, res) => {

    intelligenceModel.getAcquisitionSuggestions((err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        res.json({
            message: 'Acquisition suggestions generated',
 
            suggestions: results
        });
    });
};
const getAcquisitionIntelligence = (req, res) => {

    intelligenceModel.getAcquisitionData((err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        const intelligence = results.map(book => {

            let demandScore = 0;
            let supplyScore = 0;
            let reservationScore = 0;

            // Demand Score
            if (book.borrow_count >= 10) {
                demandScore = 4;
            } else if (book.borrow_count >= 5) {
                demandScore = 3;
            } else if (book.borrow_count >= 2) {
                demandScore = 2;
            } else {
                demandScore = 1;
            }

            // Supply Score
            if (book.available_copies <= 1) {
                supplyScore = 3;
            } else if (book.available_copies <= 4) {
                supplyScore = 2;
            } else if (book.available_copies <= 9) {
                supplyScore = 1;
            } else {
                supplyScore = 0;
            }

            // Reservation Score
            if (book.pending_reservations >= 6) {
                reservationScore = 3;
            } else if (book.pending_reservations >= 3) {
                reservationScore = 2;
            } else if (book.pending_reservations >= 1) {
                reservationScore = 1;
            }

            const priorityScore =
                demandScore +
                supplyScore +
                reservationScore;

            let priorityLevel = 'Low';

            if (priorityScore >= 7) {
                priorityLevel = 'High';
            } else if (priorityScore >= 4) {
                priorityLevel = 'Medium';
            }

           let classification = '';
let recommendation = '';

if (
    book.available_copies === 0 &&
    book.pending_reservations > 0
) {
    classification = 'Critical Inventory Shortage';
    recommendation =
        'Purchase additional copies immediately';
}
else if (book.borrow_count >= 5) {
    classification = 'High Demand';
    recommendation =
        'Monitor demand and consider increasing stock';
}
else if (
    book.available_copies >= 5 &&
    book.pending_reservations === 0
) {
    classification = 'Healthy Stock';
    recommendation =
        'No action required';
}
else if (book.borrow_count === 0) {
    classification = 'Low Interest';
    recommendation =
        'Review relevance of this book';
}
else {
    classification = 'Moderate Demand';
    recommendation =
        'Continue monitoring usage';
}

return {
    title: book.title,
    borrow_count: book.borrow_count,
    available_copies: book.available_copies,
    pending_reservations: book.pending_reservations,
    priority_score: priorityScore,
    priority_level: priorityLevel,
    classification,
    recommendation
};
        });

        intelligence.sort(
            (a, b) =>
                b.priority_score - a.priority_score
        );

        res.json({
            message: 'Acquisition intelligence generated',
            books: intelligence
        });
    });
};
const getRiskMembers = (req, res) => {

    intelligenceModel.getMemberRiskData((err, results) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        const riskAnalysis = results.map(member => {

            let riskLevel = 'Low';
            let recommendation =
                'No action required';

            if (
                member.fine_count >= 3 ||
                member.total_fines >= 2000
            ) {
                riskLevel = 'High';
                recommendation =
                    'Monitor borrowing activity and send warning';
            }
            else if (
                member.fine_count >= 1 ||
                member.total_fines >= 500
            ) {
                riskLevel = 'Medium';
                recommendation =
                    'Send reminder and monitor future returns';
            }

            return {
                member_id: member.member_id,
                member_name: member.full_name,
                fine_count: member.fine_count,
                total_fines: member.total_fines,
                risk_level: riskLevel,
                recommendation
            };
        });

        res.json({
            message: 'Risk member analysis generated',
            members: riskAnalysis
        });
    });
};
const getLibraryHealthScore = (req, res) => {

    intelligenceModel.getHealthScoreData((err, healthData) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        intelligenceModel.getMemberRiskData((err, riskData) => {

            if (err) {
                return res.status(500).json({
                    message: 'Database error'
                });
            }

            const data = healthData[0];

            let score = 100;

            // Reservation Penalty
            const reservationPenalty =
                Math.min(
                    data.total_pending_reservations * 2,
                    25
                );

            // Fine Penalty
            const finePenalty =
                Math.min(
                    Math.round(
                        data.unpaid_fines_amount / 500
                    ),
                    25
                );

            // Inventory Penalty
            const inventoryPenalty =
                Math.min(
                    data.out_of_stock_books * 10,
                    20
                );

            // Risk Member Penalty
            let riskPenalty = 0;

            riskData.forEach(member => {

                if (member.total_fines >= 2000) {
                    riskPenalty += 10;
                }
                else if (member.total_fines >= 500) {
                    riskPenalty += 5;
                }

            });

            riskPenalty = Math.min(riskPenalty, 30);

            score =
                score -
                reservationPenalty -
                finePenalty -
                inventoryPenalty -
                riskPenalty;

            if (score < 0) {
                score = 0;
            }

            let healthGrade = '';

            if (score >= 90) {
                healthGrade = 'Excellent';
            }
            else if (score >= 75) {
                healthGrade = 'Good';
            }
            else if (score >= 60) {
                healthGrade = 'Fair';
            }
            else if (score >= 40) {
                healthGrade = 'Needs Attention';
            }
            else {
                healthGrade = 'Critical';
            }

            const issues = [];

            if (data.total_pending_reservations > 0) {
                issues.push(
                    `${data.total_pending_reservations} pending reservations`
                );
            }

            if (data.unpaid_fines_count > 0) {
                issues.push(
                    `${data.unpaid_fines_count} unpaid fines`
                );
            }

            if (data.out_of_stock_books > 0) {
                issues.push(
                    `${data.out_of_stock_books} out-of-stock books`
                );
            }

            if (riskPenalty > 0) {
                issues.push(
                    'Risk members detected'
                );
            }

            res.json({
                message:
                    'Library health score generated',

                health_score: score,

                health_grade: healthGrade,

                penalties: {
                    reservationPenalty,
                    finePenalty,
                    inventoryPenalty,
                    riskPenalty
                },

                issues
            });

        });

    });

};
const getInsights = (req, res) => {

    intelligenceModel.getAcquisitionData((err, books) => {

        if (err) {
            return res.status(500).json({
                message: 'Database error'
            });
        }

        intelligenceModel.getMemberRiskData((err, members) => {

            if (err) {
                return res.status(500).json({
                    message: 'Database error'
                });
            }

            intelligenceModel.getHealthScoreData((err, health) => {

                if (err) {
                    return res.status(500).json({
                        message: 'Database error'
                    });
                }

                const insights = [];

                // Inventory Shortage Insight
                books.forEach(book => {

                    if (
                        book.available_copies === 0 &&
                        book.pending_reservations > 0
                    ) {

                        insights.push({
                            severity: 'High',
                            type: 'Inventory Alert',
                            message:
                                `${book.title} has zero available copies and ${book.pending_reservations} pending reservations.`,
                            action:
                                'Purchase additional copies.'
                        });

                    }

                });

                // High Demand Insight
                books.forEach(book => {

                    if (book.borrow_count >= 5) {

                        insights.push({
                            severity: 'Medium',
                            type: 'Demand Trend',
                            message:
                                `${book.title} is experiencing high borrowing demand.`,
                            action:
                                'Monitor demand and increase stock if necessary.'
                        });

                    }

                });

                // Risk Member Insight
                members.forEach(member => {

                    if (
                        Number(member.total_fines) >= 2000
                    ) {

                        insights.push({
                            severity: 'High',
                            type: 'Risk Member',
                            message:
                                `${member.full_name} has accumulated Rs. ${member.total_fines} in fines.`,
                            action:
                                'Send warning and monitor borrowing activity.'
                        });

                    }

                });

                const data = health[0];

                // Library Health Insight
                if (
                    Number(data.unpaid_fines_amount) > 2000
                ) {

                    insights.push({
                        severity: 'Medium',
                        type: 'Financial Alert',
                        message:
                            `Outstanding unpaid fines total Rs. ${data.unpaid_fines_amount}.`,
                        action:
                            'Follow up on pending fine payments.'
                    });

                }

                res.json({
                    message: 'AI insights generated',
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
    getInsights
};