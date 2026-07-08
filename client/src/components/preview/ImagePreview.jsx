import React from 'react';

export default function ImagePreview({ url, filename }) {
  return (
    <div className="flex items-center justify-center p-4 min-h-[300px]">
      <img
        src={url}
        alt={filename}
        className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
        loading="lazy"
      />
    </div>
  );
}
