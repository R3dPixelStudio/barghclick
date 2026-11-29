import type { RoomId } from './house';

export type PhotoPoint = readonly [number, number];
export const plateAspect = 1672 / 941;
export const portraitPlateSpan = 0.76;
export const scenePlates: Record<RoomId, { file: string; mobileFocus: number }> = {
  entrance: { file: 'villa-rain-v2', mobileFocus: 0.5 },
  work: { file: 'lounge-aquarium-v1', mobileFocus: 0.435 },
  project: { file: 'project-garden-v1', mobileFocus: 0.48 },
  journal: { file: 'journal-balcony-v2', mobileFocus: 0.5 },
  wellness: { file: 'wellness', mobileFocus: 0.5 },
};
export const cabinetAnchor: PhotoPoint = [0.525, 0.49];
export const projectPenAnchor: PhotoPoint = [0.438, 0.807];
export const journalAnchor: PhotoPoint = [0.41, 0.88];
export const televisionCorners: readonly PhotoPoint[] = [
  [0.223, 0.282],
  [0.571, 0.282],
  [0.571, 0.608],
  [0.223, 0.608],
];

export function plateDimensions(room: RoomId, width: number, height: number, focus?: number) {
  const mobile = width / height < 0.85;
  const imageWidth = mobile
    ? Math.max(width, Math.min(width / portraitPlateSpan, height * 0.47 * plateAspect))
    : Math.max(width, height * plateAspect);
  const halfVisible = width / (2 * imageWidth);
  const center = mobile
    ? Math.max(halfVisible, Math.min(1 - halfVisible, focus ?? scenePlates[room].mobileFocus))
    : 0.5;
  return {
    width: imageWidth,
    height: imageWidth / plateAspect,
    mobile,
    centerX: width / 2 + (0.5 - center) * imageWidth,
    centerY: mobile ? Math.max(height * 0.48, Math.min(350, height * 0.54)) : height / 2,
    focus: center,
  };
}

export function photoPointToPixels(
  point: PhotoPoint,
  room: RoomId,
  width: number,
  height: number,
  focus?: number,
) {
  const image = plateDimensions(room, width, height, focus);
  return {
    x: image.centerX + (point[0] - 0.5) * image.width,
    y: image.centerY + (point[1] - 0.5) * image.height,
  };
}
