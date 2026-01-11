const prisma = require("../utils/prisma");

// Routes publiques pour la bibliothèque (sans authentification)

// Obtenir tous les favoris (public)
exports.getPublicFavorites = async (req, res) => {
  try {
    const favorites = await prisma.track.findMany({
      where: {
        // Récupérer les morceaux qui sont dans les favoris
        // Pour une vraie app, tu pourrais avoir une table de favoris globale
        // ou utiliser un système de notation
      },
      orderBy: { createdAt: "desc" },
      take: 50, // Limiter à 50 résultats
    });

    res.json(favorites);
  } catch (error) {
    console.error("Error getting public favorites:", error);
    res.status(500).json({ message: "Failed to get favorites" });
  }
};

// Créer une playlist (public - pour démo)
exports.createPublicPlaylist = async (req, res) => {
  const { name, description, tracks } = req.body;

  if (!name) {
    return res.status(400).json({ message: "Playlist name is required" });
  }

  try {
    const playlist = await prisma.playlist.create({
      data: {
        name,
        description: description || "",
        // Pour une démo, on peut créer des playlists publiques
        // En production, tu voudrais associer ça à un utilisateur
        userId: 1, // Utilisateur démo
      },
    });

    // Si des tracks sont fournis, les ajouter à la playlist
    if (tracks && tracks.length > 0) {
      await Promise.all(
        tracks.map((track) =>
          prisma.playlistTrack.create({
            data: {
              playlistId: playlist.id,
              trackId: track.deezerId || track.id,
            },
          })
        )
      );
    }

    res.status(201).json(playlist);
  } catch (error) {
    console.error("Error creating public playlist:", error);
    res.status(500).json({ message: "Failed to create playlist" });
  }
};

// Obtenir toutes les playlists (public)
exports.getPublicPlaylists = async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      include: {
        tracks: {
          include: {
            track: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20, // Limiter à 20 playlists
    });

    res.json(playlists);
  } catch (error) {
    console.error("Error getting public playlists:", error);
    res.status(500).json({ message: "Failed to get playlists" });
  }
};

// Obtenir une playlist spécifique (public)
exports.getPublicPlaylist = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Playlist ID is required" });
  }

  try {
    const playlist = await prisma.playlist.findUnique({
      where: { id: parseInt(id) },
      include: {
        tracks: {
          include: {
            track: true,
          },
          orderBy: { addedAt: "asc" },
        },
      },
    });

    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    res.json(playlist);
  } catch (error) {
    console.error("Error getting public playlist:", error);
    res.status(500).json({ message: "Failed to get playlist" });
  }
};

// Ajouter un morceau à une playlist (public)
exports.addTrackToPublicPlaylist = async (req, res) => {
  const { id } = req.params;
  const { track } = req.body;

  if (!id || !track) {
    return res
      .status(400)
      .json({ message: "Playlist ID and track data are required" });
  }

  try {
    // D'abord, s'assurer que le morceau existe dans la base
    const trackRecord = await prisma.track.findUnique({
      where: { deezerId: track.deezerId },
    });

    if (!trackRecord) {
      // Créer le morceau s'il n'existe pas
      await prisma.track.create({
        data: {
          deezerId: track.deezerId,
          title: track.title,
          artist: track.artist,
          coverUrl: track.coverUrl,
        },
      });
    }

    // Ajouter à la playlist
    const playlistTrack = await prisma.playlistTrack.create({
      data: {
        playlistId: parseInt(id),
        trackId: trackRecord ? trackRecord.id : track.deezerId,
      },
    });

    res.status(201).json(playlistTrack);
  } catch (error) {
    console.error("Error adding track to public playlist:", error);
    res.status(500).json({ message: "Failed to add track to playlist" });
  }
};

// Supprimer une playlist (public)
exports.deletePublicPlaylist = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "Playlist ID is required" });
  }

  try {
    // D'abord supprimer les associations de tracks
    await prisma.playlistTrack.deleteMany({
      where: { playlistId: parseInt(id) },
    });

    // Puis supprimer la playlist
    await prisma.playlist.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: "Playlist deleted successfully" });
  } catch (error) {
    console.error("Error deleting public playlist:", error);
    res.status(500).json({ message: "Failed to delete playlist" });
  }
};
