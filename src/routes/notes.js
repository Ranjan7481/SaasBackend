const express = require('express');
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const { protect, authorize } = require('../middleware/authMiddleware');
const checkNoteLimit = require('../middleware/noteLimitMiddleware');
const { ROLES } = require('../config/constants');

const router = express.Router();

// Notes CRUD - केवल MEMBER के लिए
router.route('/')
  .post(protect, authorize([ROLES.MEMBER]), checkNoteLimit, createNote)
  .get(protect, authorize([ROLES.MEMBER]), getNotes);

router.route('/:id')
  .get(protect, authorize([ROLES.MEMBER]), getNoteById)
  .put(protect, authorize([ROLES.MEMBER]), updateNote)
  .delete(protect, authorize([ROLES.MEMBER]), deleteNote);

module.exports = router;
