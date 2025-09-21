// models/Vote.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // database connection instance

const Vote = sequelize.define("Vote", {
  vote_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  problem_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  vote_type: {
    type: DataTypes.ENUM('upvote', 'downvote'),
    allowNull: false,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: "votes",
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ["user_id", "problem_id"] // enforce one vote per user/problem
    }
  ]
});

module.exports = Vote;
