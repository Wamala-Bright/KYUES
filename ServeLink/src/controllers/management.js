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

const types = ['organization', 'project', 'category'];
const pathFor = (type, id) => type === 'organization'
  ? `/organization/${id}`
  : type === 'project' ? `/project/${id}` : `/category/${id}`;

// Validate only fields that belong to the selected record type. In particular,
// optional project fields must not fail validation merely because they are not
// part of an organization/category form.
export const managementValidation = [
  body('name')
    .trim().notEmpty().withMessage('Name is required.')
    .bail().isLength({ min: 3, max: 200 })
    .withMessage('Name must be between 3 and 200 characters.')
    .bail().escape(),
  body('description')
    .trim().notEmpty().withMessage('Description is required.')
    .bail().isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters.')
    .bail().escape(),
  body('email').if((value, { req }) => req.params.type === 'organization')
    .trim().notEmpty().withMessage('Contact email is required.')
    .bail().normalizeEmail().isEmail().withMessage('Enter a valid email address.'),
  body('organization_id').if((value, { req }) => req.params.type === 'project')
    .notEmpty().withMessage('Select an organization.')
    .bail().isInt({ min: 1 }).withMessage('Select a valid organization.'),
  body('location').if((value, { req }) => req.params.type === 'project')
    .trim().notEmpty().withMessage('Project location is required.')
    .bail().isLength({ min: 2, max: 200 }).withMessage('Enter a valid location.'),
  body('date').if((value, { req }) => req.params.type === 'project')
    .notEmpty().withMessage('Project date is required.')
    .bail().isISO8601().withMessage('Enter a valid project date.')
];

export async function showCreate(req, res) {
  const { type } = req.params;
  if (!types.includes(type)) return res.sendStatus(404);
  res.render('manage-form', {
    title: `Add ${type}`,
    type,
    record: {},
    organizations: await listOrganizations()
  });
}

export async function showEdit(req, res) {
  const { type, id } = req.params;
  if (!types.includes(type)) return res.sendStatus(404);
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
  if (!types.includes(type)) return res.sendStatus(404);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash('error', error.msg));
    return res.redirect(id ? `/manage/${type}/${id}/edit` : `/manage/${type}/new`);
  }

  try {
    const data = { ...req.body, email: req.body.email || req.body.contactEmail };
    const row = id
      ? (await updateRecord(type, id, data), { id })
      : await createRecord(type, data);
    req.flash('success', `${type[0].toUpperCase()}${type.slice(1)} ${id ? 'updated' : 'created'} successfully.`);
    return res.redirect(pathFor(type, row.id));
  } catch (error) {
    console.error(`Unable to save ${type}:`, error);
    req.flash('error', error.code === '23505'
      ? 'A record with that name already exists.'
      : 'The record could not be saved. Please check the information and try again.');
    return res.redirect(id ? `/manage/${type}/${id}/edit` : `/manage/${type}/new`);
  }
}

export async function showAssign(req, res) {
  const id = Number(req.params.id);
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
  const project = await getRecord('project', id);
  if (!project) return res.sendStatus(404);
  let ids = req.body.category_ids || [];
  if (!Array.isArray(ids)) ids = [ids];
  ids = ids.map(Number).filter(Number.isInteger);
  const allowed = new Set((await listCategories()).map((category) => category.id));
  if (ids.some((categoryId) => !allowed.has(categoryId))) {
    req.flash('error', 'Invalid category selection.');
    return res.redirect(`/project/${id}/categories`);
  }
  await saveProjectCategories(id, ids);
  req.flash('success', 'Project categories updated successfully.');
  return res.redirect(`/project/${id}`);
}
