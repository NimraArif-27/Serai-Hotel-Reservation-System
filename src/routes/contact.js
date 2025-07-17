const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

router.post('/', async (req, res) => {
  try {
    const contact = new Contact(req.body);
    await contact.save();
    // const result = await contact.save().catch((err) => {
    //   console.error("Validation error:", err);
    //   throw err; // re-throw so your catch block runs
    // });
    res.status(201).json({ message: 'Contact info submitted successfully!' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit contact info' });
  }
});


// GET all contact messages
router.get('/', async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error('Error fetching contacts:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// DELETE a contact message by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Contact.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    res.json({ message: 'Contact deleted successfully' });
  } catch (err) {
    console.error('Error deleting contact:', err);
    res.status(500).json({ message: 'Server error while deleting contact' });
  }
});


module.exports = router;
