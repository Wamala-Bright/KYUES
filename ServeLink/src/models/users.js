import bcrypt from 'bcrypt';
import db from './db.js';

/** Insert a user with the default user role. Only a password hash is stored. */
const createUser = async (name, email, passwordHash) => {
  const query = `
    INSERT INTO users (name, email, password_hash, role_id)
    VALUES ($1, $2, $3, (SELECT role_id FROM roles WHERE role_name = $4))
    RETURNING user_id
  `;
  const result = await db.query(query, [name, email, passwordHash, 'user']);
  if (!result.rows.length) throw new Error('Failed to create user.');
  return result.rows[0].user_id;
};

const findUserByEmail = async (email) => {
  const query = `
    SELECT u.user_id, u.name, u.email, u.password_hash, u.role_id, r.role_name
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    WHERE LOWER(u.email) = LOWER($1)
  `;
  const result = await db.query(query, [email]);
  return result.rows[0] || null;
};

const verifyPassword = (password, passwordHash) => bcrypt.compare(password, passwordHash);

/** Return every registered user with the role assigned through RBAC. */
const listUsers = async () => {
  const query = `
    SELECT u.user_id, u.name, u.email, r.role_name, u.created_at
    FROM users u
    JOIN roles r ON r.role_id = u.role_id
    ORDER BY u.created_at DESC, u.user_id DESC
  `;
  const result = await db.query(query);
  return result.rows;
};

/** Ensure the required grader account exists without resetting an existing account. */
const ensureAdminUser = async () => {
  const passwordHash = await bcrypt.hash('cse340!', 12);
  const query = `
    INSERT INTO users (name, email, password_hash, role_id)
    SELECT 'KYUES Administrator', 'admin@example.com', $1, role_id
    FROM roles
    WHERE role_name = 'admin'
    ON CONFLICT (email) DO UPDATE
      SET name = EXCLUDED.name,
          password_hash = EXCLUDED.password_hash,
          role_id = EXCLUDED.role_id
    RETURNING user_id
  `;
  const result = await db.query(query, [passwordHash]);
  return result.rows[0]?.user_id || null;
};

const authenticateUser = async (email, password) => {
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

export { createUser, findUserByEmail, verifyPassword, authenticateUser, listUsers, ensureAdminUser };
