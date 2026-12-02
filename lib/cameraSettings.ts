import type { CameraSettings } from "./galleryMetadata.mjs";

const cameraNumber = new Intl.NumberFormat("en-US", {
  maximumSignificantDigits: 5,
  useGrouping: false,
});

function formatShutterSpeed(seconds: number): string {
  const denominator = Math.round(1 / seconds);
  if (denominator > 1 && Number.isSafeInteger(denominator) && Math.abs(seconds * denominator - 1) < 1e-6) {
    return `1/${denominator}s`;
  }
  return `${cameraNumber.format(seconds)}s`;
}

export function formatCameraSettings(camera?: CameraSettings): string[] {
  if (!camera) return [];

  const { model, focalLengthMm, aperture, shutterSpeedSeconds, iso } = camera;
  const modelName = model?.trim() ?? "";
  const focalLengthAndAperture = [
    focalLengthMm === undefined ? "" : `${cameraNumber.format(focalLengthMm)}mm`,
    aperture === undefined ? "" : `f/${cameraNumber.format(aperture)}`,
  ].filter(Boolean).join(" ");
  return [
    modelName.toUpperCase() === "DC-S1RM2" ? "Lumix S1RII" : modelName,
    focalLengthAndAperture,
    shutterSpeedSeconds === undefined ? "" : formatShutterSpeed(shutterSpeedSeconds),
    iso === undefined ? "" : `ISO ${iso}`,
  ].filter(Boolean);
}
