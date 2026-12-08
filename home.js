/* =========================
   Home page image fallbacks
========================= */

function initializeHomeImages() {
  const imagePairs = [
    {
      imageId: "trophy-image",
      fallbackId: "trophy-fallback"
    },
    {
      imageId: "lucas-image",
      fallbackId: "lucas-fallback"
    }
  ];

  imagePairs.forEach(({ imageId, fallbackId }) => {
    const image = document.getElementById(imageId);
    const fallback = document.getElementById(fallbackId);

    if (!image || !fallback) return;

    function showFallback() {
      image.hidden = true;
      fallback.hidden = false;
    }

    function showImage() {
      image.hidden = false;
      fallback.hidden = true;
    }

    image.addEventListener("error", showFallback);
    image.addEventListener("load", showImage);

    if (image.complete) {
      if (image.naturalWidth > 0) {
        showImage();
      } else {
        showFallback();
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeHomeImages);
} else {
  initializeHomeImages();
}