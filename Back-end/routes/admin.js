const express = require("express");
const router = express.Router();
const User = require("../modul/users");
const Problem = require("../modul/problems");
const Vote = require("../modul/vote");
const adminAuth = require("../middleware/adminAuth");

// ===============================
// Get all users (Admin only)
// ===============================
router.get("/users", adminAuth, async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'full_name', 'email', 'city', 'user_type', 'created_at'],
      order: [['created_at', 'DESC']]
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Update user role (Admin only)
// ===============================
router.patch("/users/:id/role", adminAuth, async (req, res) => {
  try {
    const { user_type } = req.body;
    const userId = req.params.id;

    // Validate user_type
    const validTypes = ['simple_user', 'staff', 'admin'];
    if (!user_type || !validTypes.includes(user_type)) {
      return res.status(400).json({ message: "Invalid user type. Must be one of: " + validTypes.join(', ') });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({ user_type });
    res.json({ message: "User role updated successfully", user: {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      user_type: user.user_type
    }});
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Get admin statistics (Admin only)
// ===============================
router.get("/statistics", adminAuth, async (req, res) => {
  try {
    const { Sequelize } = require("sequelize");

    // Get user counts by type
    const userStats = await User.findAll({
      attributes: [
        'user_type',
        [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']
      ],
      group: ['user_type']
    });

    // Get problem counts by status
    const problemStats = await Problem.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('problem_id')), 'count']
      ],
      group: ['status']
    });

    // Get total vote counts
    const voteStats = await Vote.findAll({
      attributes: [
        'vote_type',
        [Sequelize.fn('COUNT', Sequelize.col('vote_id')), 'count']
      ],
      group: ['vote_type']
    });

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsers = await User.count({
      where: {
        created_at: {
          [Sequelize.Op.gte]: thirtyDaysAgo
        }
      }
    });

    const recentProblems = await Problem.count({
      where: {
        created_at: {
          [Sequelize.Op.gte]: thirtyDaysAgo
        }
      }
    });

    const recentVotes = await Vote.count({
      where: {
        created_at: {
          [Sequelize.Op.gte]: thirtyDaysAgo
        }
      }
    });

    // Get top problems by vote score
    const topProblems = await Problem.findAll({
      attributes: [
        'problem_id',
        'location',
        'city',
        'status',
        'created_at',
        [
          Sequelize.literal(`(
            SELECT COALESCE(
              SUM(CASE WHEN vote_type = 'upvote' THEN 1 ELSE -1 END), 0
            )
            FROM votes 
            WHERE votes.problem_id = problems.problem_id
          )`),
          'vote_score'
        ]
      ],
      order: [
        [Sequelize.literal('vote_score'), 'DESC']
      ],
      limit: 5
    });

    res.json({
      users: userStats,
      problems: problemStats,
      votes: voteStats,
      recent: {
        users: recentUsers,
        problems: recentProblems,
        votes: recentVotes
      },
      topProblems
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Delete user (Admin only)
// ===============================
router.delete("/users/:id", adminAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Prevent admin from deleting themselves
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.destroy();
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
