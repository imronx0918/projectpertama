import { Composition } from "remotion";
import { DURASI_FRAME, FPS, LEBAR, TINGGI } from "./timeline";
import { Video } from "./Video";

export const Root: React.FC = () => (
  <Composition id="H2Muhasabah" component={Video} width={LEBAR} height={TINGGI} fps={FPS} durationInFrames={DURASI_FRAME} />
);
