let currentSlide = 0;
const slides = document.querySelectorAll('.hero-slideshow .slide');

function showNextSlide() {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
}

setInterval(showNextSlide, 4000);

function openLightbox(src) {
    document.getElementById('lightbox-img').src = src;
    document.getElementById('lightbox').style.display = 'flex';
}

function closeLightbox() {
    document.getElementById('lightbox').style.display = 'none';
}

const adminToggle = document.getElementById('adminToggle');
const adminSidebar = document.getElementById('adminSidebar');
const closeSidebar = document.getElementById('closeSidebar');

const loginForm = document.getElementById('loginForm');

adminToggle.addEventListener('click', () => {
    adminSidebar.classList.add('active');
    loginForm.classList.remove('hidden');
});

closeSidebar.addEventListener('click', () => {
    adminSidebar.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (!adminSidebar.contains(e.target) && e.target !== adminToggle) {
        adminSidebar.classList.remove('active');
    }
});

// ====== LOGIN FORM VALIDATION + ADMIN CHECK ======
loginForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail');
    const password = document.getElementById('loginPassword');
    const emailError = document.getElementById('loginEmailError');
    const passwordError = document.getElementById('loginPasswordError');
    const accessError = document.getElementById('accessError'); // ✅ NEW

    let valid = true;

    emailError.textContent = '';
    passwordError.textContent = '';
    accessError.textContent = '';

    const validEmail = "admin@serai.com";
    const validPassword = "admin123";

    if (email.value.trim() === '') {
        emailError.textContent = 'Email is required.';
        valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email.value)) {
        emailError.textContent = 'Enter a valid email address.';
        valid = false;
    }

    if (password.value.trim() === '') {
        passwordError.textContent = 'Password is required.';
        valid = false;
    } else if (password.value.length < 6) {
        passwordError.textContent = 'Password must be at least 6 characters.';
        valid = false;
    }

    if (valid) {
        if (email.value === validEmail && password.value === validPassword) {
            loginForm.reset();
            window.open("admin-dashboard.html", "_blank");
            location.reload(); 
        } else {
            accessError.textContent = "You are restricted from accessing the admin dashboard.";
        }
    }
});

// Clear error message when input is focused
document.querySelectorAll('input').forEach(input => {
    input.addEventListener('focus', () => {
        const errorSpanId = input.id + 'Error';
        const errorSpan = document.getElementById(errorSpanId);
        if (errorSpan) {
            errorSpan.textContent = '';
        }

        const accessError = document.getElementById('accessError');
        if (accessError) {
            accessError.textContent = '';
        }
    });
});



//section4 slider
 let currentIndex = 0;
const visibleRooms = 3;
const roomWidth = 340; // 320 + 20 margin
const slider = document.getElementById('room-slider');
const rooms = document.querySelectorAll('.room');

// Clone first and last visibleRooms elements
for (let i = 0; i < visibleRooms; i++) {
  const cloneFirst = rooms[i].cloneNode(true);
  const cloneLast = rooms[rooms.length - 1 - i].cloneNode(true);
  slider.appendChild(cloneFirst);
  slider.insertBefore(cloneLast, slider.firstChild);
}

const totalItems = document.querySelectorAll('.room').length;
const startIndex = visibleRooms;
currentIndex = startIndex;

// Set initial position
slider.style.transform = `translateX(-${roomWidth * currentIndex}px)`;

function slideRooms(direction) {
  currentIndex += direction;
  slider.style.transition = 'transform 0.5s ease-in-out';
  slider.style.transform = `translateX(-${roomWidth * currentIndex}px)`;

  slider.addEventListener('transitionend', handleLoop, { once: true });
}

function handleLoop() {
  const actualItems = totalItems - visibleRooms * 2;

  if (currentIndex >= actualItems + visibleRooms) {
    currentIndex = visibleRooms;
    slider.style.transition = 'none';
    slider.style.transform = `translateX(-${roomWidth * currentIndex}px)`;
  }

  if (currentIndex < visibleRooms) {
    currentIndex = actualItems + visibleRooms - 1;
    slider.style.transition = 'none';
    slider.style.transform = `translateX(-${roomWidth * currentIndex}px)`;
  }
}


