/** Require an authenticated session before continuing to a protected route. */
export const requireLogin = (req, res, next) => {
  if (!req.session?.user) {
    req.flash('error', 'Please log in to access that page.');
    return res.redirect('/login');
  }
  return next();
};

/** Restrict access to one or more roles after confirming the user is logged in. */
export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.session?.user) {
    req.flash('error', 'Please log in to access that page.');
    return res.redirect('/login');
  }
  if (!allowedRoles.includes(req.session.user.role_name)) {
    req.flash('error', 'You do not have permission to access that page.');
    return res.redirect('/dashboard');
  }
  return next();
};
