import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  content: { type: String, required: true },
  category: {
    type: String,
    enum: ['complaint', 'suggestion', 'dissatisfaction', 'appreciation', 'other'],
    default: 'other'
  },
  org: { type: mongoose.Schema.Types.ObjectId, ref: 'Org', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  flagged: { type: Boolean, default: false },

  // New fields for likes/dislikes
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  dislikes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

export default mongoose.model('Post', PostSchema);
