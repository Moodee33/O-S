/*
  MOODEE — work archive.
  Add future films/images to `work` and future instrumentals to `beats`.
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
      id: "midnight-breakout",
      type: "video",
      title: "Midnight Breakout",
      description: "A purple machine. A locked garage. One impossible exit — straight through concrete, onto a moving transporter, into the neon.",
      src: "assets/videos/midnight-breakout-car-stunt.mp4",
      poster: "assets/posters/midnight-breakout-car-stunt.jpg",
      category: "Cinematic stunt",
      tags: ["car", "stunt", "neon", "cinematic", "night"],
      date: "2026-12-24",
      featured: true,
      hue: 275
    },
    {
      id: "alien-streetwear",
      type: "video",
      title: "Alien Streetwear",
      description: "Purple fits, alien emblems, rooftop confidence. A fashion film built around one character who never breaks character.",
      src: "assets/videos/alien-streetwear-fashion-film.mp4",
      poster: "assets/posters/alien-streetwear-fashion-film.jpg",
      category: "Fashion film",
      tags: ["fashion", "streetwear", "alien", "character", "rooftop"],
      date: "2026-12-24",
      featured: false,
      hue: 265
    },
    {
      id: "concrete-leap",
      type: "video",
      title: "Concrete Leap",
      description: "Mask on. Emblem glowing. A sprint through brutalist concrete that ends mid-air, exactly where it should.",
      src: "assets/videos/concrete-leap-action-film.mp4",
      poster: "assets/posters/concrete-leap-action-film.jpg",
      category: "Action film",
      tags: ["action", "mask", "alien", "concrete", "leap"],
      date: "2026-12-24",
      featured: false,
      hue: 145
    },
    {
      id: "hood-dance",
      type: "video",
      title: "Hood Dance",
      description: "Golden hour, a black sports car, and a masked dancer who clearly owns both. Pure scroll-stopper energy.",
      src: "assets/videos/hood-dance-character-performance.mp4",
      poster: "assets/posters/hood-dance-character-performance.jpg",
      category: "Character film",
      tags: ["dance", "car", "golden hour", "character", "social"],
      date: "2026-12-24",
      featured: false,
      hue: 38
    },
    {
      id: "alien-sneakers",
      type: "image",
      title: "Alien Sneakers",
      description: "Chunky grey sneakers, one bold emblem, matching box. The kind of product shot that makes people ask where to buy.",
      src: "assets/images/alien-sneakers-product-concept.jpg",
      category: "Product concept",
      tags: ["sneakers", "product", "alien", "branding", "shoes"],
      date: "2026-12-24",
      featured: false,
      hue: 210
    },
    {
      id: "alien-camo-puffer",
      type: "image",
      title: "Alien Camo Puffer",
      description: "Camo puffer, cargo trousers, alien crest on the chest. Streetwear with a signal from somewhere else.",
      src: "assets/images/alien-camo-puffer-fashion-concept.jpg",
      category: "Fashion concept",
      tags: ["fashion", "camo", "puffer", "streetwear", "alien"],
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
      description: "Locked in. Driving. No exits.",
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
      description: "Bright, bouncy, made to move bodies.",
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
      description: "Smooth groove. Easy landing.",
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

  placeholders: []
};
