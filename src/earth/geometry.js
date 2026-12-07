export const RADIUS = 0.765 * 0.88
export const CAMERA_DISTANCE = 2
export const FIELD_OF_VIEW = 45

export const SCREEN_RADIUS =
  RADIUS /
  Math.sqrt(CAMERA_DISTANCE ** 2 - RADIUS ** 2) /
  Math.tan((FIELD_OF_VIEW * Math.PI) / 360) /
  2
