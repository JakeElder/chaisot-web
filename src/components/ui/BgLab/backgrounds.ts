import bgUrl from "../../../assets/bg-lab/bg-4x5.jpg?url&no-inline";

export type BackgroundAsset = {
  name: string;
  src: string;
  width: number;
  height: number;
};

export const backgroundAssets: BackgroundAsset[] = [
  {
    name: "BG 1920x1080",
    src: "/bg-lab/bg-1920x1080.jpg",
    width: 1080,
    height: 1920,
  },
  {
    name: "BG Dark 1920x1080",
    src: "/bg-lab/bg-dark-1920x1080.jpg",
    width: 1080,
    height: 1920,
  },
  {
    name: "BG Shadow 1920x1080",
    src: "/bg-lab/bg-shadow-1920x1080.jpg",
    width: 1080,
    height: 1920,
  },
  {
    name: "BG 2x3 Shadow",
    src: "/bg-lab/bg-2x3-shadow.jpg",
    width: 1080,
    height: 1350,
  },
  {
    name: "BG 9x16 Shadow",
    src: "/bg-lab/bg-9x16-shadow.jpg",
    width: 1080,
    height: 1350,
  },
  { name: "BG 4x5", src: bgUrl, width: 576, height: 720 },
  {
    name: "BG Template",
    src: "/bg-lab/bg-template.jpg",
    width: 2160,
    height: 2700,
  },
];
