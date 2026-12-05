import express from 'express';

import { showHomePage } from './controllers/index.js';
import {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationForm,
  processNewOrganizationForm,
  organizationValidation
} from './controllers/organizations.js';
import {
  showProjectsPage,
  showProjectDetailsPage
} from './controllers/projects.js';
import {
  showCategoriesPage,
  showCategoryDetailsPage
} from './controllers/categories.js';
import { testErrorPage, showNotFoundPage } from './controllers/errors.js';
import {
  registrationValidation, loginValidation,
  showUserRegistrationForm, processUserRegistrationForm,
  showLoginForm, processLoginForm, processLogout, showDashboard, showUsersPage
} from './controllers/users.js';
import { showCreate, showEdit, save, showAssign, saveAssign, managementValidation } from './controllers/management.js';
import { requireLogin, requireRole } from './middleware/auth.js';
import {
  showAssociationsPage,
  showShopPage,
  showEventsPage,
  showFamilyPage,
  showMembershipPage,
  showQuestionsPage,
  submitQuestion
} from './controllers/pages.js';

const router = express.Router();

router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);
router.get('/new-organization', requireRole('admin'), showNewOrganizationForm);
router.post('/new-organization', requireRole('admin'), organizationValidation, processNewOrganizationForm);
router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);
router.get('/categories', showCategoriesPage);
router.get('/manage/:type/new', requireRole('admin'), showCreate);
router.get('/manage/:type/:id/edit', requireRole('admin'), showEdit);
router.post('/manage/:type/new', requireRole('admin'), managementValidation, save);
router.post('/manage/:type/:id/edit', requireRole('admin'), managementValidation, save);
router.get('/project/:id/categories', requireRole('admin'), showAssign);
router.post('/project/:id/categories', requireRole('admin'), saveAssign);
router.get('/category/:id', showCategoryDetailsPage);

router.get('/associations', showAssociationsPage);
router.get('/register', showUserRegistrationForm);
router.post('/register', registrationValidation, processUserRegistrationForm);
router.get('/signup', (req, res) => res.redirect('/register'));
router.get('/login', showLoginForm);
router.post('/login', loginValidation, processLoginForm);
router.get('/logout', processLogout);
router.get('/dashboard', requireLogin, showDashboard);
router.get('/users', requireRole('admin'), showUsersPage);
router.get('/shop', showShopPage);
router.get('/events', showEventsPage);
router.get('/family', showFamilyPage);
router.get('/membership', showMembershipPage);
router.get('/questions', showQuestionsPage);
router.post('/questions', submitQuestion);

router.get('/test-error', testErrorPage);
router.use(showNotFoundPage);

export default router;
