export function cloudThumb(url: string, width = 640, height = 480): string {
  if (url.includes("/video/upload/")) {
    return url
      .replace(
        "/video/upload/",
        `/video/upload/c_fill,w_${width},h_${height},so_0,q_auto,f_jpg/`
      )
      .replace(/\.[a-z0-9]+$/i, ".jpg");
  }
  return url.includes("/upload/")
    ? url.replace("/upload/", `/upload/c_fill,w_${width},h_${height},q_auto,f_auto/`)
    : url;
}

export function cloudFit(url: string, width = 480, height = 640): string {
  if (url.includes("/video/upload/")) {
    return url
      .replace(
        "/video/upload/",
        `/video/upload/c_limit,w_${width},h_${height},so_0,q_auto,f_jpg/`
      )
      .replace(/\.[a-z0-9]+$/i, ".jpg");
  }
  return url.includes("/upload/")
    ? url.replace("/upload/", `/upload/c_limit,w_${width},h_${height},q_auto,f_auto/`)
    : url;
}