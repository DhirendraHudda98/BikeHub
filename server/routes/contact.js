import express from 'express';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Submit contact form
router.post('/submit', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const contact = await Contact.create({ name, email, phone, subject, message });
    res.json({ message: 'Message sent successfully. We will get back to you soon!', id: contact._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all contacts (admin)
router.get('/all', authenticate, isAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    
    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('assignedTo', 'name');
    
    const total = await Contact.countDocuments(query);
    res.json({ contacts, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update contact status (admin)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const { status, priority, assignedTo, note } = req.body;
    const update = { updatedAt: new Date() };
    
    if (status) update.status = status;
    if (priority) update.priority = priority;
    if (assignedTo) update.assignedTo = assignedTo;
    
    const contact = await Contact.findByIdAndUpdate(req.params.id, update, { new: true });
    
    if (note) {
      contact.notes.push({ text: note, addedBy: req.user._id });
      await contact.save();
    }
    
    res.json(contact);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Newsletter subscribe
router.post('/newsletter/subscribe', async (req, res) => {
  try {
    const { email, name, preferences } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    let subscriber = await Newsletter.findOne({ email });
    
    if (subscriber) {
      if (subscriber.isSubscribed) {
        return res.status(400).json({ message: 'Already subscribed' });
      }
      subscriber.isSubscribed = true;
      subscriber.subscribedAt = new Date();
      subscriber.unsubscribedAt = null;
      await subscriber.save();
    } else {
      subscriber = await Newsletter.create({ email, name, preferences });
    }
    
    res.json({ message: 'Successfully subscribed to newsletter!' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Newsletter unsubscribe
router.post('/newsletter/unsubscribe', async (req, res) => {
  try {
    const { email } = req.body;
    
    const subscriber = await Newsletter.findOneAndUpdate(
      { email },
      { isSubscribed: false, unsubscribedAt: new Date() }
    );
    
    if (!subscriber) {
      return res.status(404).json({ message: 'Email not found' });
    }
    
    res.json({ message: 'Successfully unsubscribed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get newsletter subscribers (admin)
router.get('/newsletter/subscribers', authenticate, isAdmin, async (req, res) => {
  try {
    const { active = 'true' } = req.query;
    const subscribers = await Newsletter.find({ isSubscribed: active === 'true' })
      .sort({ subscribedAt: -1 });
    res.json(subscribers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get FAQs
router.get('/faqs', async (req, res) => {
  try {
    const faqs = [
      { id: 1, question: 'What is your return policy?', answer: 'We offer 30-day returns on all bikes in original condition.' },
      { id: 2, question: 'Do you offer assembly?', answer: 'Yes, all bikes come pre-assembled and tested.' },
      { id: 3, question: 'What warranty do you provide?', answer: 'All bikes come with a 2-year manufacturer warranty.' },
      { id: 4, question: 'Do you ship internationally?', answer: 'Currently we ship within the US. International shipping coming soon!' },
      { id: 5, question: 'How can I track my order?', answer: 'You can track your order from your dashboard after logging in.' },
    ];
    res.json({ faqs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get support page content
router.get('/support', async (req, res) => {
  try {
    const support = {
      phone: '+1 (555) 123-4567',
      email: 'support@bikehub.com',
      address: '123 Bike Street, NYC',
      hours: 'Mon-Fri: 9AM-6PM EST, Sat-Sun: 10AM-4PM EST',
      socialMedia: {
        facebook: 'https://facebook.com/bikehub',
        twitter: 'https://twitter.com/bikehub',
        instagram: 'https://instagram.com/bikehub',
      },
    };
    res.json(support);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
