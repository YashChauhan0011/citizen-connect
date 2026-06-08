const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const Staff = require('../models/Staff');
const User = require('../models/User');

// Helper to generate tracking ID
function generateTrackingId() {
  return 'C' + Math.floor(10000 + Math.random() * 90000);
}

// Helper to extract user ID from dummy token
function getUserIdFromToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.includes('citizen_dummy_token_')) {
    return authHeader.split('citizen_dummy_token_')[1];
  }
  return null;
}

// 1. Citizen Auth (Sign Up)
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create new user
    const newUser = new User({ name, email, password });
    await newUser.save();
    
    res.json({ success: true, message: 'Registration Successful', token: 'citizen_dummy_token_' + newUser._id });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// 2. Citizen Auth (Login)
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email and verify password
    const user = await User.findOne({ email, password });
    if (user) {
      res.json({ success: true, message: 'Login Successful', token: 'citizen_dummy_token_' + user._id });
    } else {
      res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// 2. Staff Auth
router.post('/auth/staff', async (req, res) => {
  const { username, password } = req.body;
  
  // Seed a default admin if none exists
  const count = await Staff.countDocuments();
  if (count === 0) {
    await Staff.create({ username: 'admin', password: 'password123' });
  }

  const staff = await Staff.findOne({ username, password });
  if (staff) {
    res.json({ success: true, message: 'Login successful', token: 'staff_dummy_token' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// 3. Create Complaint
router.post('/complaints', async (req, res) => {
  try {
    const { name, contact, type, location, description } = req.body;
    
    const trackingId = generateTrackingId();
    const userId = getUserIdFromToken(req);
    
    const newComplaint = new Complaint({
      trackingId,
      userId,
      name,
      contact,
      type,
      location,
      description
    });
    
    await newComplaint.save();
    res.status(201).json({ success: true, trackingId, message: 'Complaint registered successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error while creating complaint' });
  }
});

// 4. Get specific complaint by Tracking ID
router.get('/complaints/:trackingId', async (req, res) => {
  try {
    const complaint = await Complaint.findOne({ trackingId: req.params.trackingId });
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    res.json({ success: true, data: complaint });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 5. Get all complaints (Staff Dashboard)
router.get('/complaints', async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json({ success: true, data: complaints });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 6. Update complaint status
router.put('/complaints/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'In Progress', 'Resolved'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }
    
    res.json({ success: true, data: complaint });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 7. Get User Profile and their complaints
router.get('/user/profile', async (req, res) => {
  try {
    const userId = getUserIdFromToken(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userComplaints = await Complaint.find({ userId }).sort({ createdAt: -1 });
    
    res.json({ success: true, user, complaints: userComplaints });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
