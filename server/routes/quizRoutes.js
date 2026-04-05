const express = require('express');
const router = express.Router();
const { getQuestions, seedQuestions } = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');

router.get('/questions', protect, getQuestions);
router.post('/seed', seedQuestions);

module.exports = router;