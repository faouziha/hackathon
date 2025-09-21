const express = require('express');
const { body, validationResult } = require('express-validator');
const Vote = require('../modul/vote');

const router = express.Router();

// POST /api/votes
router.post(
  '/',
  [
    body('user_id').isInt().withMessage('user_id is required'),
    body('problem_id').isInt().withMessage('problem_id is required'),
    body('is_important').isBoolean().withMessage('is_important is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const { user_id, problem_id, is_important } = req.body;
    try {
      // Prevent duplicate votes
      const existing = await Vote.findOne({ where: { user_id, problem_id } });
      if (existing) {
        return res.status(400).json({ msg: 'User has already voted for this problem' });
      }
      const vote = await Vote.create({ user_id, problem_id, is_important });
      res.status(201).json({ msg: 'Vote registered', vote });
    } catch (err) {
      console.error(err);
      res.status(500).send('Server error');
    }
  }
);

module.exports = router;
