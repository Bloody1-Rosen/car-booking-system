document.addEventListener("DOMContentLoaded", () => {
  // Connect to Socket.io server
  try {
    const socket = io();
    
    // Listen for real-time availability updates
    socket.on('availabilityUpdate', (availability) => {
      updateAvailabilityDisplay(availability);
    });
  } catch (error) {
    console.warn('Socket.io not available:', error);
  }

  // Fetch data from API and display it
  fetch('https://jsonplaceholder.typicode.com/posts/1')
    .then(response => response.json())
    .then(data => {
      const apiContent = document.getElementById('api-content');
      if (apiContent) apiContent.innerHTML = `Title: ${data.title}<br>Description: ${data.body}`;
    })
    .catch(error => {
      const apiContent = document.getElementById('api-content');
      if (apiContent) apiContent.innerHTML = 'Error loading API data';
      console.error('API Error:', error);
    });

  // Load and display favourites on page load
  loadFavourites();

  // Display receipt on payment page if available
  const receiptDiv = document.getElementById('receipt');
  if (receiptDiv) {
    const summary = localStorage.getItem('bookingSummary');
    if (summary) {
      receiptDiv.innerHTML = generateReceiptFromSummary(summary);
    }
  }

  // Display amount paid on payment page if available
  const amountPaidSpan = document.getElementById('amountPaid');
  if (amountPaidSpan) {
    const total = localStorage.getItem('bookingTotal');
    if (total) {
      amountPaidSpan.textContent = total + '.00';
    }
  }

  // Add event listeners to add-favourite buttons
  const addFavouriteButtons = document.querySelectorAll('.add-favourite');
  addFavouriteButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const carName = e.target.getAttribute('data-car');
      addToFavourites(carName);
      loadFavourites(); // Refresh the favourites list
    });
  });

  const form = document.getElementById("bookingForm");
  if(form){
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("name").value;
      const email = document.getElementById("email").value;
      const phone = document.getElementById("phone").value;
      const carType = document.getElementById("car").value;
      const days = parseInt(document.getElementById("days").value);
      if (!name || !email || !phone || !carType || !days) {
        alert("Please fill in all required fields.");
        return;
      }
      const pricePerDay = getPrice(carType);
      const total = pricePerDay * days;
      showCheckoutSummary(name, email, phone, carType, days, pricePerDay, total);
    });
  }

  // Get the proceed to checkout button
  const proceedToCheckoutBtn = document.getElementById("proceedToCheckout");
  if(proceedToCheckoutBtn){
    proceedToCheckoutBtn.addEventListener("click", () => {
      document.getElementById("checkoutSummary").style.display = "none";
      document.getElementById("checkoutForm").style.display = "block";
    });
  }

  // Get the payment form
  const paymentForm = document.getElementById("paymentForm");
  if(paymentForm){
    paymentForm.addEventListener("submit", e => {
      e.preventDefault();
      // Store booking summary in localStorage
      const summary = document.getElementById("summaryDetails").innerHTML;
      localStorage.setItem('bookingSummary', summary);
      // Redirect to payment confirmation page
      window.location.href = "payment.html";
    });
  }

  const editBookingBtn = document.getElementById("editBooking");
  if(editBookingBtn){
    editBookingBtn.addEventListener("click", () => {
      document.getElementById("checkoutSummary").style.display = "none";
      document.getElementById("bookingForm").style.display = "block";
      document.getElementById("result").innerHTML = "";
    });
  }

  // Check if a car was selected from cars.html and pre-fill it
  const selectedCar = sessionStorage.getItem('selectedCar');
  if (selectedCar) {
    const carSelect = document.getElementById('car');
    if (carSelect) {
      // Wait a moment for the dropdown to be populated by loadCarsFromAPI
      setTimeout(() => {
        carSelect.value = selectedCar;
        sessionStorage.removeItem('selectedCar'); // Clear the stored value
      }, 500);
    }
  }

  // Display selected car on home page
  displaySelectedCarOnHome();

  // Populate home page car dropdown
  populateHomeCarDropdown();

  // Populate booking page car dropdown
  populateBookingCarDropdown();

  // Handle home page booking button
  const homeBookButton = document.getElementById('home-book-button');
  if (homeBookButton) {
    homeBookButton.addEventListener('click', (e) => {
      const carSelect = document.getElementById('home-car-select');
      if (carSelect && carSelect.value) {
        sessionStorage.setItem('selectedCar', carSelect.value);
      } else {
        e.preventDefault();
        alert('Please select a car first!');
      }
    });
  }
});

function getPrice(carType) {
  const prices = {
    "Compact": 25,
    "Economy Sedan": 30,
    "SUV": 50,
    "Luxury Sedan": 80,
    "Van": 60,
    "Sports Car": 100
  };
  return prices[carType] || 0;
}

function showCheckoutSummary(name, email, phone, carType, days, pricePerDay, total) {
  const date = new Date().toLocaleDateString();
  const summary = `
    <strong>Date:</strong> ${date}<br>
    <strong>Name:</strong> ${name}<br>
    <strong>Email:</strong> ${email}<br>
    <strong>Phone:</strong> ${phone}<br>
    <strong>Car Type:</strong> ${carType}<br>
    <strong>Days:</strong> ${days}<br>
    <strong>Price per Day:</strong> £${pricePerDay}<br>
    <strong>Total:</strong> £${total}
  `;
  document.getElementById("summaryDetails").innerHTML = summary;
  document.getElementById("checkoutSummary").style.display = "block";
  document.getElementById("bookingForm").style.display = "none";
  localStorage.setItem('bookingTotal', total);
}

function generateReceiptFromSummary(summary) {
  return `
    <h3>Booking Receipt</h3>
    <p>${summary.replace(/<br>/g, '</p><p>')}</p>
    <p>Thank you for choosing EasyCar Hire!</p>
  `;
}

// Favourites functionality
function addToFavourites(carName) {
  let favourites = JSON.parse(localStorage.getItem('favourites')) || [];
  if (!favourites.includes(carName)) {
    favourites.push(carName);
    localStorage.setItem('favourites', JSON.stringify(favourites));
    alert(`${carName} added to favourites!`);
  } else {
    alert(`${carName} is already in favourites!`);
  }
}

function loadFavourites() {
  const favourites = JSON.parse(localStorage.getItem('favourites')) || [];
  const favouritesList = document.getElementById('favourites-list');
  if (!favouritesList) return; // No favourites UI on this page
  favouritesList.innerHTML = '';
  if (favourites.length === 0) {
    favouritesList.innerHTML = '<p>No favourites added yet.</p>';
  } else {
    favourites.forEach(car => {
      const carCard = document.createElement('div');
      carCard.className = 'card';
      carCard.innerHTML = `
        <h3>${car}</h3>
        <p>Favourite car</p>
        <button onclick="removeFromFavourites('${car}')">Remove from Favourites</button>
      `;
      favouritesList.appendChild(carCard);
    });
  }
}

function removeFromFavourites(carName) {
  let favourites = JSON.parse(localStorage.getItem('favourites')) || [];
  favourites = favourites.filter(car => car !== carName);
  localStorage.setItem('favourites', JSON.stringify(favourites));
  loadFavourites(); // Refresh the list
}

// Function to update availability display in real-time
function updateAvailabilityDisplay(availability) {
  // Update on cars.html page
  Object.keys(availability).forEach(carType => {
    const availabilityElement = document.getElementById(`${carType.toLowerCase().replace(' ', '-')}-availability`);
    if (availabilityElement) {
      availabilityElement.textContent = `Available: ${availability[carType]}`;
    }
  });

  // Update on index.html featured cars section
  const featuredCars = document.querySelectorAll('.featured-cars .card');
  featuredCars.forEach(card => {
    const h3 = card.querySelector('h3');
    if (h3) {
      const carType = h3.textContent;
      const availabilityCount = availability[carType];
      if (availabilityCount !== undefined) {
        let availabilityDiv = card.querySelector('.availability');
        if (!availabilityDiv) {
          availabilityDiv = document.createElement('p');
          availabilityDiv.className = 'availability';
          card.appendChild(availabilityDiv);
        }
        availabilityDiv.textContent = `Available: ${availabilityCount}`;
        availabilityDiv.style.color = availabilityCount > 0 ? 'green' : 'red';
      }
    }
  });
}

// Load cars from free API
async function loadCarsFromAPI() {
  const carGridApi = document.getElementById('car-grid-api');
  const loadingSpinner = document.getElementById('loading-spinner');
  
  if (!carGridApi) return; // Not on cars.html page

  try {
    // Car data with descriptions and pricing
    const cars = [
      {
        id: 1,
        name: 'Toyota Corolla',
        category: 'Compact',
        price: 25,
        fuel: 'Petrol',
        transmission: 'Manual',
        seats: 4,
        image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=300&fit=crop'
      },
      {
        id: 2,
        name: 'Honda Civic',
        category: 'Economy Sedan',
        price: 30,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        image: 'https://images.unsplash.com/photo-1590362891990-f8dda328c1d2?w=400&h=300&fit=crop'
      },
      {
        id: 3,
        name: 'Toyota RAV4',
        category: 'SUV',
        price: 50,
        fuel: 'Diesel',
        transmission: 'Automatic',
        seats: 7,
        image: 'https://images.unsplash.com/photo-1605559424843-9e4c3dec3371?w=400&h=300&fit=crop'
      },
      {
        id: 4,
        name: 'BMW 3 Series',
        category: 'Luxury Sedan',
        price: 80,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        image: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=400&h=300&fit=crop'
      },
      {
        id: 5,
        name: 'Mercedes Sprinter',
        category: 'Van',
        price: 60,
        fuel: 'Diesel',
        transmission: 'Manual',
        seats: 9,
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop'
      },
      {
        id: 6,
        name: 'Lamborghini Huracán',
        category: 'Sports Car',
        price: 150,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 2,
        image: 'https://images.unsplash.com/photo-1541282441f6b1f5f95e2cd3b2e5e7c9?w=400&h=300&fit=crop'
      }
    ];

    // Clear loading spinner
    if (loadingSpinner) loadingSpinner.style.display = 'none';

    // Display cars in grid
    carGridApi.innerHTML = '';
    cars.forEach(car => {
      const carCard = document.createElement('div');
      carCard.className = 'card';
      carCard.innerHTML = `
        <img src="${car.image}" alt="${car.name}" style="width:100%; height:200px; object-fit:cover; border-radius: 5px;">
        <h3>${car.name}</h3>
        <p style="font-weight: bold; color: #e74c3c;">£${car.price}/day</p>
        <p><small>Fuel: ${car.fuel} | Transmission: ${car.transmission} | Seats: ${car.seats}</small></p>
        <p style="font-size: 0.9em; color: #555;">${car.category}</p>
        <button onclick="selectCarAndNavigate('${car.category}')" style="background: #3498db; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">
          Select Car
        </button>
      `;
      carGridApi.appendChild(carCard);
    });

    // Also populate the booking form dropdown
    populateCarDropdown(cars);
  } catch (error) {
    console.error('Error loading cars:', error);
    if (loadingSpinner) {
      loadingSpinner.innerHTML = '<p style="color: #e74c3c;">Error loading cars. Please try again later.</p>';
    }
  }
}

// Populate car dropdown in booking form
function populateCarDropdown(cars) {
  const carSelect = document.getElementById('car');
  if (!carSelect) return; // Not on booking page

  carSelect.innerHTML = '<option value="">-- Choose a car --</option>';
  cars.forEach(car => {
    const option = document.createElement('option');
    option.value = car.category;
    option.textContent = `${car.name} - ${car.category} (£${car.price}/day)`;
    carSelect.appendChild(option);
  });
}

// Populate home page car dropdown
function populateHomeCarDropdown() {
  const homeCarSelect = document.getElementById('home-car-select');
  if (!homeCarSelect) return; // Not on home page

  const cars = [
    {
      id: 1,
      name: 'Toyota Corolla',
      category: 'Compact',
      price: 25,
      fuel: 'Petrol',
      transmission: 'Manual',
      seats: 4,
      image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=300&fit=crop'
    },
    {
      id: 2,
      name: 'Honda Civic',
      category: 'Economy Sedan',
      price: 30,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      image: 'https://images.unsplash.com/photo-1590362891990-f8dda328c1d2?w=400&h=300&fit=crop'
    },
    {
      id: 3,
      name: 'Toyota RAV4',
      category: 'SUV',
      price: 50,
      fuel: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      image: 'https://images.unsplash.com/photo-1605559424843-9e4c3dec3371?w=400&h=300&fit=crop'
    },
    {
      id: 4,
      name: 'BMW 3 Series',
      category: 'Luxury Sedan',
      price: 80,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      image: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=400&h=300&fit=crop'
    },
    {
      id: 5,
      name: 'Mercedes Sprinter',
      category: 'Van',
      price: 60,
      fuel: 'Diesel',
      transmission: 'Manual',
      seats: 9,
      image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop'
    },
    {
      id: 6,
      name: 'Lamborghini Huracán',
      category: 'Sports Car',
      price: 150,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 2,
      image: 'https://images.unsplash.com/photo-1541282441f6b1f5f95e2cd3b2e5e7c9?w=400&h=300&fit=crop'
    }
  ];

  homeCarSelect.innerHTML = '<option value="">-- Choose a car --</option>';
  cars.forEach(car => {
    const option = document.createElement('option');
    option.value = car.category;
    option.textContent = `${car.name} - ${car.category} (£${car.price}/day)`;
    homeCarSelect.appendChild(option);
  });
}

// Populate booking form car dropdown with all car details
function populateBookingCarDropdown() {
  const carSelect = document.getElementById('car');
  if (!carSelect) return; // Not on booking page

  const cars = [
    {
      id: 1,
      name: 'Toyota Corolla',
      category: 'Compact',
      price: 25,
      fuel: 'Petrol',
      transmission: 'Manual',
      seats: 4,
      image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=300&fit=crop'
    },
    {
      id: 2,
      name: 'Honda Civic',
      category: 'Economy Sedan',
      price: 30,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      image: 'https://images.unsplash.com/photo-1590362891990-f8dda328c1d2?w=400&h=300&fit=crop'
    },
    {
      id: 3,
      name: 'Toyota RAV4',
      category: 'SUV',
      price: 50,
      fuel: 'Diesel',
      transmission: 'Automatic',
      seats: 7,
      image: 'https://images.unsplash.com/photo-1605559424843-9e4c3dec3371?w=400&h=300&fit=crop'
    },
    {
      id: 4,
      name: 'BMW 3 Series',
      category: 'Luxury Sedan',
      price: 80,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 5,
      image: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=400&h=300&fit=crop'
    },
    {
      id: 5,
      name: 'Mercedes Sprinter',
      category: 'Van',
      price: 60,
      fuel: 'Diesel',
      transmission: 'Manual',
      seats: 9,
      image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop'
    },
    {
      id: 6,
      name: 'Lamborghini Huracán',
      category: 'Sports Car',
      price: 150,
      fuel: 'Petrol',
      transmission: 'Automatic',
      seats: 2,
      image: 'https://images.unsplash.com/photo-1541282441f6b1f5f95e2cd3b2e5e7c9?w=400&h=300&fit=crop'
    }
  ];

  carSelect.innerHTML = '<option value="">-- Choose a car --</option>';
  cars.forEach(car => {
    const option = document.createElement('option');
    option.value = car.category;
    option.textContent = `${car.name} - ${car.category} (£${car.price}/day)`;
    carSelect.appendChild(option);
  });
}

// Select car from cars.html and navigate to booking page
function selectCarAndNavigate(category) {
  // Store selected car category in sessionStorage
  sessionStorage.setItem('selectedCar', category);
  // Navigate to booking page
  window.location.href = 'book.html';
}

// Display selected car on home page
function displaySelectedCarOnHome() {
  const selectedCarSection = document.getElementById('selected-car-section');
  const selectedCarDisplay = document.getElementById('selected-car-display');
  
  if (!selectedCarSection || !selectedCarDisplay) return; // Not on home page

  const selectedCar = sessionStorage.getItem('selectedCar');
  
  if (selectedCar) {
    // Get car data
    const cars = [
      {
        id: 1,
        name: 'Toyota Corolla',
        category: 'Compact',
        price: 25,
        fuel: 'Petrol',
        transmission: 'Manual',
        seats: 4,
        image: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=300&fit=crop'
      },
      {
        id: 2,
        name: 'Honda Civic',
        category: 'Economy Sedan',
        price: 30,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        image: 'https://images.unsplash.com/photo-1590362891990-f8dda328c1d2?w=400&h=300&fit=crop'
      },
      {
        id: 3,
        name: 'Toyota RAV4',
        category: 'SUV',
        price: 50,
        fuel: 'Diesel',
        transmission: 'Automatic',
        seats: 7,
        image: 'https://images.unsplash.com/photo-1605559424843-9e4c3dec3371?w=400&h=300&fit=crop'
      },
      {
        id: 4,
        name: 'BMW 3 Series',
        category: 'Luxury Sedan',
        price: 80,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 5,
        image: 'https://images.unsplash.com/photo-1567818735868-e71b99932e29?w=400&h=300&fit=crop'
      },
      {
        id: 5,
        name: 'Mercedes Sprinter',
        category: 'Van',
        price: 60,
        fuel: 'Diesel',
        transmission: 'Manual',
        seats: 9,
        image: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop'
      },
      {
        id: 6,
        name: 'Lamborghini Huracán',
        category: 'Sports Car',
        price: 150,
        fuel: 'Petrol',
        transmission: 'Automatic',
        seats: 2,
        image: 'https://images.unsplash.com/photo-1541282441f6b1f5f95e2cd3b2e5e7c9?w=400&h=300&fit=crop'
      }
    ];

    // Find the selected car
    const car = cars.find(c => c.category === selectedCar);
    
    if (car) {
      selectedCarDisplay.innerHTML = `
        <img src="${car.image}" alt="${car.name}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 15px;">
        <h3>${car.name}</h3>
        <p><strong>Category:</strong> ${car.category}</p>
        <p><strong>Price:</strong> £${car.price}/day</p>
        <p style="font-size: 0.9em; color: #555;">
          <i class="fas fa-gas-pump"></i> ${car.fuel} | 
          <i class="fas fa-cogs"></i> ${car.transmission} | 
          <i class="fas fa-users"></i> ${car.seats} Seats
        </p>
      `;
      selectedCarSection.style.display = 'block';
    }
  }
}

