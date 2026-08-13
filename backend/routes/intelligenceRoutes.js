const express = require('express');
const router = express.Router();
const intelligenceModel = require('../models/intelligenceModel');
const intelligenceController = require('../controllers/intelligenceController');

router.get(
    '/demand-prediction',
    intelligenceController.getDemandPrediction
);
router.get(
    '/acquisition-suggestions',
    intelligenceController.getAcquisitionSuggestions
);
router.get('/test-data', (req, res) => {

    intelligenceModel.getAcquisitionData((err, results) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(results);
    });

});
router.get(
    '/acquisition-intelligence',
    intelligenceController.getAcquisitionIntelligence
);
router.get(
    '/risk-members',
    intelligenceController.getRiskMembers
);
router.get('/health-data-test', (req, res) => {

    intelligenceModel.getHealthScoreData((err, results) => {

        if (err) {
            return res.status(500).json(err);
        }

        res.json(results[0]);
    });

});
router.get(
    '/health-score',
    intelligenceController.getLibraryHealthScore
);
router.get(
    '/insights',
    intelligenceController.getInsights
);
module.exports = router;