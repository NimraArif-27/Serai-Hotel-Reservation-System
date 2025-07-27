function loadBookings() {
  fetch("http://localhost:3000/api/bookings")
    .then((response) => response.json())
    .then((data) => {
      const tableBody = document.getElementById("bookings-table-body");
      if (!tableBody) {
        console.error("Element with ID 'bookings-table-body' not found.");
        return;
      }

      tableBody.innerHTML = ""; // Clear previous rows
      let count = 1;

      data.forEach((booking) => {
      
        const checkInDate = new Date(booking.checkin)
          .toISOString()
          .slice(0, 10); // "YYYY-MM-DD"
        const checkoutDate = new Date(booking.checkout)
          .toISOString()
          .slice(0, 10); // "YYYY-MM-DD"

        // Determine status color class
        let statusClass = "bg-gray-100 text-gray-800";
        if (booking.paymentStatus === "confirmed") {
          statusClass = "bg-green-100 text-green-800";
        } else if (booking.paymentStatus === "pending") {
          statusClass = "bg-yellow-100 text-yellow-800";
        } else if (booking.paymentStatus === "cancelled") {
          statusClass = "bg-red-100 text-red-800";
        }

      const row = document.createElement("tr");
row.innerHTML = `
  <td>${count++}</td>
  <td>${booking.name}</td>
  <td>${booking.roomType}</td>
  <td>${checkInDate}</td>
  <td>${checkoutDate}</td>
  <td><span class="px-2 py-1 text-xs rounded-full ${statusClass}">
    ${booking.paymentStatus || "N/A"}
  </span></td>
  <td>
    <button class="text-green-600 hover:text-green-900 mr-3 view-btn" data-id="${booking._id}">
      <i class="fas fa-eye"></i>
    </button>
    <button class="text-yellow-600 hover:text-yellow-900 mr-3 edit-btn" data-id="${booking._id}" onclick='openEditModal(${JSON.stringify(booking)})'>
  <i class="fas fa-edit"></i>
</button>
    <button class="text-red-600 hover:text-red-900 delete-btn" data-id="${booking._id}">
      <i class="fas fa-trash"></i>
    </button>
  </td>
  <td>
  <button 
    onclick="updateBookingPaymentStatus('${booking._id}', 'confirmed', this)" 
    class="w-20 bg-[#4F7942] hover:bg-green-900 text-white text-xs px-2 py-1 rounded font-medium mr-2 transition">
    Approve
  </button>

  <button 
    onclick="updateBookingPaymentStatus('${booking._id}', 'cancelled', this)" 
    class="w-20 bg-[#d14249] hover:bg-red-700 text-white text-xs px-2 py-1 rounded font-medium transition">
    Reject
  </button>
</td>





`;
console.log("Booking Row ID:", booking._id);


tableBody.appendChild(row);

      });
    })
    .catch((error) => {
      console.error("Error loading bookings:", error);
    });
}




// Event delegation for delete button
document.getElementById("bookings-table-body").addEventListener("click", async (e) => {
  const deleteBtn = e.target.closest(".delete-btn");
  if (!deleteBtn) {
    console.log("Clicked element is not delete button.");
    return;
  }

  const bookingId = deleteBtn.getAttribute("data-id");
  console.log("🟡 Booking ID to delete:", bookingId);

  const confirmDelete = confirm("Are you sure you want to delete this booking?");
  if (!confirmDelete) return;

  try {
    const res = await fetch(`http://localhost:3000/api/bookings/${bookingId}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      alert('✅ Booking deleted successfully!');
      loadBookings();
    } else {
      const err = await res.json();
      console.error("🔴 Backend responded with error:", err);
      alert(`Failed to delete booking: ${err.message}`);
    }
  } catch (error) {
    console.error('❌ Fetch error during delete:', error);
    alert('Error deleting booking');
  }
});


// View Booking Details Modal
document.getElementById("bookings-table-body").addEventListener("click", async (e) => {
  const viewBtn = e.target.closest(".view-btn");
  if (!viewBtn) return;

  const bookingId = viewBtn.getAttribute("data-id");

  try {
    const res = await fetch(`http://localhost:3000/api/bookings/${bookingId}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    const booking = await res.json();

    console.log("Booking data received:", booking);

    // Fill modal with booking details
    document.getElementById("view-name").textContent = booking.name || "-";
    document.getElementById("view-phone").textContent = booking.phone || "-";
    document.getElementById("view-room-type").textContent = booking.roomType || "-";
    document.getElementById("view-room-count").textContent = booking.roomCount || "-";
    document.getElementById("view-price-per-night").textContent = `$${booking.pricePerNight}` || "-";

    // Format check-in and check-out
    const checkin = new Date(booking.checkin);
    const checkout = new Date(booking.checkout);
    document.getElementById("view-checkin").textContent = checkin.toISOString().split('T')[0];
    document.getElementById("view-checkout").textContent = checkout.toISOString().split('T')[0];

    // Duration and total cost
    document.getElementById("view-duration").textContent = booking.stayDays ? `${booking.stayDays} night(s)` : "-";
    document.getElementById("view-total-cost").textContent = `$${booking.totalCost}` || "-";

    // Paid amount
    const paid = booking.paidAmount || 0;
    document.getElementById("view-paid-amount").textContent = `$${paid}`;

    // Booking date and time
    const createdAt = new Date(booking.createdAt);
    document.getElementById("view-booking-date").textContent = createdAt.toISOString().split('T')[0];
    document.getElementById("view-booking-time").textContent = createdAt.toTimeString().split(' ')[0];

    // Payment status
    document.getElementById("view-status").textContent = booking.paymentStatus || "Pending";


    // Show the modal
    document.getElementById("view-modal").classList.remove("hidden");

  } catch (err) {
    console.error("Failed to load booking:", err);
    alert("Error loading booking details");
  }
});

// Close modal
document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "close-view-modal") {
      const modal = document.getElementById("view-modal");
      if (modal) {
        modal.classList.add("hidden");
        console.log("Modal hidden"); // Optional debug
      } else {
        console.error("view-modal not found");
      }
    }
  });


//edit bookin details
document.addEventListener("DOMContentLoaded", () => {
  fetchBookings();

  const editForm = document.getElementById("edit-booking-form");
  const checkinInput = document.getElementById("edit-checkin");
  const checkoutInput = document.getElementById("edit-checkout");
  const priceInput = document.getElementById("edit-price-per-night");
  const roomCountInput = document.getElementById("edit-room-count");

  // Only checkout and room count should trigger recalculation
  [checkinInput, checkoutInput, roomCountInput].forEach((input) => {
  input.addEventListener("input", calculateEditCostAndDuration);
});


  editForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("edit-id").value;

    const updatedBooking = {
      name: document.getElementById("edit-name").value,
      phone: document.getElementById("edit-phone").value,
      roomType: document.getElementById("edit-room-type").value,
      roomCount: parseInt(roomCountInput.value),
      pricePerNight: parseFloat(priceInput.value),
      checkin: checkinInput.value,
      checkout: checkoutInput.value,
      paidAmount: parseFloat(document.getElementById("edit-paid-amount").value),
      paymentStatus: document.getElementById("edit-status").value,
      stayDays: parseInt(document.getElementById("edit-duration").value),

    };

    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedBooking),
      });
      if (!res.ok) throw new Error("Failed to update booking");

      closeEditModal();
      fetchBookings();
      
      loadBookings();
    } catch (err) {
      console.error(err);
    }
  });
});

function openEditModal(booking) {
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("edit-modal").classList.remove("hidden");

  // Set values from booking
  document.getElementById("edit-id").value = booking._id;
  document.getElementById("edit-name").value = booking.name;
  document.getElementById("edit-phone").value = booking.phone;
  document.getElementById("edit-room-type").value = booking.roomType;
  document.getElementById("edit-room-count").value = booking.roomCount;
  document.getElementById("edit-price-per-night").value = booking.pricePerNight;
  document.getElementById("edit-paid-amount").value = booking.paidAmount || 0;
  document.getElementById("edit-status").value = booking.paymentStatus || "pending";
  document.getElementById("edit-duration").value = booking.stayDays || 0;


  // Convert check-in/out dates to yyyy-mm-dd (for date input fields)
  const checkInDate = new Date(booking.checkin);
  const checkOutDate = new Date(booking.checkout);

  document.getElementById("edit-checkin").value = checkInDate.toISOString().split("T")[0];
  document.getElementById("edit-checkout").value = checkOutDate.toISOString().split("T")[0];

  // Set minimum dates
  document.getElementById("edit-checkout").min = today;

  // Call to calculate and display duration and total cost
  calculateEditCostAndDuration();
}


function closeEditModal() {
  document.getElementById("edit-modal").classList.add("hidden");
}

function calculateEditCostAndDuration() {
  const checkInDate = new Date(document.getElementById("edit-checkin").value);
  const checkOutDate = new Date(document.getElementById("edit-checkout").value);
  const price = parseFloat(document.getElementById("edit-price-per-night").value) || 0;
  const roomCount = parseInt(document.getElementById("edit-room-count").value) || 1;

  if (!isNaN(checkInDate.getTime()) && !isNaN(checkOutDate.getTime()) && checkOutDate > checkInDate) {
    const duration = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    const total = duration * price * roomCount;

    document.getElementById("edit-duration").value = duration;
    document.getElementById("edit-total-cost").value = total.toFixed(2);
  } else {
    document.getElementById("edit-duration").value = 0;
    document.getElementById("edit-total-cost").value = 0;
  }
}

async function fetchBookings() {
  try {
    const res = await fetch("/bookings");
    const bookings = await res.json();
    renderBookings(bookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
  }
}

function renderBookings(bookings) {
  const tableBody = document.getElementById("booking-table-body");
  tableBody.innerHTML = "";

  bookings.forEach((booking) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td class="border px-4 py-2">${booking.name}</td>
      <td class="border px-4 py-2">${booking.phone}</td>
      <td class="border px-4 py-2">${booking.roomType}</td>
      <td class="border px-4 py-2">${booking.checkin}</td>
      <td class="border px-4 py-2">${booking.checkout}</td>
      <td class="border px-4 py-2">${booking.paymentStatus}</td>
      <td class="border px-4 py-2">
        <button class="text-yellow-600 hover:text-yellow-900 mr-3" onclick='openEditModal(${JSON.stringify(
          booking
        )})'>
          <i class="fas fa-edit"></i>
        </button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

function updateBookingPaymentStatus(bookingId, newStatus) {
  fetch(`/api/bookings/${bookingId}/payment-status`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ paymentStatus: newStatus }),
  })
    .then((res) => {
      if (!res.ok) throw new Error("Failed to update booking");
      return res.json();
    })
    .then((data) => {
      console.log("Updated payment status:", data);
      loadBookings(); // ✅ Refresh the bookings table
      loadRooms();
    })
    .catch((err) => {
      console.error("Error updating payment status:", err);
    });
}

