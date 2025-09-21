CREATE TYPE user_type AS ENUM ('admin', 'staff', 'simple_user');

-- Users table (stores all types of users)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    user_type user_type NOT NULL DEFAULT 'simple_user',
    created_by INTEGER REFERENCES users(id), -- Only for staff (admin who created them)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TYPE problem_status AS ENUM ('pending', 'in_progress', 'resolved', 'rejected');

CREATE TABLE problems (
    problem_id SERIAL PRIMARY KEY,
    img TEXT,
    location VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    status problem_status NOT NULL DEFAULT 'pending',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
        ON DELETE CASCADE
);

-- Vote types enum
CREATE TYPE vote_type AS ENUM ('upvote', 'downvote');

-- Votes table
CREATE TABLE votes (
    vote_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    problem_id INT NOT NULL,
    vote_type vote_type NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    FOREIGN KEY (problem_id) REFERENCES problems(problem_id)
        ON DELETE CASCADE,
    UNIQUE (user_id, problem_id) -- one user can only vote once per problem
);