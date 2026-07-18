(function () {
  'use strict';

  /* ==================================================== */
  /* 1. STATE & STORAGE MANAGEMENT                        */
  /* ==================================================== */

  const Storage = {
    get(key, fallback) {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : fallback;
      } catch (e) {
        console.error("Local Storage parse error for key '" + key + "':", e);
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error("Local Storage save error for key '" + key + "':", e);
      }
    }
  };

  // State Store
  const state = {
    todos: Storage.get('prod_dashboard_todos', []),
    goals: Storage.get('prod_dashboard_goals', []),
    planner: Storage.get('prod_dashboard_planner', {}),
    theme: Storage.get('prod_dashboard_theme', 'light'),
    clockFormat24: Storage.get('prod_dashboard_clock_format24', false),
    pomodoro: {
      workDuration: 25 * 60, // in seconds
      breakDuration: 5 * 60,
      timeLeft: 25 * 60,
      totalDuration: 25 * 60,
      isActive: false,
      mode: 'work', // 'work' or 'break'
      intervalId: null
    },
    weather: {
      lat: null,
      lon: null,
      cityName: 'New York',
      temp: null,
      desc: null,
      humidity: null,
      windSpeed: null,
      apparentTemp: null,
      precipitation: null
    }
  };

  /* ==================================================== */
  /* 2. DOM SELECTIONS & GENERAL CONFIG                   */
  /* ==================================================== */

  // Layout navigation elements
  const dashboardGrid = document.getElementById('dashboard-grid-view');
  const cards = document.querySelectorAll('.dashboard-card');
  const backButtons = document.querySelectorAll('.back-btn');
  
  // Theme elements
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  
  // Clock elements
  const headerMiniClock = document.getElementById('header-mini-clock');
  const dashClockTime = document.getElementById('dash-clock-time');
  const dashClockDate = document.getElementById('dash-clock-date');
  const fullClockTime = document.getElementById('full-clock-time');
  const fullClockDate = document.getElementById('full-clock-date');
  const clockFormatToggle = document.getElementById('clock-format-toggle');
  
  // Quote elements
  const dashQuoteText = document.getElementById('dash-quote-text');
  const dashQuoteAuthor = document.getElementById('dash-quote-author');
  const fullQuoteText = document.getElementById('full-quote-text');
  const fullQuoteAuthor = document.getElementById('full-quote-author');
  const newQuoteBtn = document.getElementById('new-quote-btn');
  const quoteSpinner = document.getElementById('quote-spinner');
  
  // Weather elements
  const dashWeatherTemp = document.getElementById('dash-weather-temp');
  const dashWeatherLoc = document.getElementById('dash-weather-loc');
  const dashWeatherDesc = document.getElementById('dash-weather-desc');
  const weatherCityInput = document.getElementById('weather-city-input');
  const weatherSearchBtn = document.getElementById('weather-search-btn');
  const weatherSpinner = document.getElementById('weather-spinner');
  const weatherFullCard = document.getElementById('weather-full-card');
  const weatherFullCity = document.getElementById('weather-full-city');
  const weatherFullCoords = document.getElementById('weather-full-coords');
  const weatherFullTemp = document.getElementById('weather-full-temp');
  const weatherFullDesc = document.getElementById('weather-full-desc');
  const weatherFullHumidity = document.getElementById('weather-full-humidity');
  const weatherFullWind = document.getElementById('weather-full-wind');
  const weatherFullFeels = document.getElementById('weather-full-feels');
  const weatherFullPrecip = document.getElementById('weather-full-precip');
  
  // Todo elements
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const todoEmptyState = document.getElementById('todo-empty-state');
  const dashTodoCount = document.getElementById('dash-todo-count');
  const dashTodoImportantHint = document.getElementById('dash-todo-important-hint');
  const todoFilters = document.querySelectorAll('.filter-tab');
  let activeTodoFilter = 'all';

  // Goal elements
  const goalForm = document.getElementById('goal-form');
  const goalInput = document.getElementById('goal-input');
  const goalsList = document.getElementById('goals-list');
  const goalsEmptyState = document.getElementById('goals-empty-state');
  const goalsProgressElement = document.getElementById('goals-progress-element');
  const goalsFullRatio = document.getElementById('goals-full-ratio');
  const goalsFullPercent = document.getElementById('goals-full-percent');
  const dashGoalsRatio = document.getElementById('dash-goals-ratio');
  const dashGoalsPercent = document.getElementById('dash-goals-percent');
  const dashGoalsProgress = document.getElementById('dash-goals-progress');

  // Planner elements
  const plannerTimeline = document.getElementById('planner-timeline');
  const plannerClearAll = document.getElementById('planner-clear-all');
  const dashPlannerCurrent = document.getElementById('dash-planner-current');
  const dashPlannerNext = document.getElementById('dash-planner-next');

  // Pomodoro elements
  const workDurationSlider = document.getElementById('work-duration');
  const breakDurationSlider = document.getElementById('break-duration');
  const workDurVal = document.getElementById('work-dur-val');
  const breakDurVal = document.getElementById('break-dur-val');
  const pomodoroTimerText = document.getElementById('pomodoro-timer-text');
  const pomodoroStatusText = document.getElementById('pomodoro-status-text');
  const timerProgressBar = document.getElementById('timer-progress-bar');
  const pomodoroStartBtn = document.getElementById('pomodoro-start-btn');
  const pomodoroPauseBtn = document.getElementById('pomodoro-pause-btn');
  const pomodoroResetBtn = document.getElementById('pomodoro-reset-btn');
  const dashPomodoroTimer = document.getElementById('dash-pomodoro-timer');
  const dashPomodoroState = document.getElementById('dash-pomodoro-state');

  // Transition Guard
  let isTransitioning = false;

  /* ==================================================== */
  /* 3. DYNAMIC TEMPORAL BACKGROUNDS & GREETINGS         */
  /* ==================================================== */

  function updateTemporalSystem() {
    const hours = new Date().getHours();
    const bgContainer = document.getElementById('dynamic-bg-container');
    const greetingText = document.getElementById('dynamic-greeting');
    
    let tempZone = 'morning';
    let greeting = 'Good morning, rise and shine!';
    
    if (hours >= 5 && hours < 12) {
      tempZone = 'morning';
      greeting = 'Good morning, rise and shine!';
    } else if (hours >= 12 && hours < 17) {
      tempZone = 'afternoon';
      greeting = 'Good afternoon, stay focused!';
    } else if (hours >= 17 && hours < 21) {
      tempZone = 'evening';
      greeting = 'Good evening, wind down!';
    } else {
      tempZone = 'night';
      greeting = 'Good night, rest and recharge!';
    }
    
    // Set container classes cleanly
    if (bgContainer) {
      bgContainer.className = 'bg-' + tempZone;
    }
    if (greetingText) {
      greetingText.textContent = greeting;
    }
  }

  /* ==================================================== */
  /* 4. PERSISTENT THEME SWITCHER                         */
  /* ==================================================== */

  function initTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
  }

  themeToggleBtn.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    Storage.set('prod_dashboard_theme', state.theme);
  });

  /* ==================================================== */
  /* 5. VIEW NAVIGATION CONTROLLER                        */
  /* ==================================================== */

  function transitionToView(targetViewId) {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const targetView = document.getElementById(targetViewId);
    if (!targetView) {
      isTransitioning = false;
      return;
    }

    // Hide dashboard
    dashboardGrid.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    dashboardGrid.style.opacity = '0';
    dashboardGrid.style.transform = 'scale(0.97)';
    
    setTimeout(() => {
      dashboardGrid.classList.add('hidden');
      
      // Reveal view container
      targetView.classList.remove('hidden');
      targetView.style.opacity = '0';
      targetView.style.transform = 'translateY(15px)';
      
      // Trigger browser paint
      targetView.getBoundingClientRect();
      
      targetView.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      targetView.style.opacity = '1';
      targetView.style.transform = 'translateY(0)';
      
      // Focus inputs if any
      const textInput = targetView.querySelector('input[type="text"]');
      if (textInput) textInput.focus();

      setTimeout(() => {
        isTransitioning = false;
      }, 350);
    }, 200);
  }

  function transitionToDashboard(activeViewId) {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const activeView = document.getElementById(activeViewId);
    if (!activeView) {
      isTransitioning = false;
      return;
    }

    // Hide active detail view
    activeView.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
    activeView.style.opacity = '0';
    activeView.style.transform = 'translateY(15px)';
    
    setTimeout(() => {
      activeView.classList.add('hidden');
      
      // Reveal dashboard
      dashboardGrid.classList.remove('hidden');
      dashboardGrid.style.opacity = '0';
      dashboardGrid.style.transform = 'scale(0.97)';
      
      // Trigger browser paint
      dashboardGrid.getBoundingClientRect();
      
      dashboardGrid.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      dashboardGrid.style.opacity = '1';
      dashboardGrid.style.transform = 'scale(1)';
      
      // Update widgets on return
      updatePlannerPreview();
      updateTodoPreview();
      updateGoalsPreview();
      
      setTimeout(() => {
        isTransitioning = false;
      }, 350);
    }, 200);
  }

  // Bind Grid card clicks
  cards.forEach(card => {
    card.addEventListener('click', () => {
      const target = card.getAttribute('data-target');
      if (target) transitionToView(target);
    });
  });

  // Bind Back button clicks
  backButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const viewId = btn.getAttribute('data-target');
      if (viewId) transitionToDashboard(viewId);
    });
  });

  /* ==================================================== */
  /* 6. DATE & TIME DISPLAY                               */
  /* ==================================================== */

  function formatTimeDigit(val) {
    return String(val).padStart(2, '0');
  }

  function renderClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    // Greeting check once in a while
    if (seconds === 0) {
      updateTemporalSystem();
      highlightCurrentPlannerHour();
    }
    
    let ampm = '';
    const is24 = state.clockFormat24;
    
    if (!is24) {
      ampm = hours >= 12 ? ' PM' : ' AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // 0 hour should be 12
    }
    
    const timeStr = `${formatTimeDigit(hours)}:${formatTimeDigit(minutes)}:${formatTimeDigit(seconds)}${ampm}`;
    const previewTimeStr = `${formatTimeDigit(hours)}:${formatTimeDigit(minutes)}${ampm}`;
    
    // Header clock
    if (headerMiniClock) headerMiniClock.textContent = previewTimeStr;
    
    // Dashboard clock card
    if (dashClockTime) dashClockTime.textContent = previewTimeStr;
    
    // Full view clock
    if (fullClockTime) fullClockTime.textContent = timeStr;
    
    // Date formats
    const dateOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    const dateLongOptions = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
    
    const dateStr = now.toLocaleDateString('en-US', dateOptions);
    const dateLongStr = now.toLocaleDateString('en-US', dateLongOptions);
    
    if (dashClockDate) dashClockDate.textContent = dateStr;
    if (fullClockDate) fullClockDate.textContent = dateLongStr;
  }

  function initClock() {
    clockFormatToggle.checked = state.clockFormat24;
    clockFormatToggle.addEventListener('change', (e) => {
      state.clockFormat24 = e.target.checked;
      Storage.set('prod_dashboard_clock_format24', state.clockFormat24);
      renderClock();
    });
    
    // Ticks immediately, then sets standard interval
    renderClock();
    setInterval(renderClock, 1000);
  }

  /* ==================================================== */
  /* 7. MOTIVATION QUOTE WIDGET                           */
  /* ==================================================== */

  const fallbackQuotes = [
    { quote: "Act as if what you do makes a difference. It does.", author: "William James" },
    { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { quote: "Never bend your head. Always hold it high. Look the world straight in the eye.", author: "Helen Keller" },
    { quote: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
    { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { quote: "When you have a dream, you've got to grab it and never let go.", author: "Carol Burnett" },
    { quote: "I can't change the direction of the wind, but I can adjust my sails to always reach my destination.", author: "Jimmy Dean" },
    { quote: "No matter what you're going through, there's a light at the end of the tunnel.", author: "Demi Lovato" },
    { quote: "It is our attitude at the beginning of a difficult undertaking which, more than anything else, will affect its successful outcome.", author: "William James" },
    { quote: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman" }
  ];

  async function fetchNewQuote() {
    // Disable buttons and show spinner
    newQuoteBtn.disabled = true;
    quoteSpinner.classList.remove('hidden');
    
    try {
      // Free quotes API from dummyjson
      const response = await fetch('https://dummyjson.com/quotes/random');
      if (!response.ok) throw new Error('API fetch failed');
      
      const data = await response.json();
      renderQuote(data.quote, data.author);
    } catch (e) {
      console.warn("Quote fetch failed, rendering fallback quote:", e);
      // Pick random fallback
      const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
      const fallback = fallbackQuotes[randomIndex];
      renderQuote(fallback.quote, fallback.author);
    } finally {
      // Re-enable and hide spinner
      newQuoteBtn.disabled = false;
      quoteSpinner.classList.add('hidden');
    }
  }

  function renderQuote(text, author) {
    const formattedAuthor = author ? `— ${author}` : '— Unknown';
    
    dashQuoteText.textContent = `"${text}"`;
    dashQuoteAuthor.textContent = formattedAuthor;
    
    fullQuoteText.textContent = `"${text}"`;
    fullQuoteAuthor.textContent = formattedAuthor;
  }

  function initQuotes() {
    newQuoteBtn.addEventListener('click', fetchNewQuote);
    // Fetch initial quote
    fetchNewQuote();
  }

  /* ==================================================== */
  /* 8. WEATHER WIDGET                                    */
  /* ==================================================== */

  // WMO weather code dictionary
  function getWeatherCodeString(code) {
    const codeMap = {
      0: "Clear Sky",
      1: "Mainly Clear",
      2: "Partly Cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Depositing Rime Fog",
      51: "Light Drizzle",
      53: "Moderate Drizzle",
      55: "Dense Drizzle",
      61: "Slight Rain",
      63: "Moderate Rain",
      65: "Heavy Rain",
      71: "Slight Snowfall",
      73: "Moderate Snowfall",
      75: "Heavy Snowfall",
      77: "Snow Grains",
      80: "Slight Rain Showers",
      81: "Moderate Rain Showers",
      82: "Violent Rain Showers",
      85: "Slight Snow Showers",
      86: "Heavy Snow Showers",
      95: "Thunderstorm",
      96: "Thunderstorm with Slight Hail",
      99: "Thunderstorm with Heavy Hail"
    };
    return codeMap[code] || "Unknown Weather";
  }

  async function getCityNameFromCoords(lat, lon) {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`, {
        headers: { 'Accept-Language': 'en' }
      });
      if (response.ok) {
        const data = await response.json();
        const city = data.address.city || data.address.town || data.address.village || data.address.suburb || "Local Coordinates";
        const country = data.address.country_code ? data.address.country_code.toUpperCase() : "";
        return country ? `${city}, ${country}` : city;
      }
    } catch (e) {
      console.warn("Reverse geocode failed, using generic coordinate labels.", e);
    }
    return "My Location";
  }

  async function fetchWeatherData(lat, lon, cityName = null) {
    weatherSpinner.classList.remove('hidden');
    weatherFullCard.style.opacity = '0.5';
    
    try {
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m`;
      const response = await fetch(forecastUrl);
      if (!response.ok) throw new Error("Forecast fetch failed");
      
      const data = await response.json();
      const current = data.current;
      
      state.weather.lat = lat;
      state.weather.lon = lon;
      state.weather.temp = Math.round(current.temperature_2m);
      state.weather.desc = getWeatherCodeString(current.weather_code);
      state.weather.humidity = Math.round(current.relative_humidity_2m);
      state.weather.windSpeed = Math.round(current.wind_speed_10m);
      state.weather.apparentTemp = Math.round(current.apparent_temperature);
      state.weather.precipitation = current.precipitation || 0;
      
      if (cityName) {
        state.weather.cityName = cityName;
      } else {
        state.weather.cityName = await getCityNameFromCoords(lat, lon);
      }
      
      renderWeather();
    } catch (e) {
      console.error("Error fetching weather details:", e);
      dashWeatherDesc.textContent = "Error loading weather data.";
    } finally {
      weatherSpinner.classList.add('hidden');
      weatherFullCard.style.opacity = '1';
    }
  }

  function renderWeather() {
    const tempText = `${state.weather.temp}°C`;
    
    // Dashboard Widget
    if (dashWeatherTemp) dashWeatherTemp.textContent = tempText;
    if (dashWeatherLoc) dashWeatherLoc.textContent = state.weather.cityName;
    if (dashWeatherDesc) dashWeatherDesc.textContent = state.weather.desc;
    
    // Detailed View Panel
    if (weatherFullCity) weatherFullCity.textContent = state.weather.cityName;
    if (weatherFullCoords) weatherFullCoords.textContent = `Coordinates: ${Number(state.weather.lat).toFixed(4)}, ${Number(state.weather.lon).toFixed(4)}`;
    if (weatherFullTemp) weatherFullTemp.textContent = tempText;
    if (weatherFullDesc) weatherFullDesc.textContent = state.weather.desc;
    if (weatherFullHumidity) weatherFullHumidity.textContent = `${state.weather.humidity}%`;
    if (weatherFullWind) weatherFullWind.textContent = `${state.weather.windSpeed} km/h`;
    if (weatherFullFeels) weatherFullFeels.textContent = `${state.weather.apparentTemp}°C`;
    if (weatherFullPrecip) weatherFullPrecip.textContent = `${state.weather.precipitation} mm`;
  }

  async function searchCityWeather(query) {
    if (!query.trim()) return;
    weatherSpinner.classList.remove('hidden');
    
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
      const response = await fetch(geoUrl);
      if (!response.ok) throw new Error("Geocoding fetch failed");
      
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        alert(`City "${query}" not found. Please try another search!`);
        return;
      }
      
      const cityInfo = data.results[0];
      const name = cityInfo.name;
      const countryCode = cityInfo.country_code ? cityInfo.country_code.toUpperCase() : "";
      const displayCityName = countryCode ? `${name}, ${countryCode}` : name;
      
      await fetchWeatherData(cityInfo.latitude, cityInfo.longitude, displayCityName);
    } catch (e) {
      console.error("City search failure:", e);
      alert("Something went wrong during city geocoding lookup.");
    } finally {
      weatherSpinner.classList.add('hidden');
    }
  }

  function initWeather() {
    // 1. Trigger Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          fetchWeatherData(lat, lon);
        },
        (error) => {
          console.warn("Geolocation denied/failed. Falling back to New York coordinates:", error);
          // Fallback NYC
          fetchWeatherData(40.7128, -74.0060, "New York, US");
        },
        { timeout: 7000 }
      );
    } else {
      // Geolocation not supported fallbackNYC
      fetchWeatherData(40.7128, -74.0060, "New York, US");
    }

    // 2. Bind City Search
    weatherSearchBtn.addEventListener('click', () => {
      searchCityWeather(weatherCityInput.value);
    });
    
    weatherCityInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        searchCityWeather(weatherCityInput.value);
      }
    });
  }

  /* ==================================================== */
  /* 9. TODO LIST MODULE                                  */
  /* ==================================================== */

  function saveTodos() {
    Storage.set('prod_dashboard_todos', state.todos);
  }

  function updateTodoPreview() {
    const activeTasks = state.todos.filter(t => !t.completed);
    dashTodoCount.textContent = activeTasks.length;
    
    const importantActive = activeTasks.some(t => t.important);
    if (importantActive) {
      dashTodoImportantHint.classList.remove('hidden');
    } else {
      dashTodoImportantHint.classList.add('hidden');
    }
  }

  function renderTodos() {
    todoList.innerHTML = '';
    
    let filteredTodos = state.todos;
    if (activeTodoFilter === 'active') {
      filteredTodos = state.todos.filter(t => !t.completed);
    } else if (activeTodoFilter === 'important') {
      filteredTodos = state.todos.filter(t => t.important);
    } else if (activeTodoFilter === 'completed') {
      filteredTodos = state.todos.filter(t => t.completed);
    }
    
    if (filteredTodos.length === 0) {
      todoEmptyState.classList.remove('hidden');
    } else {
      todoEmptyState.classList.add('hidden');
    }

    // Sort: completed to bottom, important to top
    const sortedTodos = [...filteredTodos].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.important !== b.important) {
        return a.important ? -1 : 1;
      }
      return b.id - a.id;
    });

    sortedTodos.forEach(item => {
      const li = document.createElement('li');
      li.className = `todo-item ${item.completed ? 'completed' : ''} ${item.important ? 'important' : ''}`;
      li.setAttribute('data-id', item.id);
      
      li.innerHTML = `
        <div class="todo-item-left">
          <div class="todo-checkbox" aria-label="Toggle Complete"></div>
          <span class="todo-text-span">${escapeHTML(item.text)}</span>
        </div>
        <div class="todo-actions">
          <button class="todo-btn important-btn" aria-label="Mark Important" title="Toggle Important">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
          </button>
          <button class="todo-btn delete-btn" aria-label="Delete Task" title="Delete Task">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;
      
      todoList.appendChild(li);
    });

    updateTodoPreview();
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  function addTodo(text) {
    if (!text.trim()) return;
    const newTodo = {
      id: String(Date.now()),
      text: text.trim(),
      completed: false,
      important: false
    };
    state.todos.push(newTodo);
    saveTodos();
    renderTodos();
    todoInput.value = '';
    todoInput.focus();
  }

  function initTodos() {
    // 1. Input Add Listener
    todoForm.addEventListener('submit', () => {
      addTodo(todoInput.value);
    });

    // 2. Filter tabs click binding
    todoFilters.forEach(tab => {
      tab.addEventListener('click', () => {
        todoFilters.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeTodoFilter = tab.getAttribute('data-filter');
        renderTodos();
      });
    });

    // 3. Event Delegation on list wrapper
    todoList.addEventListener('click', (e) => {
      const todoItem = e.target.closest('.todo-item');
      if (!todoItem) return;
      const todoId = todoItem.getAttribute('data-id');
      const todoObj = state.todos.find(t => t.id === todoId);
      if (!todoObj) return;

      // Handle complete check toggle
      if (e.target.classList.contains('todo-checkbox') || e.target.closest('.todo-item-left')) {
        todoObj.completed = !todoObj.completed;
        saveTodos();
        renderTodos();
        return;
      }

      // Handle Important toggle
      if (e.target.closest('.important-btn')) {
        todoObj.important = !todoObj.important;
        saveTodos();
        renderTodos();
        return;
      }

      // Handle deletion with fade-out animation
      if (e.target.closest('.delete-btn')) {
        todoItem.classList.add('fade-out');
        todoItem.addEventListener('transitionend', () => {
          state.todos = state.todos.filter(t => t.id !== todoId);
          saveTodos();
          renderTodos();
        }, { once: true });
      }
    });

    // Render list
    renderTodos();
  }

  /* ==================================================== */
  /* 10. DAILY GOALS TRACKER MODULE                       */
  /* ==================================================== */

  function saveGoals() {
    Storage.set('prod_dashboard_goals', state.goals);
  }

  function updateGoalsPreview() {
    const totalGoals = state.goals.length;
    const completedGoals = state.goals.filter(g => g.completed).length;
    const percentage = totalGoals ? Math.round((completedGoals / totalGoals) * 100) : 0;
    
    // Dashboard preview panel
    dashGoalsRatio.textContent = `${completedGoals} of ${totalGoals}`;
    dashGoalsPercent.textContent = `${percentage}%`;
    dashGoalsProgress.style.width = `${percentage}%`;
    
    // Detailed full view panel
    goalsFullRatio.textContent = `${completedGoals} of ${totalGoals} Completed`;
    goalsFullPercent.textContent = percentage;
    goalsProgressElement.value = percentage;
  }

  function renderGoals() {
    goalsList.innerHTML = '';
    
    if (state.goals.length === 0) {
      goalsEmptyState.classList.remove('hidden');
    } else {
      goalsEmptyState.classList.add('hidden');
    }

    state.goals.forEach(item => {
      const li = document.createElement('li');
      li.className = `goal-item ${item.completed ? 'completed' : ''}`;
      li.setAttribute('data-id', item.id);
      
      li.innerHTML = `
        <div class="goal-item-left">
          <div class="goal-checkbox" aria-label="Toggle Complete"></div>
          <span class="goal-text-span">${escapeHTML(item.text)}</span>
        </div>
        <button class="goal-delete-btn" aria-label="Delete Goal" title="Delete Goal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;
      goalsList.appendChild(li);
    });

    updateGoalsPreview();
  }

  function addGoal(text) {
    if (!text.trim()) return;
    const newGoal = {
      id: String(Date.now()),
      text: text.trim(),
      completed: false
    };
    state.goals.push(newGoal);
    saveGoals();
    renderGoals();
    goalInput.value = '';
    goalInput.focus();
  }

  function initGoals() {
    // 1. Submit event listener
    goalForm.addEventListener('submit', () => {
      addGoal(goalInput.value);
    });

    // 2. Event delegation on list
    goalsList.addEventListener('click', (e) => {
      const goalItem = e.target.closest('.goal-item');
      if (!goalItem) return;
      const goalId = goalItem.getAttribute('data-id');
      const goalObj = state.goals.find(g => g.id === goalId);
      if (!goalObj) return;

      if (e.target.classList.contains('goal-checkbox') || e.target.closest('.goal-item-left')) {
        goalObj.completed = !goalObj.completed;
        saveGoals();
        renderGoals();
        return;
      }

      if (e.target.closest('.goal-delete-btn')) {
        goalItem.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
        goalItem.style.opacity = '0';
        goalItem.style.transform = 'translateX(30px)';
        goalItem.addEventListener('transitionend', () => {
          state.goals = state.goals.filter(g => g.id !== goalId);
          saveGoals();
          renderGoals();
        }, { once: true });
      }
    });

    renderGoals();
  }

  /* ==================================================== */
  /* 11. DAILY PLANNER MODULE                             */
  /* ==================================================== */

  function renderPlannerTimeline() {
    plannerTimeline.innerHTML = '';
    
    // Generate 24 slots (00:00 to 23:00)
    for (let i = 0; i < 24; i++) {
      const hourStr = `${String(i).padStart(2, '0')}:00`;
      const value = state.planner[hourStr] || '';
      
      const row = document.createElement('div');
      row.className = 'planner-hour-row';
      row.id = `planner-row-${String(i).padStart(2, '0')}`;
      
      row.innerHTML = `
        <span class="planner-time-lbl">${hourStr}</span>
        <textarea class="planner-textarea" data-hour="${hourStr}" placeholder="Click here to schedule a task...">${value}</textarea>
        <span class="planner-save-indicator" id="save-ind-${String(i).padStart(2, '0')}"></span>
      `;
      plannerTimeline.appendChild(row);
    }
    
    // Textarea blur save listener (saves immediately on blur)
    plannerTimeline.addEventListener('blur', (e) => {
      if (e.target.classList.contains('planner-textarea')) {
        const hourStr = e.target.getAttribute('data-hour');
        const value = e.target.value;
        const hourId = hourStr.split(':')[0];
        const indicator = document.getElementById(`save-ind-${hourId}`);
        
        // Save
        state.planner[hourStr] = value;
        Storage.set('prod_dashboard_planner', state.planner);
        
        // Flash save success circle indicator
        if (indicator) {
          indicator.classList.add('active');
          setTimeout(() => {
            indicator.classList.remove('active');
          }, 1200);
        }
        
        // Update widget preview
        updatePlannerPreview();
      }
    }, true);
    
    // Auto-resize textarea heights initially and on typing input
    plannerTimeline.addEventListener('input', (e) => {
      if (e.target.classList.contains('planner-textarea')) {
        e.target.style.height = 'auto';
        e.target.style.height = `${e.target.scrollHeight}px`;
      }
    });

    highlightCurrentPlannerHour();
    updatePlannerPreview();
  }

  function highlightCurrentPlannerHour() {
    const currentHour = new Date().getHours();
    
    document.querySelectorAll('.planner-hour-row').forEach(row => {
      row.classList.remove('current-hour');
    });
    
    const activeRow = document.getElementById(`planner-row-${String(currentHour).padStart(2, '0')}`);
    if (activeRow) {
      activeRow.classList.add('current-hour');
      // Scroll current hour slightly into view if we're in the planner screen
      if (!document.getElementById('view-planner').classList.contains('hidden')) {
        activeRow.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  }

  function updatePlannerPreview() {
    const currentHour = new Date().getHours();
    const nextHour = (currentHour + 1) % 24;
    
    const curHourStr = `${String(currentHour).padStart(2, '0')}:00`;
    const nextHourStr = `${String(nextHour).padStart(2, '0')}:00`;
    
    const curTask = state.planner[curHourStr];
    const nextTask = state.planner[nextHourStr];
    
    dashPlannerCurrent.textContent = curTask && curTask.trim() ? curTask : "No task scheduled";
    dashPlannerNext.textContent = nextTask && nextTask.trim() ? nextTask : "No task scheduled";
  }

  function initPlanner() {
    plannerClearAll.addEventListener('click', () => {
      if (confirm("Are you sure you want to clear all tasks in the daily schedule?")) {
        state.planner = {};
        Storage.set('prod_dashboard_planner', state.planner);
        renderPlannerTimeline();
      }
    });
    
    renderPlannerTimeline();
  }

  /* ==================================================== */
  /* 12. POMODORO FOCUS TIMER MODULE                      */
  /* ==================================================== */

  // Web Audio synth chime alarm chime sound
  function playPomodoroAlarm() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      
      // Node links
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      osc.start();
      
      // Tone 1 decay
      gain.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.35);
      osc.stop(ctx.currentTime + 0.35);
      
      // Tone 2 (E5)
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        gain2.gain.setValueAtTime(0.5, ctx.currentTime);
        osc2.start();
        gain2.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.5);
        osc2.stop(ctx.currentTime + 0.5);
      }, 350);
      
      // Tone 3 (G5)
      setTimeout(() => {
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(783.99, ctx.currentTime); // G5
        gain3.gain.setValueAtTime(0.5, ctx.currentTime);
        osc3.start();
        gain3.gain.exponentialRampToValueAtTime(0.005, ctx.currentTime + 0.6);
        osc3.stop(ctx.currentTime + 0.6);
      }, 700);

      // Trigger standard alert just in case tab is out of focus
      setTimeout(() => {
        alert(state.pomodoro.mode === 'work' ? "Work interval finished! Time to take a break." : "Break finished! Back to work.");
      }, 900);
      
    } catch (e) {
      console.warn("Audio Context chime failed. Basic browser alert fallback.", e);
      alert(state.pomodoro.mode === 'work' ? "Work session completed!" : "Break session completed!");
    }
  }

  function renderPomodoro() {
    const minutes = Math.floor(state.pomodoro.timeLeft / 60);
    const seconds = state.pomodoro.timeLeft % 60;
    const timeStr = `${formatTimeDigit(minutes)}:${formatTimeDigit(seconds)}`;
    
    // Update texts
    pomodoroTimerText.textContent = timeStr;
    dashPomodoroTimer.textContent = timeStr;
    
    const modeLabel = state.pomodoro.mode === 'work' ? 'Work Session' : 'Break Time';
    pomodoroStatusText.textContent = modeLabel;
    dashPomodoroState.textContent = modeLabel;
    
    // Update SVG Circular Ring
    const progressFraction = state.pomodoro.timeLeft / state.pomodoro.totalDuration;
    const offset = 565.48 - (565.48 * progressFraction);
    timerProgressBar.style.strokeDashoffset = offset;
  }

  function tickPomodoro() {
    if (state.pomodoro.timeLeft > 0) {
      state.pomodoro.timeLeft--;
      renderPomodoro();
    } else {
      // Finished session
      stopPomodoroTimer();
      playPomodoroAlarm();
      
      // Toggle Mode
      state.pomodoro.mode = state.pomodoro.mode === 'work' ? 'break' : 'work';
      
      // Load duration for new mode
      if (state.pomodoro.mode === 'work') {
        state.pomodoro.totalDuration = parseInt(workDurationSlider.value) * 60;
      } else {
        state.pomodoro.totalDuration = parseInt(breakDurationSlider.value) * 60;
      }
      state.pomodoro.timeLeft = state.pomodoro.totalDuration;
      
      // Show start controls and hide pause
      pomodoroStartBtn.classList.remove('hidden');
      pomodoroPauseBtn.classList.add('hidden');
      
      renderPomodoro();
    }
  }

  function startPomodoroTimer() {
    // Programmatic Mutex Lock: Clear running interval instance before starting a new one
    if (state.pomodoro.intervalId) {
      clearInterval(state.pomodoro.intervalId);
    }
    
    state.pomodoro.isActive = true;
    pomodoroStartBtn.classList.add('hidden');
    pomodoroPauseBtn.classList.remove('hidden');
    
    // Execute interval tick
    state.pomodoro.intervalId = setInterval(tickPomodoro, 1000);
  }

  function stopPomodoroTimer() {
    state.pomodoro.isActive = false;
    pomodoroStartBtn.classList.remove('hidden');
    pomodoroPauseBtn.classList.add('hidden');
    
    if (state.pomodoro.intervalId) {
      clearInterval(state.pomodoro.intervalId);
      state.pomodoro.intervalId = null;
    }
  }

  function resetPomodoroTimer() {
    stopPomodoroTimer();
    
    // Reset durations to sliders
    if (state.pomodoro.mode === 'work') {
      state.pomodoro.totalDuration = parseInt(workDurationSlider.value) * 60;
    } else {
      state.pomodoro.totalDuration = parseInt(breakDurationSlider.value) * 60;
    }
    
    state.pomodoro.timeLeft = state.pomodoro.totalDuration;
    renderPomodoro();
  }

  function initPomodoro() {
    // Start Bind
    pomodoroStartBtn.addEventListener('click', startPomodoroTimer);
    
    // Pause Bind
    pomodoroPauseBtn.addEventListener('click', stopPomodoroTimer);
    
    // Reset Bind
    pomodoroResetBtn.addEventListener('click', resetPomodoroTimer);
    
    // Slider work change listeners
    workDurationSlider.addEventListener('input', (e) => {
      const val = e.target.value;
      workDurVal.textContent = val;
      if (state.pomodoro.mode === 'work' && !state.pomodoro.isActive) {
        state.pomodoro.totalDuration = val * 60;
        state.pomodoro.timeLeft = val * 60;
        renderPomodoro();
      }
    });

    breakDurationSlider.addEventListener('input', (e) => {
      const val = e.target.value;
      breakDurVal.textContent = val;
      if (state.pomodoro.mode === 'break' && !state.pomodoro.isActive) {
        state.pomodoro.totalDuration = val * 60;
        state.pomodoro.timeLeft = val * 60;
        renderPomodoro();
      }
    });

    // Reset layout
    resetPomodoroTimer();
  }

  /* ==================================================== */
  /* 13. MASTER BOOTSTRAP INITIALIZATION                  */
  /* ==================================================== */

  function bootstrap() {
    initTheme();
    updateTemporalSystem();
    initClock();
    initQuotes();
    initWeather();
    initTodos();
    initGoals();
    initPlanner();
    initPomodoro();
  }

  // Bind to page ready events safely
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
