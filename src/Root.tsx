import React from "react";
import { Composition } from "remotion";
import { Video, calcMeta, videoDefaults } from "./engine";

// tam-linh       : video đầy đủ (khung 0 = ảnh bìa)
// tam-linh-body  : cùng nội dung, dùng cho xem trước từng cảnh
export const Root: React.FC = () => (
  <>
    {["tam-linh", "tam-linh-body"].map((id) => (
      <Composition key={id} id={id} component={Video} defaultProps={videoDefaults} calculateMetadata={calcMeta} durationInFrames={90} fps={30} width={1080} height={1920} />
    ))}
  </>
);
