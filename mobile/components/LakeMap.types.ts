import type { Lake } from "../src/types/api";

export type LakeMapHandle = {
  focusLake: (lake: Lake) => void;
};

export type LakeMapProps = {
  lakes: Lake[];
  selectedLake: Lake | null;
  onOpenLake: (lake: Lake) => void;
};
