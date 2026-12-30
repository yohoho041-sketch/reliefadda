import type { Metadata } from "next";
import Studio from "./Studio";

export const metadata: Metadata = {
  title: "Free Image to CNC Relief | 16-bit TIFF & STL",
  description: "Make a raised panel from an image or grayscale heightmap on your device. Inspect the 3D relief and export TIFF or STL.",
  alternates: { canonical: "/image-to-relief" },
};
export default function Page() {
  return <main className="wrap"><Studio /></main>;
}
