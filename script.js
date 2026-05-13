// Replace with your ESP32 IP address
const ESP32_IP = '10.44.11.221'; // change to your ESP32 IP

let currentData = null;

// Setup navigation buttons (assuming buttons with ids 'home-btn' and 'chat-btn')
document.getElementById('home-btn').addEventListener('click', () => showSection('home'));
document.getElementById('chat-btn').addEventListener('click', () => showSection('chat'));

function showSection(section) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
  document.getElementById(section).classList.add('active');
  document.getElementById(section + '-btn').classList.add('active');
}

// Fetch live sensor data every second
function fetchSensorData() {
  fetch(`http://${ESP32_IP}/data`)
    .then(resp => resp.json())
    .then(data => {
      currentData = data;
      updateDashboard();
    })
    .catch(err => {
      console.error('Failed to fetch sensor data:', err);
      if (!currentData) {
        document.getElementById('status-message').textContent = "Can't reach ESP32 sensor data.";
      }
    });
}

function updateDashboard() {
  if (!currentData) return;
  document.getElementById('moisture').textContent = currentData.moisture + '%';
  document.getElementById('moisture-bar').style.width = currentData.moisture + '%';

  document.getElementById('temperature').textContent = currentData.temperature + '°C';
  document.getElementById('temp-bar').style.width = Math.min(currentData.temperature * 2, 100) + '%';

  document.getElementById('humidity').textContent = currentData.humidity + '%';
  document.getElementById('humidity-bar').style.width = currentData.humidity + '%';

  document.getElementById('light').textContent = currentData.light + '%';
  document.getElementById('light-bar').style.width = currentData.light + '%';

  const mood = calculateMood();
  document.getElementById('mood-emoji').textContent = mood.emoji;
  document.getElementById('status-message').textContent = mood.message;
}

function calculateMood() {
  if (!currentData) return { emoji: '❓', message: 'Waiting for sensor data...' };
  if (currentData.moisture < 30) return { emoji: '😢', message: 'I am thirsty 🌵' };
  if (currentData.temperature > 35) return { emoji: '🥵', message: 'I feel too hot, move me somewhere cooler.' };
  if (currentData.light < 20) return { emoji: '😔', message: 'I need more sunlight ☀️' };
  return { emoji: '😊', message: 'I feel happy and healthy 😊' };
}

// Add messages to chatbox UI
function addMessage(sender, text) {
  let messages = document.getElementById('chat-messages');
  let msgDiv = document.createElement('div');
  msgDiv.className = 'message ' + sender;
  msgDiv.textContent = text;
  messages.appendChild(msgDiv);
  messages.scrollTop = messages.scrollHeight;
}

// Handle user clicking predefined buttons (already implemented)
// Assuming function askQuestion(topic) calls generateResponse(topic) and adds messages

// Handle user typing message and clicking "Send"
document.getElementById('send-btn').addEventListener('click', () => {
  let input = document.getElementById('user-input');
  let text = input.value.trim();
  if (text === '') return;
  addMessage('user', text);
  let response = generateFreeTextResponse(text.toLowerCase());
  addMessage('plant', response);
  input.value = '';
});

// Generate AI-like responses based on typed questions
function generateFreeTextResponse(message) {
  if (!currentData) return "🌱 I am not connected to the sensors yet. Please wait a moment.";

  if (message.includes('how much water') || message.includes('water do you need')) {
    if (currentData.moisture >= 80) return "💧 I have enough water now, no need to water me.";
    const waterNeeded = (80 - currentData.moisture) * 10; // example: 10 ml per % below 80%
    return `💧 I need approximately ${waterNeeded.toFixed(0)} ml of water to get optimal moisture.`;
  }
  if (message.includes('do you need more light') || message.includes('need sunlight')) {
    return currentData.light < 20
      ? `☀️ Yes! I need more light; my current light level is only ${currentData.light}%.`
      : `🌞 No, my light level is good at ${currentData.light}%. Thanks for asking!`;
  }
  if (message.includes('moisture') || message.includes('dry')) {
    return currentData.moisture < 30
      ? `🌵 My soil is dry (${currentData.moisture}%). Please water me!`
      : `🌱 Moisture is adequate at ${currentData.moisture}%.`;
  }
  if (message.includes('temperature') || message.includes('hot')) {
    if (currentData.temperature > 35) return `🥵 It's too hot at ${currentData.temperature}°C! Please cool me.`;
    if (currentData.temperature < 15) return `❄️ It's chilly at ${currentData.temperature}°C. Keep me warm.`;
    return `😌 Temperature is comfortable at ${currentData.temperature}°C.`;
  }
  if (message.includes('humidity')) {
    if (currentData.humidity < 40) return `💧 The air is dry (${currentData.humidity}%). I appreciate humidity.`;
    if (currentData.humidity > 80) return `☁️ The air is very humid (${currentData.humidity}%). Please provide good ventilation.`;
    return `🌿 Humidity is ideal at ${currentData.humidity}%.`;
  }
  if (message.includes('light')) {
    if (currentData.light < 20) return `😔 My light level is low (${currentData.light}%). Please let me bask in sunlight!`;
    if (currentData.light > 80) return `🌟 Light is sufficient at ${currentData.light}%.`;
  }
  if (message.includes('care')) {
    return `🌿 Care tips: Water me when moisture <30%, maintain temperature between 15-35°C, give me bright light but avoid direct harsh sun, and keep humidity in the 40%-80% range.`;
  }
  if (message.includes('mood')) {
    if (currentData.moisture < 30) return "😢 I'm thirsty and feeling sad.";
    if (currentData.temperature > 35) return "🥵 I'm hot and stressed.";
    if (currentData.light < 20) return "😔 I'm gloomy without enough light.";
    return "😊 I'm happy and thriving!";
  }

  // Default fallback response
  return "🌱 Please ask me something about my health, watering, light, humidity, temperature, or care!";
}

// Start fetching sensor data every second
fetchSensorData();
setInterval(fetchSensorData, 1000);