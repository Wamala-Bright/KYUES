import bcrypt from 'bcrypt';
import { body, validationResult } from 'express-validator';
import { createUser, authenticateUser, listUsers } from '../models/users.js';

const registrationValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.')
    .bail().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters.'),
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address.')
    .bail().isLength({ max: 100 }).withMessage('Email must be 100 characters or fewer.'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters long.')
];

const loginValidation = [
  body('email').trim().normalizeEmail().isEmail().withMessage('Enter a valid email address.'),
  body('password').notEmpty().withMessage('Password is required.')
];

const showUserRegistrationForm = (req, res) => {
  res.render('register', { title: 'KYUES | Register' });
};

const processUserRegistrationForm = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash('error', error.msg));
    return res.redirect('/register');
  }
  const { name, email, password } = req.body;
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    await createUser(name.trim(), email.trim().toLowerCase(), passwordHash);
    req.flash('success', 'Registration successful! Please log in.');
    return res.redirect('/login');
  } catch (error) {
    console.error('Registration error:', error);
    req.flash('error', error.code === '23505'
      ? 'An account with that email address already exists.'
      : 'Registration could not be completed. Please try again.');
    return res.redirect('/register');
  }
};

const showLoginForm = (req, res) => {
  if (req.query.loggedOut === '1') req.flash('success', 'You have successfully logged out.');
  return res.render('login', { title: 'KYUES | Login' });
};

const processLoginForm = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    errors.array().forEach((error) => req.flash('error', error.msg));
    return res.redirect('/login');
  }
  try {
    const user = await authenticateUser(req.body.email.trim().toLowerCase(), req.body.password);
    if (!user) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/login');
    }
    // Regenerate the session after authentication to prevent session fixation.
    return req.session.regenerate((error) => {
      if (error) {
        console.error('Session regeneration error:', error);
        req.flash('error', 'Unable to start your session. Please try again.');
        return res.redirect('/login');
      }
      req.session.user = user;
      req.flash('success', 'Login successful. Welcome back!');
      if (process.env.NODE_ENV === 'development') console.log('User logged in:', user.email);
      return req.session.save((saveError) => {
        if (saveError) return res.status(500).send('Unable to save login session.');
        return res.redirect('/dashboard');
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error', 'An error occurred during login. Please try again.');
    return res.redirect('/login');
  }
};

const processLogout = (req, res, next) => {
  if (!req.session) return res.redirect('/login');
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('connect.sid');
    return res.redirect('/login?loggedOut=1');
  });
};



const showUsersPage = async (req, res) => {
  const users = await listUsers();
  return res.render('users', { title: 'KYUES | Registered Users', users });
};

const showDashboard = (req, res) => {
  const { name, email, role_name } = req.session.user;
  return res.render('dashboard', {
    title: 'KYUES | Dashboard', name, email, role_name,
    association: 'KOGSA'
  });
};

export {
  registrationValidation, loginValidation,
  showUserRegistrationForm, processUserRegistrationForm,
  showLoginForm, processLoginForm, processLogout,
  showDashboard, showUsersPage
};
