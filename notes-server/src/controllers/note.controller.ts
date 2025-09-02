import { Request, Response, NextFunction } from 'express';
import * as noteService from '../services/note.service';

/**
 * Create a new note
 * POST /notes
 * body: { title, content }
 * Requires authenticated user via auth.middleware
 */
export const createNoteHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // req.user set by auth middleware
    const user = (req as any).user;
    if (!user) return res.status(401).json({ ok: false, message: 'Unauthorized' });

    const { title, content } = req.body;
    if (!title) return res.status(400).json({ ok: false, message: 'title required' });

    const note = await noteService.createNote(user.userId, title, content);
    return res.status(201).json({ ok: true, note });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete note
 * DELETE /notes/:id
 */
export const deleteNoteHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ ok: false, message: 'Unauthorized' });

    const noteId = req.params.id;
    const success = await noteService.deleteNote(user.userId, noteId);
    if (!success) return res.status(404).json({ ok: false, message: 'Note not found or not owned by user' });

    return res.json({ ok: true, message: 'Note deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * List notes
 * GET /notes
 */
export const listNotesHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ ok: false, message: 'Unauthorized' });

    const notes = await noteService.listNotesForUser(user.userId);
    return res.json({ ok: true, notes });
  } catch (err) {
    next(err);
  }
};
