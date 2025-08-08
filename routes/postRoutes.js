// routes/postRoutes.js
import express from 'express';
import {getTenantPosts, createPost,deletePost ,getMyPosts,getSentimentDistribution} from '../controllers/postController.js';
import {verifyToken} from "../middlewares/auth.js"


import Post from "../models/post.js"
const router = express.Router();


router.post('/',verifyToken, createPost);

router.get("/my-posts", verifyToken, getMyPosts);

router.get('/', verifyToken, async (req, res) => {
  try {
    if (!req.orgId) {
      return res.status(400).json({ message: 'Organization ID not found in token' });
    }
    const posts = await Post.find({ org: req.orgId }).sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    console.error('Error fetching org posts:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete("/:id", verifyToken, deletePost);
router.get("/sentiment-distribution", verifyToken, getSentimentDistribution);

export default router;
