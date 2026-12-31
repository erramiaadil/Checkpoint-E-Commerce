import axiosClient from "../api/axiosClient";

const MAX_SIDE = 1600; // Pixels; sharp enough for the largest photo in the shop

// Uploaded photos are stored as "/images/<id>", relative to the API address
export const isUploaded = (image) => Boolean(image?.startsWith("/images/"));

export const imageSrc = (image) =>
  isUploaded(image) ? axiosClient.defaults.baseURL + image : image;

const toBlob = (canvas, type) =>
  new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));

// Phone photos are often 5 MB or more, so shrink them before uploading.
// Throws if the file isn't a photo the browser can read.
export async function shrinkPhoto(file) {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(photo.width * scale));
  canvas.height = Math.max(1, Math.round(photo.height * scale));
  const context = canvas.getContext("2d");
  context.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();

  const webp = await toBlob(canvas, "image/webp");
  if (webp?.type === "image/webp") return webp;

  // Older Safari can't write WebP. JPEG has no transparency, so add white.
  context.globalCompositeOperation = "destination-over";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  return toBlob(canvas, "image/jpeg");
}

export const uploadPhoto = (photo) =>
  axiosClient
    .post("/images", photo, { headers: { "Content-Type": photo.type } })
    .then(({ data }) => data.image);
