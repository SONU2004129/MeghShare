import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    pending: Boolean,
    referenceVersion: { type: Number, select: false },
    originalFilename: {
      type: String,
      required: [true, 'Original filename is required'],
      trim: true,
      maxlength: [255, 'Filename cannot exceed 255 characters'],
    },
    storedFilename: {
      type: String,
      required: [true, 'Stored filename is required'],
      unique: true,
    },
    extension: {
      type: String,
      required: [true, 'File extension is required'],
      lowercase: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
      trim: true,
    },
    size: {
      type: Number,
      required: [true, 'File size is required'],
      min: [1, 'File size must be at least 1 byte'],
    },
    sha256Hash: {
      type: String,
      required: [true, 'SHA-256 hash is required'],
      index: true,
    },
    uploaderName: {
      type: String,
      default: 'Anonymous',
      trim: true,
      maxlength: [100, 'Uploader name cannot exceed 100 characters'],
    },
    uploadDate: {
      type: Date,
      default: Date.now,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    storageURL: {
      type: String,
      required: [true, 'Storage URL is required'],
    },
    category: {
      type: String,
      enum: {
        values: ['Documents', 'Programming', 'Images', 'Unknown'],
        message: '{VALUE} is not a valid category',
      },
      default: 'Unknown',
    },
  },
  {
    timestamps: false, // We manage uploadDate manually
    versionKey: false,
  }
);

// ---------- Indexes ----------

// Text index on originalFilename for full-text search
fileSchema.index({ originalFilename: 'text' });

// Compound / single-field indexes for common query patterns
fileSchema.index({ storageURL: 1 });
fileSchema.index({ category: 1 });
fileSchema.index({ uploadDate: -1 });

// ---------- Static Methods ----------

/**
 * Atomically increment the download count for a file.
 * @param {string} fileId - The MongoDB _id of the file document.
 * @returns {Promise<mongoose.Document|null>} The updated document.
 */
fileSchema.statics.incrementDownload = async function (fileId) {
  return this.findOneAndUpdate(
    { _id: fileId, pending: { $ne: true } },
    { $inc: { downloadCount: 1 } },
    { new: true }
  );
};

const File = mongoose.model('File', fileSchema);

export default File;
