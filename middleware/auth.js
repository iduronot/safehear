function requireLogin(req, res, next) {
  if (req.session && req.session.adminId) return next();
  req.session.returnTo = req.originalUrl;
  res.redirect('/admin/login');
}

module.exports = { requireLogin };
