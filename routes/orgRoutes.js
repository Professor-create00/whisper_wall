// routes/orgRoutes.js
import express from 'express';
import { registerOrg ,loginOrg,getOrgInfo} from '../controllers/orgController.js';
import { verifyToken } from '../middlewares/auth.js';
const router = express.Router();

router.post('/register', registerOrg);
router.post('/login', loginOrg); 
router.get('/dashboard', verifyToken, (req, res) => {
  res.status(200).json({
    message: `Welcome ${req.org.orgName}!`,
    orgId: req.org.orgId,
  });
});
router.get("/info", verifyToken, getOrgInfo);

// GET /api/orgs/:id


router.get('/orgs/:id', async (req, res) => {
  try {
    const org = await org.findById(req.params.id);
    if (!org) return res.status(404).json({ message: 'Org not found' });

    res.json({ name: org.name });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
