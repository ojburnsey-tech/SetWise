import screens from "./screens.json";

export const LAUNCH_SCREENS = screens.map(([width, height, ratio]) => ({
  url: `/app/launch-${width * ratio}x${height * ratio}.png`,
  media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));
