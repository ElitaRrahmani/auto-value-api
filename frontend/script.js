const API_URL = 'http://localhost:3000';

let authMode = 'signin';

const authModal = document.getElementById('authModal');
const estimateModal = document.getElementById('estimateModal');

const authMessage = document.getElementById('authMessage');
const estimateMessage = document.getElementById('estimateMessage');

const priceBox = document.getElementById('priceBox');
const priceResult = document.getElementById('priceResult');

document.getElementById('openSigninBtn').addEventListener('click', () => {
  openAuthModal('signin');
});

document.getElementById('openSignupBtn').addEventListener('click', () => {
  openAuthModal('signup');
});

document.getElementById('startEstimateBtn').addEventListener('click', () => {
  openAuthModal('signup');
});

document.getElementById('closeAuthBtn').addEventListener('click', (event) => {
  event.preventDefault();
  closeAuthModal();
});

document.getElementById('authSubmitBtn').addEventListener('click', (event) => {
  event.preventDefault();
  submitAuth();
});

document.getElementById('closeEstimateBtn').addEventListener('click', (event) => {
  event.preventDefault();
  closeEstimateModal();
});

document.getElementById('getEstimateBtn').addEventListener('click', (event) => {
  event.preventDefault();
  getEstimate();
});

function openAuthModal(mode) {
  authMode = mode;

  document.getElementById('authTitle').textContent =
    mode === 'signin' ? 'Sign In' : 'Sign Up';

  document.getElementById('emailInput').value = '';
  document.getElementById('passwordInput').value = '';

  authMessage.textContent = '';
  authMessage.className = 'message';

  authModal.classList.add('show');
}

function closeAuthModal() {
  authModal.classList.remove('show');
}

function openEstimateModal() {
  estimateMessage.textContent = '';
  estimateMessage.className = 'message';

  priceBox.classList.add('hidden');
  priceResult.textContent = '€0';

  estimateModal.classList.add('show');
}

function closeEstimateModal() {
  estimateModal.classList.remove('show');
}

function showAuthMessage(text, type) {
  authMessage.textContent = text;
  authMessage.className = `message ${type}`;
}

function showEstimateMessage(text, type) {
  estimateMessage.textContent = text;
  estimateMessage.className = `message ${type}`;
}

async function readResponseJson(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function submitAuth() {
  const email = document.getElementById('emailInput').value.trim();
  const password = document.getElementById('passwordInput').value.trim();

  if (!email || !password) {
    showAuthMessage('Email and password are required.', 'error');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/${authMode}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const data = await readResponseJson(response);

    if (!response.ok) {
      showAuthMessage(data.message || 'Authentication failed.', 'error');
      return;
    }

    closeAuthModal();
    openEstimateModal();
  } catch (error) {
    console.error(error);
    showAuthMessage('Could not connect to backend.', 'error');
  }
}

async function getEstimate() {
  const make = document.getElementById('makeInput').value.trim();
  const model = document.getElementById('modelInput').value.trim();
  const year = document.getElementById('yearInput').value;
  const mileage = document.getElementById('mileageInput').value;
  const lng = document.getElementById('lngInput').value;
  const lat = document.getElementById('latInput').value;

  estimateMessage.textContent = '';
  estimateMessage.className = 'message';
  priceBox.classList.add('hidden');

  if (!make || !model || !year || !mileage || !lng || !lat) {
    showEstimateMessage('Fill in all car fields.', 'error');
    return;
  }

  const params = new URLSearchParams({
    make,
    model,
    year,
    mileage,
    lng,
    lat,
  });

  try {
    const response = await fetch(`${API_URL}/reports?${params.toString()}`, {
      method: 'GET',
      credentials: 'include',
    });

    const data = await readResponseJson(response);

    if (!response.ok) {
      showEstimateMessage(data.message || 'Could not get estimate.', 'error');
      return;
    }

    if (!data.price) {
      showEstimateMessage('No approved reports found for this car.', 'error');
      return;
    }

    const price = Number(data.price).toFixed(0);

    priceResult.textContent = `€${price}`;
    priceBox.classList.remove('hidden');
  } catch (error) {
    console.error(error);
    showEstimateMessage('Could not connect to backend.', 'error');
  }
}
