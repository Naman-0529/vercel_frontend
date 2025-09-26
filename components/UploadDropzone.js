import React, { useCallback, useRef, useState } from 'react';

const UploadDropzone = ({ onFiles }) => {
  const inputRef = useRef(null);
  const [highlight, setHighlight] = useState(false);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setHighlight(false);
    const files = Array.from(e.dataTransfer.files || []);
    onFiles?.(files);
  }, [onFiles]);

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setHighlight(true); }}
      onDragLeave={() => setHighlight(false)}
      onDrop={onDrop}
      className={
        `border-2 border-dashed rounded-lg p-6 text-center cursor-pointer ` +
        (highlight ? 'border-primary-500 bg-dark-900/60' : 'border-dark-700 bg-dark-900/40')
      }
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => onFiles?.(Array.from(e.target.files || []))}
      />
      <div className="text-white font-medium">Drag & drop documents here</div>
      <div className="text-xs text-dark-400 mt-1">or click to browse (PDF, PNG, JPG)</div>
    </div>
  );
};

export default UploadDropzone;
