const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../modul/users');

const router = express.Router();

// POST /api/users/register
router.post(
  '/register',
  [
    body('full_name').notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('city').notEmpty().withMessage('City is required'),
  ],
  async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
        }

        const { full_name, email, password, city, user_type, created_by } = req.body;

        let user = await User.findOne({ where: { email } });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

            user = await User.create({
            full_name,
            email,
            password: hashedPassword,
            city,
            user_type: user_type || 'simple_user',
            created_by: created_by || null
        });

        res.status(201).json({ msg: 'User registered successfully', user: { id: user.id, email: user.email } });
    } catch (err) {
      console.error(err);
      res.status(500).send('Server error');
    }
  }
);

module.exports = router;



