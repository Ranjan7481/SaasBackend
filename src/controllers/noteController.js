const Note = require('../models/Note');
const Tenant = require('../models/Tenant');
const { NOTE_LIMITS, PLANS, ROLES } = require('../config/constants');

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private (Member only)
const createNote = async (req, res) => {
  if (req.user.role !== ROLES.MEMBER) {
    return res.status(403).json({ message: 'Only members can create notes.' });
  }

  const { title, content } = req.body;
  const userId = req.user._id;
  const tenantId = req.tenant._id;

  try {
    const tenant = req.tenant;

    if (tenant.plan === PLANS.FREE && tenant.noteCount >= NOTE_LIMITS.FREE) {
      return res.status(403).json({ message: 'Free plan limit reached. Upgrade to Pro for unlimited notes.' });
    }

    const note = await Note.create({
      title,
      content,
      user: userId,
      tenant: tenantId,
    });

    tenant.noteCount++;
    await tenant.save();

    res.status(201).json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating note' });
  }
};

// @desc    Get all notes for tenant
// @route   GET /api/notes
// @access  Private (Member only)
const getNotes = async (req, res) => {
  if (req.user.role !== ROLES.MEMBER) {
    return res.status(403).json({ message: 'Only members can view notes.' });
  }

  try {
    const notes = await Note.find({ tenant: req.tenant._id }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching notes' });
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private (Member only)
const getNoteById = async (req, res) => {
  if (req.user.role !== ROLES.MEMBER) {
    return res.status(403).json({ message: 'Only members can view notes.' });
  }

  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    if (note.tenant.toString() !== req.tenant._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this note' });
    }

    res.json(note);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching note' });
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private (Member only)
const updateNote = async (req, res) => {
  if (req.user.role !== ROLES.MEMBER) {
    return res.status(403).json({ message: 'Only members can update notes.' });
  }

  const { title, content } = req.body;

  try {
    let note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    if (note.tenant.toString() !== req.tenant._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this note' });
    }

    note.title = title || note.title;
    note.content = content || note.content;

    const updatedNote = await note.save();
    res.json(updatedNote);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error updating note' });
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private (Member only)
const deleteNote = async (req, res) => {
  if (req.user.role !== ROLES.MEMBER) {
    return res.status(403).json({ message: 'Only members can delete notes.' });
  }

  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });

    if (note.tenant.toString() !== req.tenant._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this note' });
    }

    await Note.deleteOne({ _id: req.params.id });

    const tenant = await Tenant.findById(req.tenant._id);
    if (tenant) {
      tenant.noteCount--;
      await tenant.save();
    }

    res.json({ message: 'Note removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting note' });
  }
};

module.exports = { createNote, getNotes, getNoteById, updateNote, deleteNote };
