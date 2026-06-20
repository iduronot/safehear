function requirePekerja(req, res, next) {
  if (!req.session.pekerjaId) return res.redirect('/pekerja/login');
  next();
}

function requireProfilLengkap(req, res, next) {
  if (!req.session.pekerjaId) return res.redirect('/pekerja/login');
  if (!req.session.profilLengkap) {
    req.session.flash = { type: 'warning', msg: 'Lengkapi data diri Anda terlebih dahulu sebelum mengisi survei.' };
    return res.redirect('/pekerja/profil');
  }
  next();
}

module.exports = { requirePekerja, requireProfilLengkap };
