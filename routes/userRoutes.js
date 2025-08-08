import express from 'express';
import { joinOrg } from '../controllers/userController.js';

const router = express.Router();

// User joins an organization
router.post('/join', joinOrg);



export default router;
