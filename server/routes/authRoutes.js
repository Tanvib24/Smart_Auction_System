import express from 'express';
import { register, login, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post('/register',
  validate({
    name:     { required: true, type: 'string' },
    email:    { required: true, type: 'string' },
    password: { required: true, type: 'string' }
  }),
  register
);

router.post('/login',
  validate({
    email:    { required: true, type: 'string' },
    password: { required: true, type: 'string' }
  }),
  login
);

router.get('/me', protect, getMe);

export default router;
