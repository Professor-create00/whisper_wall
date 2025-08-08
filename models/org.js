// models/Org.js
import mongoose from 'mongoose';

const orgSchema = new mongoose.Schema({
  orgName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  joinCode:
   { type: String,
     unique: true
   },
}, { timestamps: true });

export default mongoose.model('Org', orgSchema);
