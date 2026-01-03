
const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const pool = require('../config/db');

router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  const r = await pool.query('SELECT * FROM users WHERE email=$1',[email]);
  if(!r.rows[0]) return res.status(401).json({message:'Invalid'});
  const ok = await bcrypt.compare(password, r.rows[0].password_hash);
  if(!ok) return res.status(401).json({message:'Invalid'});
  const token = jwt.sign({
    userId:r.rows[0].id,
    tenantId:r.rows[0].tenant_id,
    role:r.rows[0].role
  }, process.env.JWT_SECRET, {expiresIn:'24h'});
  res.json({token});
});

module.exports = router;
