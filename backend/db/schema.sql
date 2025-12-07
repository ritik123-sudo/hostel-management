CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  roll_no VARCHAR(50) UNIQUE,
  phone VARCHAR(20),
  password_hash VARCHAR(512) NOT NULL,
  role VARCHAR(20) NOT NULL, -- 'student','proctor','warden'
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS proctor_assignments (
  id SERIAL PRIMARY KEY,
  proctor_id INT REFERENCES users(id) ON DELETE CASCADE,
  student_id INT REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (proctor_id, student_id)
);
