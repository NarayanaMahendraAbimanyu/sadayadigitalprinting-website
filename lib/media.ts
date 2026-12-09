// Minta versi kecil dari Cloudinary supaya dashboard cepat dimuat
export function cloudThumb(url: string, width = 640, height = 480): string {
  return url.includes("/upload/")
    ? url.replace("/upload/", `/upload/c_fill,w_${width},h_${height},q_auto,f_auto/`)
    : url;
}