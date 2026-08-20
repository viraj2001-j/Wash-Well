"use client";

import React, { useState, useEffect } from "react";
import { Upload, X, AlertCircle } from "lucide-react";

type CustomerImageUploaderProps = {
  existingPhotos: string[];
  stagedFiles: File[];
  onStagedFilesChange: (files: File[]) => void;
  onExistingPhotosChange: (urls: string[]) => void;
  disabled?: boolean;
};

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export function CustomerImageUploader({
  existingPhotos = [],
  stagedFiles = [],
  onStagedFilesChange,
  onExistingPhotosChange,
  disabled = false,
}: CustomerImageUploaderProps) {
  const [error, setError] = useState<string>("");
  const [previews, setPreviews] = useState<{ id: string; url: string; file: File }[]>([]);

  // Generate local previews for staged files
  useEffect(() => {
    const newPreviews = stagedFiles.map((file, idx) => ({
      id: `${file.name}-${file.size}-${idx}`,
      url: URL.createObjectURL(file),
      file,
    }));
    setPreviews(newPreviews);

    return () => {
      newPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [stagedFiles]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    const validFiles: File[] = [];
    let errorMessage = "";

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
        errorMessage = "Only PNG, JPG, JPEG, and WEBP images are allowed.";
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        errorMessage = `File "${file.name}" exceeds the 5MB size limit.`;
        continue;
      }
      validFiles.push(file);
    }

    if (errorMessage) {
      setError(errorMessage);
    }

    if (validFiles.length > 0) {
      onStagedFilesChange([...stagedFiles, ...validFiles]);
    }

    // Reset input
    e.target.value = "";
  };

  const handleRemoveStaged = (index: number) => {
    const updated = stagedFiles.filter((_, idx) => idx !== index);
    onStagedFilesChange(updated);
  };

  const handleRemoveExisting = (urlToRemove: string) => {
    const updated = existingPhotos.filter((url) => url !== urlToRemove);
    onExistingPhotosChange(updated);
  };

  return (
    <div className="space-y-3">
      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">
        Customer / Shop Images
      </label>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-2.5 text-xs font-semibold text-red-600 border border-red-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {/* Existing Uploaded Images */}
        {existingPhotos.map((url, idx) => (
          <div
            key={`existing-${url}-${idx}`}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-[#ebe7f2] bg-gray-50 shadow-xs"
          >
            <img
              src={url}
              alt={`Shop Photo ${idx + 1}`}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
            <span className="absolute top-1.5 left-1.5 rounded-md bg-gray-900/70 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
              Saved
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleRemoveExisting(url)}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700 disabled:opacity-50"
              title="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {/* Staged New Images (Before Save) */}
        {previews.map((preview, idx) => (
          <div
            key={preview.id}
            className="group relative aspect-square overflow-hidden rounded-2xl border-2 border-dashed border-[#5420d8]/40 bg-[#f1edff]/20 shadow-xs animate-in zoom-in-95"
          >
            <img
              src={preview.url}
              alt={`Staged Photo ${idx + 1}`}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-1.5 left-1.5 rounded-md bg-[#5420d8] px-1.5 py-0.5 text-[9px] font-bold text-white uppercase">
              New
            </span>
            <button
              type="button"
              disabled={disabled}
              onClick={() => handleRemoveStaged(idx)}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition hover:bg-red-700 disabled:opacity-50"
              title="Remove staged photo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {/* Add Images Button */}
        <label
          className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e2ddec] bg-[#faf9fc] p-2 text-center transition hover:border-[#5420d8] hover:bg-[#f1edff]/40 ${
            disabled ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold mb-1">
            <Upload className="h-4 w-4" />
          </div>
          <span className="text-[11px] font-bold text-[#5420d8]">+ Add Images</span>
          <span className="text-[9px] text-gray-400">Max 5MB each</span>
          <input
            type="file"
            multiple
            accept="image/png, image/jpeg, image/jpg, image/webp"
            disabled={disabled}
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
