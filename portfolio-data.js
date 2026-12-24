/*
  Portfolio samples for Muhammad Maina Garba.
  Add future videos/images to `work` and future instrumentals to `beats`.
  Keep file names simple: lowercase letters, numbers and hyphens.
*/

window.PORTFOLIO_DATA = {
  profile: {
    name: "Muhammad Maina Garba",
    email: "muhammadgmaina@gmail.com",
    phone: "+234 901 210 9991",
    whatsapp: "https://wa.me/2349012109991",
    location: "Nigeria"
  },

  work: [
    {
      id: "midnight-breakout-car-stunt",
      type: "video",
      title: "Midnight Breakout — Cinematic Car Stunt",
      description: "A 10-second cinematic sequence prompted and generated scene by scene: a purple sports car escapes a parking garage, bursts through concrete, and lands on a moving transporter in a neon city. I directed the concept, prompts, continuity, and final presentation.",
      src: "assets/videos/midnight-breakout-car-stunt.mp4",
      poster: "assets/posters/midnight-breakout-car-stunt.jpg",
      category: "Cinematic Video Generation",
      tags: ["prompting", "video generation", "car stunt", "cinematic"],
      date: "2026-12-24",
      featured: true,
      hue: 275
    },
    {
      id: "alien-streetwear-fashion-film",
      type: "video",
      title: "Alien Streetwear — Fashion Film",
      description: "A character-led fashion film built from detailed prompts, moving from outfit and sneaker close-ups to a confident rooftop portrait. Designed to show product detail, character consistency, and brand attitude.",
      src: "assets/videos/alien-streetwear-fashion-film.mp4",
      poster: "assets/posters/alien-streetwear-fashion-film.jpg",
      category: "Fashion Video Generation",
      tags: ["prompting", "fashion", "character consistency", "product video"],
      date: "2026-12-24",
      featured: false,
      hue: 265
    },
    {
      id: "concrete-leap-action-film",
      type: "video",
      title: "Concrete Leap — Action Character Film",
      description: "A fast-moving action sequence in a brutalist concrete world. I prompted the character, environment, camera movement, and leap while keeping the outfit and glowing alien emblem consistent across shots.",
      src: "assets/videos/concrete-leap-action-film.mp4",
      poster: "assets/posters/concrete-leap-action-film.jpg",
      category: "Action Video Generation",
      tags: ["prompting", "action", "character", "camera movement"],
      date: "2026-12-24",
      featured: false,
      hue: 145
    },
    {
      id: "hood-dance-character-performance",
      type: "video",
      title: "Hood Dance — Character Performance",
      description: "A playful street-performance concept with a consistent masked character dancing on a black sports car. Prompted for expressive movement, golden-hour lighting, and a memorable social-video hook.",
      src: "assets/videos/hood-dance-character-performance.mp4",
      poster: "assets/posters/hood-dance-character-performance.jpg",
      category: "Character Video Generation",
      tags: ["prompting", "dance", "character", "social video"],
      date: "2026-12-24",
      featured: false,
      hue: 38
    },
    {
      id: "alien-sneakers-product-concept",
      type: "image",
      title: "Alien Sneakers — Product Concept",
      description: "A clean product visual for chunky grey sneakers with a bold alien emblem, styled with matching packaging for an e-commerce or campaign presentation.",
      src: "assets/images/alien-sneakers-product-concept.jpg",
      category: "Product Image Generation",
      tags: ["prompting", "product design", "sneakers", "branding"],
      date: "2026-12-24",
      featured: false,
      hue: 210
    },
    {
      id: "alien-camo-puffer-fashion-concept",
      type: "image",
      title: "Alien Camo Puffer — Fashion Concept",
      description: "A retail-style fashion concept featuring a camouflage puffer jacket, cargo trousers, and a strong alien chest emblem, prompted for realistic fabric, lighting, and store atmosphere.",
      src: "assets/images/alien-camo-puffer-fashion-concept.jpg",
      category: "Fashion Image Generation",
      tags: ["prompting", "fashion design", "streetwear", "branding"],
      date: "2026-12-24",
      featured: false,
      hue: 105
    }
  ],

  beats: [
    {
      id: "tunnel-vision",
      type: "beat",
      title: "Tunnel Vision",
      description: "Original instrumental preview with a focused, driving energy.",
      src: "assets/beats/tunnel-vision-preview.mp3",
      cover: "assets/covers/tunnel-vision.jpg",
      category: "Instrumental",
      style: "Instrumental · 60-second preview",
      tags: ["instrumental", "beat", "preview"],
      date: "2026-12-24",
      featured: true,
      hue: 260
    },
    {
      id: "upbeat-afrobeat",
      type: "beat",
      title: "UpBeat Afrobeat",
      description: "Bright, energetic Afrobeat instrumental preview made to move.",
      src: "assets/beats/upbeat-afrobeat-preview.mp3",
      cover: "assets/covers/upbeat-afrobeat.jpg",
      category: "Afrobeat",
      style: "Afrobeat · Upbeat · 60-second preview",
      tags: ["afrobeat", "upbeat", "instrumental"],
      date: "2026-12-24",
      featured: false,
      hue: 38
    },
    {
      id: "chill-afrobeat",
      type: "beat",
      title: "Chill Afrobeat",
      description: "Smooth, relaxed Afrobeat instrumental preview with an easy groove.",
      src: "assets/beats/chill-afrobeat-preview.mp3",
      cover: "assets/covers/chill-afrobeat.jpg",
      category: "Afrobeat",
      style: "Afrobeat · Chill · 60-second preview",
      tags: ["afrobeat", "chill", "instrumental"],
      date: "2026-12-24",
      featured: false,
      hue: 155
    }
  ],

  // Kept only as a fallback if all real samples are removed.
  placeholders: []
};
