import mongoose from 'mongoose';

/**
 * VisitToken Schema
 *
 * Implements a privacy-first idempotency mechanism.
 * Stores only an opaque, randomly-generated session/page token with an automatic
 * 24-hour TTL (Time-To-Live) index so old tokens are automatically cleaned up.
 *
 * NO personal identifiers, IPs, emails, or user data are stored here.
 */
const visitTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, 'Token is required'],
      unique: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: 86400, // Automatically expired and deleted by MongoDB after 24 hours
    },
  },
  {
    versionKey: false,
  }
);

const VisitToken = mongoose.model('VisitToken', visitTokenSchema);

export default VisitToken;
