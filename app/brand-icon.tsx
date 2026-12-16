import Image from "next/image";
import sun from "../public/raynote-icon.webp";
import moon from "../public/raynote-icon-dark.webp";

export default function BrandIcon({ size }: { size: number }) {
  return (
    <>
      <Image className="brand-icon-light" src={sun} width={size} height={size} alt="" unoptimized loading="eager" />
      <Image className="brand-icon-dark" src={moon} width={size} height={size} alt="" unoptimized loading="eager" />
    </>
  );
}
