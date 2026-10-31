import mongoose from 'mongoose';

/**
 * Counter Schema
 *
 * Provides a generic persistent counter storage in MongoDB.
 * Used for tracking lifetime metrics such as total website visits.
 */
const counterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Counter name is required'],
      unique: true,
      trim: true,
    },
    value: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Counter value cannot be negative'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

/**
 * Atomically retrieve the current value of a named counter.
 * Does NOT increment.
 *
 * @param {string} name - Name of the counter (e.g. 'total_visits').
 * @returns {Promise<number>} Current counter value.
 */
counterSchema.statics.getValue = async function (name = 'total_visits') {
  const doc = await this.findOne({ name }).lean();
  return doc ? doc.value : 0;
};

/**
 * Atomically increment a named counter by an integer amount.
 * Upserts the document if it does not yet exist.
 *
 * @param {string} name - Name of the counter.
 * @param {number} amount - Positive integer to increment by (default 1).
 * @returns {Promise<number>} The updated counter value.
 */
counterSchema.statics.increment = async function (name = 'total_visits', amount = 1) {
  const safeAmount = Math.max(1, Math.floor(Number(amount) || 1));
  const doc = await this.findOneAndUpdate(
    { name },
    { $inc: { value: safeAmount } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  ).lean();

  return doc ? doc.value : safeAmount;
};

const Counter = mongoose.model('Counter', counterSchema);

export default Counter;
