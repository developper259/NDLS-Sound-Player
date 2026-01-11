require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const PORT = process.env.PORT || 3000;
const prisma = new PrismaClient();

// CORS simple pour localhost:8000
app.use(cors());
app.use(express.json());

// Routes de base
app.get("/", (req, res) => {
  res.send("Music Streaming API - Deep Blue Theme");
});

// Recherche (mock Deezer)
app.get("/search", async (req, res) => {
  try {
    const query = req.query.query;
    if (!query) return res.json([]);

    // Mock data pour test
    const mockResults = [
      {
        deezerId: "1",
        title: "Midnight Blues",
        artist: "Deep Blue Artist",
        coverUrl: "https://picsum.photos/seed/track1/300/300.jpg",
      },
      {
        deezerId: "2",
        title: "Ocean Waves",
        artist: "Cyan Dreams",
        coverUrl: "https://picsum.photos/seed/track2/300/300.jpg",
      },
      {
        deezerId: "3",
        title: "Night Sky",
        artist: "Blue Horizon",
        coverUrl: "https://picsum.photos/seed/track3/300/300.jpg",
      },
    ].filter(
      (track) =>
        track.title.toLowerCase().includes(query.toLowerCase()) ||
        track.artist.toLowerCase().includes(query.toLowerCase())
    );

    res.json(mockResults);
  } catch (error) {
    res.status(500).json({ error: "Search failed" });
  }
});

// Streaming (redirection directe)
app.get("/stream/:id", async (req, res) => {
  try {
    const trackId = req.params.id;
    // Redirection vers Deezer preview
    res.redirect(`https://cdns-preview.dzcdn.net/stream/c-${trackId}.mp3`);
  } catch (error) {
    res.status(500).json({ error: "Stream failed" });
  }
});

// Playlists CRUD
app.post("/playlists", async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Name required" });

    const playlist = await prisma.playlist.create({
      data: { name, userId: 1 },
    });
    res.json(playlist);
  } catch (error) {
    res.status(500).json({ error: "Create playlist failed" });
  }
});

app.get("/playlists", async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      include: {
        tracks: {
          include: { track: true },
        },
      },
    });
    res.json(playlists);
  } catch (error) {
    res.status(500).json({ error: "Get playlists failed" });
  }
});

app.delete("/playlists/:id", async (req, res) => {
  try {
    const playlistId = parseInt(req.params.id);

    await prisma.playlistTrack.deleteMany({
      where: { playlistId },
    });

    await prisma.playlist.delete({
      where: { id: playlistId },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Delete playlist failed" });
  }
});

app.post("/playlists/:id/tracks", async (req, res) => {
  try {
    const playlistId = parseInt(req.params.id);
    const { deezerId, title, artist, coverUrl } = req.body;

    if (!deezerId) return res.status(400).json({ error: "deezerId required" });

    const track = await prisma.track.upsert({
      where: { deezerId },
      update: {},
      create: { deezerId, title, artist, coverUrl },
    });

    const playlistTrack = await prisma.playlistTrack.create({
      data: {
        playlistId,
        trackId: track.id,
      },
    });

    res.json(playlistTrack);
  } catch (error) {
    res.status(500).json({ error: "Add track to playlist failed" });
  }
});

app.delete("/playlists/:id/tracks/:trackId", async (req, res) => {
  try {
    const playlistId = parseInt(req.params.id);
    const trackId = parseInt(req.params.trackId);

    await prisma.playlistTrack.deleteMany({
      where: {
        playlistId,
        trackId,
      },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Remove track from playlist failed" });
  }
});

// Favoris (simplifié)
app.post("/favorites", async (req, res) => {
  try {
    const { deezerId, title, artist, coverUrl } = req.body;

    if (!deezerId) return res.status(400).json({ error: "deezerId required" });

    const track = await prisma.track.upsert({
      where: { deezerId },
      update: {},
      create: { deezerId, title, artist, coverUrl },
    });

    res.json(track);
  } catch (error) {
    res.status(500).json({ error: "Add favorite failed" });
  }
});

app.get("/favorites", async (req, res) => {
  try {
    const tracks = await prisma.track.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
    });
    res.json(tracks);
  } catch (error) {
    res.status(500).json({ error: "Get favorites failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Deep Blue Music API running on http://localhost:${PORT}`);
});
