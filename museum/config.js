// Semua konten yang boleh kamu edit
const CONFIG = {
      teddy: { title: "The Eternal Gesture", message: "If I could turn my feelings into art, this would be my masterpiece.", personal: "" },
      artifact: { title: "Our Most Precious Artifact", date: "09 September 2026", story: "Tulis cerita hari itu di sini." },
      videos: ["", "", ""] // contoh: "video/bab1.mp4" (MP4 H.264)
    };

// Foto khusus Eva (terpisah dari MEMORIES). Maksimal 7.
const EVA_PHOTOS = [1,2,3,4,5].map(n => ({
  url: "",            // contoh: "foto/eva/1.jpg"
  title: "Potret " + n,
  date: "",
  message: "Tulis pesan untuk foto ini."
}));
