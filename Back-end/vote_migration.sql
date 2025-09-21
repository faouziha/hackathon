-- Migration script to update votes table for upvote/downvote system
-- Run this if you already have a votes table with is_important column

-- Create the vote_type enum if it doesn't exist
DO $$ BEGIN
    CREATE TYPE vote_type AS ENUM ('upvote', 'downvote');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Drop the old is_important column and add vote_type column
ALTER TABLE votes 
DROP COLUMN IF EXISTS is_important,
ADD COLUMN IF NOT EXISTS vote_type vote_type NOT NULL DEFAULT 'upvote';
