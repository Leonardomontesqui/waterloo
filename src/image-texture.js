import { Texture, TextureLoader } from "three";

// An <img> texture decodes inside texImage2D on the main thread, which
// costs about 45 ms for a 2048 square. A bitmap decodes on another thread
// first, so the upload takes about 2 ms. Safari does not honour all the
// bitmap options, so it keeps the <img> path.
const ahead =
  typeof createImageBitmap === "function" &&
  !/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
const loader = new TextureLoader();

export function loadTexture(url) {
  if (!ahead) return loader.load(url);
  const texture = new Texture();
  fetch(url)
    .then((response) => {
      if (!response.ok) throw new Error(url);
      return response.blob();
    })
    .then((blob) =>
      createImageBitmap(blob, {
        imageOrientation: texture.flipY ? "flipY" : "from-image",
        premultiplyAlpha: texture.premultiplyAlpha ? "premultiply" : "none",
        colorSpaceConversion: "none",
      }).then((bitmap) => {
        texture.image = bitmap;
        texture.needsUpdate = true;
        // After the first upload, hold the small encoded file instead of
        // the decoded pixels. A copy with other sampling settings can
        // still upload from it.
        texture.onUpdate = () => {
          texture.onUpdate = null;
          const image = new Image(),
            link = URL.createObjectURL(blob);
          image.onload = image.onerror = () => {
            URL.revokeObjectURL(link);
            if (!image.naturalWidth || texture.source.data !== bitmap) return;
            texture.source.data = image;
            bitmap.close();
          };
          image.src = link;
        };
      }),
    )
    .catch(() => {});
  return texture;
}
