"use client";

import { Tag, Plus } from "lucide-react";

type CustomerTagItem = {
  id: string;
  name: string;
  color?: string | null;
};

type Props = {
  tags: CustomerTagItem[];
  selectedTagIds: string[];
  onToggleTag: (tagId: string) => void;
  onOpenManageTags: () => void;
};

export function CustomerAccessSection({
  tags,
  selectedTagIds,
  onToggleTag,
  onOpenManageTags,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#f1edff] pb-2">
        <div>
          <h4 className="text-xs font-bold text-[#17141f]">Customer Access Permissions</h4>
          <p className="text-[10px] text-gray-500">
            Grant sales rep access to customer segments based on customer tags
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenManageTags}
          className="flex items-center gap-1.5 rounded-xl border border-[#e2ddec] px-3 py-1.5 text-[11px] font-semibold text-[#5420d8] hover:bg-[#f8f6fc]"
        >
          <Plus className="h-3 w-3" />
          Manage Tags
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {tags.map((tag) => {
          const isSelected = selectedTagIds.includes(tag.id);
          return (
            <label
              key={tag.id}
              className={`flex items-center gap-2 rounded-xl border p-2.5 cursor-pointer transition-all ${
                isSelected
                  ? "border-[#5420d8] bg-[#f8f6fc] text-[#5420d8] font-bold shadow-xs"
                  : "border-[#e2ddec] bg-white text-gray-700 hover:border-gray-300"
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onToggleTag(tag.id)}
                className="h-3.5 w-3.5 rounded border-gray-300 text-[#5420d8] focus:ring-[#5420d8]"
              />
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: tag.color || "#5420d8" }}
              />
              <span className="text-[11px] truncate">{tag.name}</span>
            </label>
          );
        })}
      </div>

      {tags.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-xs text-gray-500">
          <Tag className="mx-auto h-5 w-5 text-gray-400 mb-1" />
          No customer tags defined yet. Click "Manage Tags" to add your first customer tag.
        </div>
      )}
    </div>
  );
}
