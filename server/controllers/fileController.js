import File from '../models/File.js';
import Counter from '../models/Counter.js';

// ── Text/code categories whose content can be fetched for preview ────────────
const TEXT_EXTENSIONS = new Set([
  'txt', 'md', 'java', 'py', 'c', 'cpp', 'js', 'html', 'css', 'json', 'kt'
]);

/**
 * GET /api/files
 *
 * List files with optional search, category filter, sorting, and pagination.
 *
 * Query params:
 *   search   – partial match on originalFilename, uploaderName, extension
 *   category – exact match on category
 *   sort     – newest | oldest | largest | smallest | mostDownloaded | alphabetical
 *   page     – page number (default 1)
 *   limit    – results per page (default 20, max 100)
 */
export async function getFiles(req, res, next) {
  try {
    const {
      search,
      category,
      sort = 'newest',
      page = 1,
      limit = 20,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
    const skip = (pageNum - 1) * limitNum;

    // ── Build filter ───────────────────────────────────────────────────
    if ([search, category, sort].some(v => v !== undefined && typeof v !== 'string')) return res.sendStatus(400);
    const filter = { pending: { $ne: true } };

    if (search) {
      // Escape regex special chars so user input is safe
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { originalFilename: regex },
        { uploaderName: regex },
        { extension: regex },
      ];
    }

    if (category) {
      filter.category = category;
    }

    // ── Build sort ─────────────────────────────────────────────────────
    const sortOptions = {
      newest: { uploadDate: -1 },
      oldest: { uploadDate: 1 },
      largest: { size: -1 },
      smallest: { size: 1 },
      mostDownloaded: { downloadCount: -1 },
      alphabetical: { originalFilename: 1 },
    };
    const sortObj = sortOptions[sort] || sortOptions.newest;

    // ── Execute query ──────────────────────────────────────────────────
    const [files, total] = await Promise.all([
      File.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      File.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: files,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files/:id
 *
 * Return a single file's metadata.
 */
export async function getFileById(req, res, next) {
  try {
    const file = await File.findOne({ _id: req.params.id, pending: { $ne: true } }).lean();

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found.',
      });
    }

    return res.status(200).json({ success: true, file });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files/:id/download
 *
 * Atomically increment the download counter and redirect the client to the
 * Vercel Blob storage URL so the browser initiates the download.
 */
export async function downloadFile(req, res, next) {
  try {
    const file = await File.incrementDownload(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found.',
      });
    }

    return res.redirect(file.storageURL);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files/:id/preview
 *
 * Return preview-ready data for the frontend:
 * - For text/code files: fetch the raw content from Vercel Blob and return it
 *   as a string so the frontend can render it with syntax highlighting.
 * - For images / PDFs: return the storageURL so the frontend can embed it
 *   directly in an <img> or <iframe>.
 */
export async function getPreviewData(req, res, next) {
  try {
    const file = await File.findOne({ _id: req.params.id, pending: { $ne: true } }).lean();

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found.',
      });
    }

    const response = {
      success: true,
      file,
      preview: {
        type: null,
        content: null,
        url: file.storageURL,
      },
    };

    if (TEXT_EXTENSIONS.has(file.extension)) {
      // Fetch raw text content from Vercel Blob
      try {
        const textRes = await fetch(file.storageURL);
        if (textRes.ok) {
          response.preview.type = 'text';
          // Decode using UTF-8 explicitly to preserve emojis correctly
          const arrayBuf = await textRes.arrayBuffer();
          const decoder = new TextDecoder('utf-8');
          response.preview.content = decoder.decode(arrayBuf);
        } else {
          response.preview.type = 'text';
          response.preview.content = null; // Frontend should fall back to URL
        }
      } catch {
        // If fetch fails, let the frontend fall back to the URL
        response.preview.type = 'text';
        response.preview.content = null;
      }
    } else if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(file.extension)) {
      response.preview.type = 'image';
    } else if (file.extension === 'pdf') {
      response.preview.type = 'pdf';
    } else {
      response.preview.type = 'unsupported';
    }

    return res.status(200).json(response);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/stats
 *
 * Return aggregate statistics: total files, total storage used, per-category
 * counts, and total downloads across all files.
 */
export async function getStats(req, res, next) {
  try {
    const [totalResult, categoryResult, totalVisits] = await Promise.all([
      File.aggregate([
        { $match: { pending: { $ne: true } } },
        {
          $group: {
            _id: null,
            totalFiles: { $sum: 1 },
            totalSize: { $sum: '$size' },
            totalDownloads: { $sum: '$downloadCount' },
          },
        },
      ]),
      File.aggregate([
        { $match: { pending: { $ne: true } } },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
          },
        },
      ]),
      Counter.getValue('total_visits'),
    ]);

    const totals = totalResult[0] || { totalFiles: 0, totalSize: 0, totalDownloads: 0 };
    const categoryCounts = {};
    for (const cat of categoryResult) {
      categoryCounts[cat._id] = cat.count;
    }

    return res.status(200).json({
      success: true,
      stats: {
        totalFiles: totals.totalFiles,
        totalSize: totals.totalSize,
        totalDownloads: totals.totalDownloads,
        totalVisits: typeof totalVisits === 'number' ? totalVisits : 0,
        categoryCounts,
      },
    });
  } catch (err) {
    next(err);
  }
}
