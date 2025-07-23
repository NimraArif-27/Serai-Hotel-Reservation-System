const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Room = require('../models/Room');


// POST /api/bookings
router.post('/', async (req, res) => {
  try {
    
    const {
      roomType, checkin, checkout,
      name, phone,
      pricePerNight, roomCount, stayDays, totalCost,
      paymentMethod, paymentDetails, paidAmount
    } = req.body;

    const booking = new Booking({
      roomType,
      pricePerNight,
      checkin,
      checkout,
      roomCount,
      stayDays,
      totalCost,
      name,
      phone,
      paymentMethod,
      paymentDetails,
      paidAmount,
      paymentStatus: 'pending'
    });

    await booking.save();
    res.status(200).json({ message: 'Reservation sent for approval!' });

  } catch (err) {
    console.error('Error saving booking:', err);
    res.status(500).json({ message: 'Server error while saving booking' });
  }
});

// ✅ GET: Fetch all booking
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find({});
    res.status(200).json(bookings); // returns empty array if no bookings
  } catch (err) {
    console.error('Error fetching bookings:', err);
    res.status(500).json({ message: 'Server error while fetching bookings' });
  }
});
// Get count of bookings created today
router.get('/count/today', async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const todaysBookings = await Booking.find({
      createdAt: { $gte: start, $lte: end }
    });

    res.json({ count: todaysBookings.length });
  } catch (err) {
    console.error('Error counting today’s bookings:', err);
    res.status(500).json({ error: 'Failed to count today’s bookings' });
  }
});
// GET today's revenue from confirmed bookings
router.get('/revenue/today', async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const todaysConfirmedBookings = await Booking.find({
      createdAt: { $gte: start, $lte: end },
      paymentStatus: 'confirmed'
    });

    const totalRevenue = todaysConfirmedBookings.reduce((sum, booking) => {
      return sum + (booking.totalCost || 0);
    }, 0);

    res.json({ revenue: totalRevenue });
  } catch (err) {
    console.error('Error fetching today’s revenue:', err);
    res.status(500).json({ error: 'Failed to fetch revenue' });
  }
});

// GET bookings by room type
router.get('/api/bookings/by-room-type', async (req, res) => {
  const { type } = req.query;
  try {
    const bookings = await Booking.find({ roomType: type }).sort({ checkin: 1 });
    res.json(bookings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
});



// Get a single booking by ID
// routes/booking.js
router.get('/:id', async (req, res) => {
  console.log("🧪 Incoming request for booking ID:", req.params.id);
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      console.log("❌ Booking not found in DB.");
      return res.status(404).json({ message: 'Booking not found' });
    }
    console.log("✅ Booking found:", booking._id);
    res.json(booking);
  } catch (err) {
    console.error('❌ Server error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// PUT /api/bookings/:id - update booking
router.put('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Merge existing data with updated fields
    const updatedData = {
      ...booking.toObject(), // get existing values
      ...req.body,           // overwrite with new values
      paymentDetails: {
        ...booking.paymentDetails,
        ...req.body.paymentDetails
      }
    };

    const updatedBooking = await Booking.findByIdAndUpdate(
      req.params.id,
      { $set: updatedData },
      { new: true }
    );

    res.json(updatedBooking);
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ error: 'Error updating booking' });
  }
});




// DELETE a booking by ID
router.delete('/:id', async (req, res) => {
  console.log("🟢 DELETE /api/bookings/" + req.params.id); // ← ADD THIS
  try {
    const bookingId = req.params.id;
    const deletedBooking = await Booking.findByIdAndDelete(bookingId);
    if (!deletedBooking) {
      console.log("❌ Booking not found in DB.");
      return res.status(404).json({ message: 'Booking not found' });
    }
    console.log("✅ Booking deleted from DB:", deletedBooking._id);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('❌ Delete error in route:', error);
    res.status(500).json({ message: 'Server error during deletion' });
  }
});

// PUT /api/bookings/:id/payment-status - update only paymentStatus field
router.put('/:id/payment-status', async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const { id } = req.params;

    if (!paymentStatus) {
      return res.status(400).json({ message: 'Missing paymentStatus in request' });
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      { paymentStatus },
      { new: true }
    );

    if (!updatedBooking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    res.status(200).json({
      message: 'Payment status updated successfully',
      booking: updatedBooking
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ message: 'Server error while updating paymentStatus' });
  }
});
// PUT: /api/bookings/:id/payment-status
// router.put('/:id/payment-status', async (req, res) => {
//   try {
//     const { paymentStatus } = req.body;
//     const { id } = req.params;

//     if (!paymentStatus) {
//       return res.status(400).json({ message: 'Missing paymentStatus in request' });
//     }

//     // 1. Update the booking's paymentStatus
//     const updatedBooking = await Booking.findByIdAndUpdate(
//       id,
//       { 'paymentDetails.paymentStatus': paymentStatus },
//       { new: true }
//     );

//     if (!updatedBooking) {
//       return res.status(404).json({ message: 'Booking not found' });
//     }

//     // 2. If booking is confirmed, update room statuses
//     if (paymentStatus === 'confirmed') {
//       const roomType = updatedBooking.roomType; // e.g., "Deluxe Room"
//       const roomCount = updatedBooking.roomCount; // e.g., 2

//       // ✅ Find available rooms of that type
//       const availableRooms = await Room.find({
//         type: roomType.toLowerCase(),
//         status: 'available'
//       }).limit(roomCount);

//       if (availableRooms.length < roomCount) {
//         return res.status(400).json({
//           message: `Only ${availableRooms.length} rooms available of type "${roomType}"`
//         });
//       }

//       const roomIdsToUpdate = availableRooms.map((room) => room._id);

//       // ✅ Update only those specific rooms
//       await Room.updateMany(
//         { _id: { $in: roomIdsToUpdate } },
//         { $set: { status: 'booked' } }
//       );

//       console.log(`✅ ${roomIdsToUpdate.length} rooms marked as booked`);
//     }

//     res.status(200).json({
//       message: 'Payment status updated and rooms booked (if confirmed)',
//       booking: updatedBooking
//     });
//   } catch (error) {
//     console.error('❌ Error updating payment status:', error);
//     res.status(500).json({ message: 'Server error while updating paymentStatus' });
//   }
// });





module.exports = router;



