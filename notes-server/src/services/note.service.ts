// Note service for handling note operations
import { INote, Note } from '../models/Notes.model';
import { Types } from 'mongoose';

export async function createNote(userId: string, title: string, content?: string): Promise<INote> {
  const note = await Note.create({ user: new Types.ObjectId(userId), title, content });
  return note;
}

export async function deleteNote(userId: string, noteId: string): Promise<boolean> {
  const note = await Note.findOneAndDelete({ _id: noteId, user: userId });
  return !!note;
}

export async function listNotesForUser(userId: string): Promise<INote[]> {
  return Note.find({ user: userId }).sort({ createdAt: -1 }).lean();
}
