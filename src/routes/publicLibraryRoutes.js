const express = require("express");
const {
  getPublicFavorites,
  createPublicPlaylist,
  getPublicPlaylists,
  getPublicPlaylist,
  addTrackToPublicPlaylist,
  deletePublicPlaylist,
} = require("../controllers/publicLibraryController");

const router = express.Router();

// Routes publiques pour les favoris
router.get("/favorites", getPublicFavorites);

// Routes publiques pour les playlists
router.get("/playlists", getPublicPlaylists);
router.get("/playlists/:id", getPublicPlaylist);
router.post("/playlists", createPublicPlaylist);
router.post("/playlists/:id/add", addTrackToPublicPlaylist);
router.delete("/playlists/:id", deletePublicPlaylist);

module.exports = router;
