// import Post from "../models/post.js";
// import { analyzeText } from "../middlewares/moderation.js";

// // ✅ Create Post
// export const createPost = async (req, res) => {
//   try {
//     const { content, category } = req.body;

//     if (!content) {
//       return res.status(400).json({ message: "Content is required." });
//     }

//     if (!req.orgId) {
//       return res.status(400).json({ message: "Organization ID not found in token" });
//     }

//     // Moderate content
//     const scores = await analyzeText(content);
//     const TOXICITY = scores.TOXICITY.summaryScore.value;
//     const PROFANITY = scores.PROFANITY.summaryScore.value;
//     const INSULT = scores.INSULT.summaryScore.value;
//     const IDENTITY_ATTACK = scores.IDENTITY_ATTACK.summaryScore.value;

//     if (TOXICITY > 0.8 || PROFANITY > 0.8 || INSULT > 0.8 || IDENTITY_ATTACK > 0.8) {
//       return res.status(400).json({
//         message: "Your post contains offensive or harmful language."
//       });
//     }

//     // Save post
//     const post = await Post.create({
//       content,
//       category: category || "other",
//       org: req.orgId,
//       userId: req.userId
//     });

//     res.status(201).json({
//       ...post.toObject(),
//       userId: String(req.userId)
//     });

//   } catch (error) {
//     console.error("Error creating post:", error.response?.data || error.message);
//     res.status(500).json({ message: "Failed to analyze or save post." });
//   }
// };

// // ✅ Get all posts in tenant
// export const getTenantPosts = async (req, res) => {
//   try {
//     if (!req.orgId) {
//       return res.status(400).json({ message: 'Organization ID not found in token' });
//     }

//     const posts = await Post.find({ org: req.orgId }).sort({ createdAt: -1 });

//     // Always return userId as string
//     const formattedPosts = posts.map(post => ({
//       ...post.toObject(),
//       userId: String(post.userId)
//     }));

//     res.status(200).json(formattedPosts);
//   } catch (error) {
//     console.error("Error fetching tenant posts:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Get logged-in user's posts only
// export const getMyPosts = async (req, res) => {
//   try {
//     if (!req.orgId || !req.userId) {
//       return res.status(400).json({ message: 'Organization ID or User ID not found in token' });
//     }

//     const myPosts = await Post.find({
//       org: req.orgId,
//       userId: new mongoose.Types.ObjectId(req.userId) // ✅ Proper ObjectId match
//     }).sort({ createdAt: -1 });

//     const formattedMyPosts = myPosts.map(post => ({
//       ...post.toObject(),
//       userId: String(post.userId) // Always string for frontend
//     }));

//     res.status(200).json(formattedMyPosts);
//   } catch (error) {
//     console.error("Error fetching my posts:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Delete Post
// export const deletePost = async (req, res) => {
//   try {
//     const post = await Post.findById(req.params.id);
//     if (!post) return res.status(404).json({ message: "Post not found" });

//     if (post.userId.toString() !== req.userId) {
//       return res.status(403).json({ message: "Not authorized to delete this post" });
//     }

//     await post.deleteOne();
//     res.json({ message: "Post deleted successfully" });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };



// controllers/postController.js
import Post from "../models/post.js";
import { analyzeText } from "../middlewares/moderation.js";

// Create a post
export const createPost = async (req, res) => {
  try {
    const { content, category } = req.body;
    if (!content) {
      return res.status(400).json({ message: "Content is required." });
    }
    if (!req.orgId || !req.userId) {
      return res.status(400).json({ message: "Org ID or User ID missing from token" });
    }
    // Run moderation check
    const scores = await analyzeText(content);
    const thresshold = 0.2
    if (
      scores.TOXICITY.summaryScore.value > thresshold ||
      scores.PROFANITY.summaryScore.value > thresshold ||
      scores.INSULT.summaryScore.value > thresshold ||
      scores.IDENTITY_ATTACK.summaryScore.value > thresshold
    ) {
      return res.status(400).json({ message: "Post contains offensive language." });
    }

    const post = await Post.create({
      content,
      category: category || "other",
      org: req.orgId,
      userId: req.userId
    });

    res.status(201).json({
      ...post.toObject(),
      userId: String(req.userId) 
    });

  } catch (err) {
    console.error("Error creating post:", err);
    res.status(500).json({ message: "Failed to create post" });
  }
};

export const getTenantPosts = async (req, res) => {
  try {
    const posts = await Post.find({ org: req.orgId }).sort({ createdAt: -1 });
    res.status(200).json(posts.map(p => ({ ...p.toObject(), userId: String(p.userId) })));
  } catch (err) {
    console.error("Error fetching posts:", err);
    res.status(500).json({ message: "Server error" });
  }
};


export const getMyPosts = async (req, res) => {
  try {

    if (!req.userId) {
      return res.status(401).json({ message: "No user ID in token" });
    }
    const myPosts = await Post.find({
      org: req.orgId,
      userId: req.userId
    }).sort({ createdAt: -1 });

    res.status(200).json(myPosts.map(p => ({ ...p.toObject(), userId: String(p.userId) })));
  } catch (err) {
    console.error("Error fetching my posts:", err);
    res.status(500).json({ message: "Server error" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (String(post.userId) !== String(req.userId)) {
      return res.status(403).json({ message: "Not authorized" });
    }
    await post.deleteOne();
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ message: err.message });
  }
};

// controllers/postController.js
export const getSentimentDistribution = async (req, res) => {
  try {
    const orgId = req.orgId;

    const posts = await Post.find({ org: orgId });

    let positive = 0;
    let negative = 0;
    let neutral = 0;

    posts.forEach((post) => {
      const cat = post.category?.toLowerCase();

      if (cat === "appreciation") positive++;
      else if (cat === "complaint" || cat === "dissatisfaction") negative++;
      else neutral++;
    });

    const total = posts.length || 1; 

    res.json({
      positive: ((positive / total) * 100).toFixed(1),
      negative: ((negative / total) * 100).toFixed(1),
      neutral: ((neutral / total) * 100).toFixed(1),
      count: { positive, negative, neutral, total }
    });
  } catch (err) {
    console.error("Sentiment distribution error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
