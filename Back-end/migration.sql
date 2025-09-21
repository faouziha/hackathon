-- Migration script to add status column to existing problems table
-- Run this if you already have a problems table without the status column

-- Create the enum type if it doesn't exist
DO $$ BEGIN
    CREATE TYPE problem_status AS ENUM ('pending', 'in_progress', 'resolved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add the status column to the problems table
ALTER TABLE problems 
ADD COLUMN IF NOT EXISTS status problem_status NOT NULL DEFAULT 'pending';
