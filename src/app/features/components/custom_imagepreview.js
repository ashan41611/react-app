import React from "react";
import { Image } from "primereact/image";

const CustomImagePreview = ({ src, alt, width }) => {
  return <Image src={src} alt={alt} width={width} preview />;
};

export default CustomImagePreview;
