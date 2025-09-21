const express = require("express");
const router = express.Router();
const Vote = require("../modul/vote");
const auth = require("../middleware/auth");

// ===============================
// Vote on a problem (upvote/downvote)
// ===============================
router.post("/:problemId", auth, async (req, res) => {
  try {
    const { problemId } = req.params;
    const { vote_type } = req.body;
    const userId = req.user.id;

    // Validate vote_type
    if (!vote_type || !['upvote', 'downvote'].includes(vote_type)) {
      return res.status(400).json({ message: "Invalid vote type. Must be 'upvote' or 'downvote'" });
    }

    // Check if user has already voted on this problem
    const existingVote = await Vote.findOne({
      where: {
        user_id: userId,
        problem_id: problemId
      }
    });

    if (existingVote) {
      // Update existing vote
      await existingVote.update({ vote_type });
      res.json({ message: "Vote updated successfully", vote: existingVote });
    } else {
      // Create new vote
      const newVote = await Vote.create({
        user_id: userId,
        problem_id: problemId,
        vote_type
      });
      res.json({ message: "Vote created successfully", vote: newVote });
    }
  } catch (err) {
    console.error('Vote error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Remove vote from a problem
// ===============================
router.delete("/:problemId", auth, async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user.id;

    const vote = await Vote.findOne({
      where: {
        user_id: userId,
        problem_id: problemId
      }
    });

    if (!vote) {
      return res.status(404).json({ message: "Vote not found" });
    }

    await vote.destroy();
    res.json({ message: "Vote removed successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Get vote counts for a problem
// ===============================
router.get("/:problemId/counts", async (req, res) => {
  try {
    const { problemId } = req.params;

    const upvotes = await Vote.count({
      where: {
        problem_id: problemId,
        vote_type: 'upvote'
      }
    });

    const downvotes = await Vote.count({
      where: {
        problem_id: problemId,
        vote_type: 'downvote'
      }
    });

    const score = upvotes - downvotes;

    res.json({
      upvotes,
      downvotes,
      score
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Get user's vote for a problem
// ===============================
router.get("/:problemId/user", auth, async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.user.id;

    const vote = await Vote.findOne({
      where: {
        user_id: userId,
        problem_id: problemId
      }
    });

    if (vote) {
      res.json({ vote_type: vote.vote_type });
    } else {
      res.json({ vote_type: null });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
