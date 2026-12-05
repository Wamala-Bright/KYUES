import { body, validationResult } from 'express-validator';
import {
  createRecord,
  updateRecord,
  getRecord,
  listOrganizations,
  listCategories,
  getProjectCategoryIds,
  saveProjectCategories
} from '../models/management.js';

const TYPES = ['organization', 'project', 'category'];
const detailPath = (type, id) => `/${type}/${id}`;
const formPath = (type, id) => id ? `/manage/${type}/${id}/edit` : `/manage/${type}/new`;

// Rules are conditional because each record type has different required fields.
export const managementValidation = [
  body('name')
    .trim().notEmpty().withMessage('Name is required.')
    .bail().isLength({ min: 3, max: 200 }).withMessage('Name must be between 3 and 200 characters.')
    .bail().escape(),
  body('description')
    .trim().notEmpty().withMessage('Description is required.')
    .bail().isLength({ max: 500 }).withMessage('Description must not exceed 500 characters.')
    .bail().escape(),
  body('email').if((value, { req }) => req.params.type === 'organization')
    .trim().notEmpty().withMessage('Contact email is required.')
    .bail().normalizeEmail().isEmail().withMessage('Enter a valid contact email.'),
  body('organization_id').if((value, { req }) => req.params.type === 'project')
    .notEmpty().withMessage('Select an organization.')
    .bail().isInt({ min: 1 }).withMessage('Select a valid organization.'),
  body('location').if((value, { req }) => req.params.type === 'project')
    .trim().notEmpty().withMessage('Project location is required.')
    .bail().isLength({ min: 2, max: 200 }).withMessage('Location must be between 2 and 200 characters.'),
  body('date').if((value, { req }) => req.params.type === 'project')
    .notEmpty().withMessage('Project date is required.')
    .bail().isISO8601({ strict: true }).withMessage('Enter a valid project date.')
];

export async function showCreate(req, res) {
  const { type } = req.params;
  if (!TYPES.includes(type)) return res.sendStatus(404);
  res.render('manage-form', {
    title: `Add ${type}`,
    type,
    record: {},
    organizations: await listOrganizations()
  });
}

export async function showEdit(req, res) {
  const { type, id } = req.params;
  if (!TYPES.includes(type) || !/^\d+$/.test(id)) return res.sendStatus(404);
  const record = await getRecord(type, id);
  if (!record) return res.sendStatus(404);
  res.render('manage-form', {
    title: `Edit ${type}`,
    type,
    record,
    organizations: await listOrganizations()
  });
}

export async function save(req, res) {
  const { type, id } = req.params;
  if (!TYPES.includes(type)) return res.sendStatus(404);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach(({ msg }) => req.flash('error', msg));
    return res.redirect(formPath(type, id));
  }

  try {
    const data = { ...req.body, email: req.body.email?.trim() };
    if (type === 'project') data.organization_id = Number(data.organization_id);
    const saved = id
      ? await updateRecord(type, id, data)
      : await createRecord(type, data);

    if (!saved) {
      req.flash('error', `The ${type} could not be found.`);
      return res.redirect(formPath(type, id));
    }

    const recordId = id || saved.id;
    req.flash('success', `${type[0].toUpperCase()}${type.slice(1)} ${id ? 'updated' : 'created'} successfully.`);
    return res.redirect(detailPath(type, recordId));
  } catch (error) {
    console.error(`Unable to save ${type}:`, error);
    req.flash('error', error.code === '23505'
      ? 'A record with that name already exists. Choose a different name.'
      : error.code === '23503'
        ? 'The selected organization or category is no longer available.'
        : 'Unable to save this record. Check the information and try again.');
    return res.redirect(formPath(type, id));
  }
}

export async function showAssign(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.sendStatus(404);
  const project = await getRecord('project', id);
  if (!project) return res.sendStatus(404);
  res.render('assign-categories', {
    title: 'Update Project Categories',
    project,
    categories: await listCategories(),
    selected: await getProjectCategoryIds(id)
  });
}

export async function saveAssign(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.sendStatus(404);
  const project = await getRecord('project', id);
  if (!project) return res.sendStatus(404);

  let ids = req.body.category_ids || [];
  if (!Array.isArray(ids)) ids = [ids];
  if (ids.some((value) => !/^\d+$/.test(String(value)))) {
    req.flash('error', 'One or more category selections are invalid.');
    return res.redirect(`/project/${id}/categories`);
  }
  ids = [...new Set(ids.map(Number))];
  const allowed = new Set((await listCategories()).map((category) => Number(category.id)));
  if (ids.some((categoryId) => !allowed.has(categoryId))) {
    req.flash('error', 'One or more selected categories do not exist.');
    return res.redirect(`/project/${id}/categories`);
  }

  try {
    await saveProjectCategories(id, ids);
    req.flash('success', 'Project categories updated successfully.');
    return res.redirect(`/project/${id}`);
  } catch (error) {
    console.error('Unable to update project categories:', error);
    req.flash('error', 'Categories could not be updated. Please try again.');
    return res.redirect(`/project/${id}/categories`);
  }
}
