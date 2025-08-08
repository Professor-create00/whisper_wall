import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  orgId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Org', // Link to tenant
    required: true
  },
  role: { 
    type: String, 
    enum: ['admin', 'member'], 
    default: 'member' 
  },
  banned: { 
    type: Boolean, 
    default: false 
  }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
