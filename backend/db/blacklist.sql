-- backend/db/blacklist.sql
CREATE TABLE IF NOT EXISTS blacklist (
    id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE, -- NULL means indefinite
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);