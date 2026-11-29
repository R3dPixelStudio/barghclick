import type { RoomId } from './house';

export type PhotoPoint = readonly [number, number];
export const plateAspect = 1672 / 941;
export const scenePlates: Record<RoomId, { file: string; mobileSpan: number }> = {
  entrance: { file: 'villa-rain-v2', mobileSpan: 0.88 },
  work: { file: 'lounge-aquarium-v1', mobileSpan: 0.88 },
  project: { file: 'project-garden-v1', mobileSpan: 0.95 },
  journal: { file: 'journal-balcony-v2', mobileSpan: 0.95 },
  wellness: { file: 'wellness', mobileSpan: 0.72 },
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

export function plateDimensions(room: RoomId, width: number, height: number) {
  const mobile = width / height < 0.85;
  const imageWidth = mobile
    ? width / scenePlates[room].mobileSpan
    : Math.max(width, height * plateAspect);
  return { width: imageWidth, height: imageWidth / plateAspect, mobile, centerY: height / 2 };
}

export function photoPointToPixels(point: PhotoPoint, room: RoomId, width: number, height: number) {
  const image = plateDimensions(room, width, height);
  return {
    x: width / 2 + (point[0] - 0.5) * image.width,
    y: image.centerY + (point[1] - 0.5) * image.height,
  };
}
