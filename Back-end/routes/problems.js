const express = require("express");
const multer = require("multer");
const router = express.Router();
const Problem = require("../modul/problems");
const uploadToCloudinary = require("../middleware/cloudinary");
const staffAuth = require("../middleware/staffAuth");

// Configure multer for single file upload
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  }
});

// ===============================
// Create a new problem (with Cloudinary image upload)
// ===============================
router.post("/", upload.single('image'), uploadToCloudinary, async (req, res) => {
  try {
    const { img, location, description, city, created_by } = req.body;

    if (!location || !description || !city || !created_by) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const problem = await Problem.create({
      img, // This will be the Cloudinary URL if an image was uploaded
      location,
      description,
      city,
      created_by,
    });

    res.status(201).json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Get all problems (with optional city filtering)
// ===============================
router.get("/", async (req, res) => {
  try {
    const { Sequelize } = require("sequelize");
    const Vote = require("../modul/vote");
    const { city_filter } = req.query;
    
    // Build where clause for city filtering
    let whereClause = {};
    if (city_filter && city_filter.toLowerCase() !== 'all') {
      whereClause.city = {
        [Sequelize.Op.iLike]: `%${city_filter}%`
      };
    }
    
    const problems = await Problem.findAll({
      where: whereClause,
      attributes: [
        'problem_id',
        'img',
        'location',
        'description',
        'city',
        'status',
        'created_by',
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
        [Sequelize.literal('vote_score'), 'DESC'],
        ['created_at', 'DESC']
      ]
    });
    res.json(problems);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Get one problem by ID with vote score
// ===============================
router.get("/:id", async (req, res) => {
  try {
    const { Sequelize } = require("sequelize");
    
    const problem = await Problem.findByPk(req.params.id, {
      attributes: [
        'problem_id',
        'img',
        'location',
        'description',
        'city',
        'status',
        'created_by',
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
      ]
    });
    
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }
    res.json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Update a problem by ID
// ===============================
router.put("/:id", async (req, res) => {
  try {
    const { img, location, description, city } = req.body;

    const problem = await Problem.findByPk(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    await problem.update({
      img,
      location,
      description,
      city,
    });

    res.json(problem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Update problem status (Staff only)
// ===============================
router.patch("/:id/status", staffAuth, async (req, res) => {
  try {
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'in_progress', 'resolved', 'rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be one of: " + validStatuses.join(', ') });
    }

    const problem = await Problem.findByPk(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    await problem.update({ status });
    res.json({ message: "Problem status updated successfully", problem });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Delete a problem by ID
// ===============================
router.delete("/:id", async (req, res) => {
  try {
    const problem = await Problem.findByPk(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    await problem.destroy();
    res.json({ message: "Problem deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
