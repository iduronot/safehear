const axios = require('axios');

// Nilai dibaca dari .env — jalankan dengan node langsung (bukan via Claude Code)
// agar env dari project lain tidak mengoverride
const CLIENT_ID     = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI  = (process.env.APP_URL || 'http://localhost:3500') + '/pekerja/auth/google/callback';

function getAuthUrl() {
  const params = new URLSearchParams({
    client_id:     CLIENT_ID,
    redirect_uri:  REDIRECT_URI,
    response_type: 'code',
    scope:         'openid email profile',
    access_type:   'online',
    prompt:        'select_account',
  });
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + params.toString();
}

async function exchangeCode(code) {
  const res = await axios.post('https://oauth2.googleapis.com/token', {
    code,
    client_id:     CLIENT_ID,
    client_secret: CLIENT_SECRET,
    redirect_uri:  REDIRECT_URI,
    grant_type:    'authorization_code',
  });
  return res.data; // { access_token, id_token, ... }
}

async function getUserInfo(accessToken) {
  const res = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: 'Bearer ' + accessToken },
  });
  return res.data; // { id, email, name, picture }
}

module.exports = { getAuthUrl, exchangeCode, getUserInfo };
