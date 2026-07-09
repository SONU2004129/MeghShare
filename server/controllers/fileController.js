import File from '../models/File.js';

// ── Text/code categories whose content can be fetched for preview ────────────
const TEXT_EXTENSIONS = new Set([
  'txt', 'md', 'java', 'py', 'c', 'cpp', 'js', 'html', 'css', 'json',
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
    const filter = {};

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
    const file = await File.findById(req.params.id).lean();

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
 * Atomically increment the download counter and stream the file content
 * from Vercel Blob through the server (private blob store requires proxy).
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

    // Fetch from Vercel Blob using the token for authentication
    const blobRes = await fetch(file.storageURL, {
      headers: {
        Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
      },
    });

    if (!blobRes.ok) {
      return res.status(502).json({ success: false, error: 'Failed to fetch file from storage.' });
    }

    // Set download headers
    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalFilename}"`);
    if (file.size) res.setHeader('Content-Length', file.size);

    // Stream the blob response to the client
    const reader = blobRes.body.getReader();
    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) { res.end(); return; }
        res.write(Buffer.from(value));
      }
    };
    await pump();
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/files/:id/serve
 *
 * Serve the raw file content inline (for embedding images, PDFs in the frontend).
 * Private blob store means we must proxy through the server.
 */
export async function serveFile(req, res, next) {
  try {
    const file = await File.findById(req.params.id).lean();

    if (!file) {
      return res.status(404).json({ success: false, error: 'File not found.' });
    }

    const blobRes = await fetch(file.storageURL, {
      headers: {
        Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
      },
    });

    if (!blobRes.ok) {
      return res.status(502).json({ success: false, error: 'Failed to fetch file from storage.' });
    }

    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${file.originalFilename}"`);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (file.size) res.setHeader('Content-Length', file.size);

    const reader = blobRes.body.getReader();
    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) { res.end(); return; }
        res.write(Buffer.from(value));
      }
    };
    await pump();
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
 * - For images / PDFs: return a server-proxied URL (/api/files/:id/serve)
 *   since the private blob store URLs are not directly accessible.
 */
export async function getPreviewData(req, res, next) {
  try {
    const file = await File.findById(req.params.id).lean();

    if (!file) {
      return res.status(404).json({
        success: false,
        error: 'File not found.',
      });
    }

    // Use server-proxied URL instead of direct blob URL
    const serveUrl = `/api/files/${file._id}/serve`;

    const response = {
      success: true,
      file,
      preview: {
        type: null,
        content: null,
        url: serveUrl,
      },
    };

    if (TEXT_EXTENSIONS.has(file.extension)) {
      // Fetch raw text content from Vercel Blob with auth
      try {
        const textRes = await fetch(file.storageURL, {
          headers: {
            Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          },
        });
        if (textRes.ok) {
          response.preview.type = 'text';
          response.preview.content = await textRes.text();
        } else {
          response.preview.type = 'text';
          response.preview.content = null;
        }
      } catch {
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
    const [totalResult, categoryResult] = await Promise.all([
      File.aggregate([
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
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
          },
        },
      ]),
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
        categoryCounts,
      },
    });
  } catch (err) {
    next(err);
  }
}
