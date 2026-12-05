import db from './db.js';

export async function listOrganizations() {
  return (await db.query('SELECT organization_id AS id, name FROM organization ORDER BY name')).rows;
}

export async function listCategories() {
  return (await db.query('SELECT category_id AS id, name FROM categories ORDER BY name')).rows;
}

export async function getRecord(type, id) {
  const config = {
    organization: ['organization', 'organization_id', 'organization_id AS id, name, description, contact_email AS email, logo_filename AS image'],
    project: ['projects', 'project_id', 'project_id AS id, organization_id, title AS name, description, location, TO_CHAR(date, \'YYYY-MM-DD\') AS date, image_filename AS image'],
    category: ['categories', 'category_id', 'category_id AS id, name, description, image_filename AS image']
  }[type];
  if (!config) throw new Error('Invalid record type.');
  const { rows } = await db.query(`SELECT ${config[2]} FROM ${config[0]} WHERE ${config[1]} = $1`, [id]);
  return rows[0] || null;
}

export async function createRecord(type, data) {
  let query;
  let values;
  if (type === 'organization') {
    query = `INSERT INTO organization (name, description, contact_email, logo_filename)
      VALUES ($1, $2, $3, $4) RETURNING organization_id AS id`;
    values = [data.name, data.description, data.email, data.image || 'engineering-students.jpg'];
  } else if (type === 'category') {
    query = `INSERT INTO categories (name, description, image_filename)
      VALUES ($1, $2, $3) RETURNING category_id AS id`;
    values = [data.name, data.description, data.image || 'community_outreach.jfif'];
  } else if (type === 'project') {
    query = `INSERT INTO projects (organization_id, title, description, location, date, image_filename)
      VALUES ($1, $2, $3, $4, $5, $6) RETURNING project_id AS id`;
    values = [data.organization_id, data.name, data.description, data.location, data.date, data.image || 'projects.jfif'];
  } else {
    throw new Error('Invalid record type.');
  }
  return (await db.query(query, values)).rows[0];
}

export async function updateRecord(type, id, data) {
  let query;
  let values;
  if (type === 'organization') {
    query = `UPDATE organization SET name=$1, description=$2, contact_email=$3 WHERE organization_id=$4 RETURNING organization_id`;
    values = [data.name, data.description, data.email, id];
  } else if (type === 'category') {
    query = `UPDATE categories SET name=$1, description=$2 WHERE category_id=$3 RETURNING category_id`;
    values = [data.name, data.description, id];
  } else if (type === 'project') {
    query = `UPDATE projects SET organization_id=$1, title=$2, description=$3, location=$4, date=$5 WHERE project_id=$6 RETURNING project_id`;
    values = [data.organization_id, data.name, data.description, data.location, data.date, id];
  } else {
    throw new Error('Invalid record type.');
  }
  const result = await db.query(query, values);
  return result.rowCount ? { id: Number(id) } : null;
}

export async function getProjectCategoryIds(projectId) {
  return (await db.query('SELECT category_id FROM project_categories WHERE project_id=$1 ORDER BY category_id', [projectId])).rows.map((row) => Number(row.category_id));
}

export async function saveProjectCategories(projectId, categoryIds) {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM project_categories WHERE project_id=$1', [projectId]);
    for (const categoryId of categoryIds) {
      await client.query(
        'INSERT INTO project_categories (project_id, category_id) VALUES ($1, $2)',
        [projectId, categoryId]
      );
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
