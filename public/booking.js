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
    <button class="text-green-600 hover:text-[#012305] mr-3 view-btn" data-id="${booking._id}">
      <i class="fas fa-eye"></i>
    </button>
    <button class="text-yellow-600 hover:text-yellow-900 mr-3 edit-btn" data-id="${booking._id}">
      <i class="fas fa-edit"></i>
    </button>
    <button class="text-red-600 hover:text-red-900 delete-btn" data-id="${booking._id}">
      <i class="fas fa-trash"></i>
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
    document.getElementById("view-status").textContent = booking.paymentDetails?.paymentStatus || "Pending";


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



