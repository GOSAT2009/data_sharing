import { type Room, type TextEntry, type FileEntry, type InsertRoom, type InsertTextEntry, type InsertFileEntry, type RoomData } from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

export interface IStorage {
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  getRoomData(roomId: string): Promise<RoomData | undefined>;
  addTextEntry(entry: InsertTextEntry): Promise<TextEntry>;
  addFileEntry(entry: InsertFileEntry): Promise<FileEntry>;
  deleteExpiredRooms(): Promise<void>;
  getRoomTextEntries(roomId: string): Promise<TextEntry[]>;
  getRoomFileEntries(roomId: string): Promise<FileEntry[]>;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private textEntries: Map<string, TextEntry>;
  private fileEntries: Map<string, FileEntry>;

  constructor() {
    this.rooms = new Map();
    this.textEntries = new Map();
    this.fileEntries = new Map();
  }

  async getRoom(id: string): Promise<Room | undefined> {
    return this.rooms.get(id);
  }

  async createRoom(insertRoom: InsertRoom): Promise<Room> {
    const room: Room = {
      ...insertRoom,
      createdAt: new Date(),
    };
    this.rooms.set(room.id, room);
    return room;
  }

  async getRoomData(roomId: string): Promise<RoomData | undefined> {
    const room = this.rooms.get(roomId);
    if (!room) return undefined;

    const textEntries = Array.from(this.textEntries.values()).filter(
      entry => entry.roomId === roomId
    );
    const fileEntries = Array.from(this.fileEntries.values()).filter(
      entry => entry.roomId === roomId
    );

    return {
      room,
      textEntries,
      fileEntries,
    };
  }

  async addTextEntry(insertEntry: InsertTextEntry): Promise<TextEntry> {
    const entry: TextEntry = {
      ...insertEntry,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.textEntries.set(entry.id, entry);
    return entry;
  }

  async addFileEntry(insertEntry: InsertFileEntry): Promise<FileEntry> {
    const entry: FileEntry = {
      ...insertEntry,
      id: randomUUID(),
      createdAt: new Date(),
    };
    this.fileEntries.set(entry.id, entry);
    return entry;
  }

  async getRoomTextEntries(roomId: string): Promise<TextEntry[]> {
    return Array.from(this.textEntries.values()).filter(
      entry => entry.roomId === roomId
    );
  }

  async getRoomFileEntries(roomId: string): Promise<FileEntry[]> {
    return Array.from(this.fileEntries.values()).filter(
      entry => entry.roomId === roomId
    );
  }

  async deleteExpiredRooms(): Promise<void> {
    const now = new Date();
    const expiredRooms: string[] = [];

    // Find expired rooms (older than 10 minutes)
    for (const [roomId, room] of this.rooms) {
      const timeDiff = now.getTime() - room.createdAt.getTime();
      const minutesDiff = timeDiff / (1000 * 60);
      
      if (minutesDiff >= 10) {
        expiredRooms.push(roomId);
      }
    }

    // Delete expired rooms and their associated data
    for (const roomId of expiredRooms) {
      // Delete associated files from filesystem
      const roomFileEntries = Array.from(this.fileEntries.values()).filter(
        entry => entry.roomId === roomId
      );
      
      for (const fileEntry of roomFileEntries) {
        try {
          await fs.promises.unlink(fileEntry.filePath);
        } catch (error) {
          console.error(`Failed to delete file ${fileEntry.filePath}:`, error);
        }
      }

      // Delete from memory
      this.rooms.delete(roomId);
      
      // Delete text entries
      for (const [entryId, entry] of this.textEntries) {
        if (entry.roomId === roomId) {
          this.textEntries.delete(entryId);
        }
      }
      
      // Delete file entries
      for (const [entryId, entry] of this.fileEntries) {
        if (entry.roomId === roomId) {
          this.fileEntries.delete(entryId);
        }
      }
    }
  }
}

export const storage = new MemStorage();
