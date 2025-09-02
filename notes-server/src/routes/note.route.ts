import { Router } from 'express';
import {
  createNoteHandler,
  deleteNoteHandler,
  listNotesHandler
} from '../controllers/note.controller';
import authMiddleware from '../middlewares/auth.middleware';

const router = Router();

// protected routes
router.use(authMiddleware);

router.post('/', createNoteHandler);
router.get('/', listNotesHandler);
router.delete('/:id', deleteNoteHandler);

export default router;
