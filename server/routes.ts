import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoomSchema, insertTextEntrySchema, insertFileEntrySchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Clean up expired rooms before each request
  app.use("/api", async (req, res, next) => {
    try {
      await storage.deleteExpiredRooms();
    } catch (error) {
      console.error("Failed to clean up expired rooms:", error);
    }
    next();
  });

  // Get or create room
  app.post("/api/rooms/:roomId", async (req, res) => {
    try {
      const { roomId } = req.params;
      
      let room = await storage.getRoom(roomId);
      if (!room) {
        const roomData = insertRoomSchema.parse({ id: roomId });
        room = await storage.createRoom(roomData);
      }

      const roomData = await storage.getRoomData(roomId);
      res.json(roomData);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get room data
  app.get("/api/rooms/:roomId", async (req, res) => {
    try {
      const { roomId } = req.params;
      const roomData = await storage.getRoomData(roomId);
      
      if (!roomData) {
        return res.status(404).json({ message: "Room not found" });
      }

      res.json(roomData);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Add text entry
  app.post("/api/rooms/:roomId/text", async (req, res) => {
    try {
      const { roomId } = req.params;
      const { content } = req.body;

      if (!content || !content.trim()) {
        return res.status(400).json({ message: "Content is required" });
      }

      // Check if room exists
      const room = await storage.getRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const entryData = insertTextEntrySchema.parse({
        roomId,
        content: content.trim(),
      });

      const entry = await storage.addTextEntry(entryData);
      res.json(entry);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Add file entry
  app.post("/api/rooms/:roomId/files", upload.array("files", 10), async (req, res) => {
    try {
      const { roomId } = req.params;
      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      // Check if room exists
      const room = await storage.getRoom(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }

      const fileEntries = [];

      for (const file of files) {
        const entryData = insertFileEntrySchema.parse({
          roomId,
          filename: file.filename,
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          filePath: file.path,
        });

        const entry = await storage.addFileEntry(entryData);
        fileEntries.push(entry);
      }

      res.json(fileEntries);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Download file
  app.get("/api/files/:filename", async (req, res) => {
    try {
      const { filename } = req.params;
      
      // Find file entry
      const fileEntries = Array.from(await storage.getRoomFileEntries("")).concat(
        ...await Promise.all(
          Array.from((storage as any).rooms.keys()).map((roomId: string) => 
            storage.getRoomFileEntries(roomId)
          )
        )
      );

      const fileEntry = fileEntries.find(entry => entry.filename === filename);
      
      if (!fileEntry || !fs.existsSync(fileEntry.filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      res.setHeader("Content-Disposition", `attachment; filename="${fileEntry.originalName}"`);
      res.setHeader("Content-Type", fileEntry.mimeType);
      res.sendFile(path.resolve(fileEntry.filePath));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get all file entries across rooms for download endpoint
  app.get("/api/files", async (req, res) => {
    try {
      const allRooms = Array.from((storage as any).rooms.keys());
      const allFileEntries = [];
      
      for (const roomId of allRooms) {
        const entries = await storage.getRoomFileEntries(roomId);
        allFileEntries.push(...entries);
      }
      
      res.json(allFileEntries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
