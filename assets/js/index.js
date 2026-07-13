let apodData = [];
let localDate = new Date();
let year = localDate.getFullYear();
let month = String(localDate.getMonth() + 1).padStart(2, '0');
let day = String(localDate.getDate()).padStart(2, '0');
let today = `${year}-${month}-${day}`;  

async function getApod(date) {
  try {
    document.getElementById('apod-loading').classList.remove('hidden');
    document.getElementById('apod-image').classList.add('hidden');
    document.getElementById('apod-title').innerText = 'Loading...';
    document.getElementById('apod-explanation').innerText = '';
    document.getElementById('apod-copyright').innerHTML = '';
    document.getElementById('apod-date-detail').innerHTML = '';
    document.getElementById('apod-date-info').innerText = '';

    let res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=Jw6JuMyTkoJcO0w14yoGutTcUnxQVeqEA2poV2gK&date=${date}`);
    let data = await res.json();
    apodData = data;
    displayDataa();
  } catch (error) {
    console.log(error);
  }
}

function displayDataa() {
  document.getElementById('apod-loading').classList.add('hidden');
  document.getElementById('apod-image').classList.remove('hidden');
  document.getElementById('apod-image').src = apodData.url;
  
  let hdLink = document.getElementById('apod-hd-link');
  if (hdLink) {
    hdLink.href = apodData.hdurl || apodData.url;
  }
  
  document.getElementById('apod-title').innerText = apodData.title || '';
  document.getElementById('apod-explanation').innerText = apodData.explanation || '';
  document.getElementById('apod-copyright').innerHTML = apodData.copyright ? `&copy; ${apodData.copyright}` : '';
  
  let dateObj = new Date(apodData.date);
  let options = { month: 'long', day: 'numeric', year: 'numeric' };
  let formattedDateDetails = dateObj.toLocaleDateString('en-US', options);
  
  document.getElementById('apod-date').innerText = `Astronomy Picture of the Day - ${formattedDateDetails}`;
  document.getElementById('apod-date-detail').innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDateDetails}`;
  document.getElementById('apod-date-info').innerText = formattedDateDetails;
  document.getElementById('apod-media-type').innerText = apodData.media_type || 'image';
}

function updateDatePickerLabel(dateVal) {
  let dateObj = new Date(dateVal);
  let formattedLabel = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  let wrapper = document.querySelector('.date-input-wrapper');
  if (wrapper) {
    wrapper.setAttribute('data-date', formattedLabel);
    let span = wrapper.querySelector('.text-sm');
    if (span) span.innerText = '';
  }
}


let dateInput = document.getElementById('apod-date-input');
if (dateInput) {
  dateInput.max = today;
  dateInput.value = today;
  updateDatePickerLabel(today);

  dateInput.addEventListener('change', function() {
    updateDatePickerLabel(dateInput.value);
  });

  document.getElementById('load-date-btn').addEventListener('click', function() {
    getApod(dateInput.value);
  });

  document.getElementById('today-apod-btn').addEventListener('click', function() {
    dateInput.value = today;
    updateDatePickerLabel(today);
    getApod(today);
  });
}

getApod(today);

let allLaunches = [];

async function getLaunches() {
  try {
    let res = await fetch("https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10");
    let data = await res.json();
    allLaunches = data.results || [];
    displayLaunches();
  } catch (error) {
    console.log(error);
  }
}

function displayLaunches() {
  if (allLaunches.length === 0) return;

  document.getElementById('launches-count').innerText = `${allLaunches.length} Launches`;
  document.getElementById('launches-count-mobile').innerText = allLaunches.length;

  let featured = allLaunches[0];

  let dateObj = new Date(featured.net);
  let options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
  let dateStr = dateObj.toLocaleDateString('en-US', options);

  // Format Time: e.g. "02:25 AM UTC"
  let hours = dateObj.getUTCHours();
  let minutes = dateObj.getUTCMinutes();
  let ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; 
  let hoursStr = hours < 10 ? '0' + hours : hours;
  let minutesStr = minutes < 10 ? '0' + minutes : minutes;
  let timeStr = `${hoursStr}:${minutesStr} ${ampm} UTC`;

  let providerName = featured.launch_service_provider ? featured.launch_service_provider.name : 'Unknown Provider';
  let rocketName = featured.rocket && featured.rocket.configuration ? featured.rocket.configuration.name : 'Rocket';
  let locationName = featured.pad && featured.pad.location ? featured.pad.location.name : 'Location';
  let countryName = featured.pad && featured.pad.country ? featured.pad.country.name : 'Country';
  let statusAbbrev = featured.status.abbrev;
  let statusColor = statusAbbrev === 'Go' ? 'green' : 'yellow';

  let missionDescription = featured.mission ? featured.mission.description : 'No description available.';

  document.getElementById('featured-launch').innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-${statusColor}-500/20 text-${statusColor}-400 rounded-full text-sm font-semibold">
                ${statusAbbrev}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${featured.name}</h3>
            
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i> <span>${providerName}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i> <span>${rocketName}</span>
              </div>
            </div>

            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i> Launch Date
                </p>
                <p class="font-semibold">${dateStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i> Launch Time
                </p>
                <p class="font-semibold">${timeStr}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i> Location
                </p>
                <p class="font-semibold text-sm">${locationName}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i> Country
                </p>
                <p class="font-semibold">${countryName}</p>
              </div>
            </div>
            
            <p class="text-slate-300 leading-relaxed mb-6">
              ${missionDescription}
            </p>
          </div>
          
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i> View Full Details
            </button>
            <div class="flex items-center gap-2 self-end md:self-center">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="far fa-heart"></i>
              </button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors">
                <i class="fas fa-bell"></i>
              </button>
            </div>
          </div>
        </div>
        
        <div class="relative">
          <img src="${(featured.image && featured.image.image_url) ? featured.image.image_url : './assets/images/launch-placeholder.png'}" onerror="this.onerror=null; this.src='./assets/images/launch-placeholder.png';" class="w-full h-full object-cover rounded-2xl min-h-[300px]" alt="featured">
        </div>
      </div>
    </div>
  `;

  let cartona = '';
  for (let i = 1; i < allLaunches.length; i++) {
    let launch = allLaunches[i];
    
    
    
    let lDateObj = new Date(launch.net);
    let lDateStr = lDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    // Format Time: e.g. "01:15 AM UTC"
    let lHours = lDateObj.getUTCHours();
    let lMinutes = lDateObj.getUTCMinutes();
    let lAmpm = lHours >= 12 ? 'PM' : 'AM';
    lHours = lHours % 12;
    lHours = lHours ? lHours : 12;
    let lHoursStr = lHours < 10 ? '0' + lHours : lHours;
    let lMinutesStr = lMinutes < 10 ? '0' + lMinutes : lMinutes;
    let lTimeStr = `${lHoursStr}:${lMinutesStr} ${lAmpm} UTC`;

    let lProviderName = launch.launch_service_provider ? launch.launch_service_provider.name : 'Unknown Provider';
    let lRocketName = launch.rocket && launch.rocket.configuration ? launch.rocket.configuration.name : 'Rocket';
    let lPadName = launch.pad && launch.pad.location ? launch.pad.location.name : (launch.pad ? launch.pad.name : 'Location');

    cartona += `
      <div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer flex flex-col justify-between">
        <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
          <img src="${(launch.image && launch.image.image_url) ? launch.image.image_url : './assets/images/launch-placeholder.png'}" onerror="this.onerror=null; this.src='./assets/images/launch-placeholder.png';" class="w-full h-full object-cover" alt="launch">
          <div class="absolute top-3 right-3">
            <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
              ${launch.status.abbrev}
            </span>
          </div>
        </div>
        <div class="p-5">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${launch.name}</h4>
          <p class="text-sm text-slate-400 flex items-center gap-2 mb-4">
            <i class="fas fa-building text-xs"></i>
            ${lProviderName}
          </p>
          
          <div class="space-y-2 mb-4 text-sm text-slate-300">
            <div class="flex items-center gap-2">
              <i class="far fa-calendar text-slate-500 text-xs w-4"></i>
              <span>${lDateStr}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="far fa-clock text-slate-500 text-xs w-4"></i>
              <span>${lTimeStr}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fas fa-rocket text-slate-500 text-xs w-4"></i>
              <span>${lRocketName}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fas fa-map-marker-alt text-slate-500 text-xs w-4"></i>
              <span class="line-clamp-1">${lPadName}</span>
            </div>
          </div>

          <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
            <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">
              Details
            </button>
            <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors">
              <i class="far fa-heart"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }
  document.getElementById('launches-grid').innerHTML = cartona;
}

getLaunches();

let allPlanets = [];

const planetColors = {
  mercury: '#eab308',
  venus: '#f97316',
  earth: '#3b82f6',
  mars: '#ef4444',
  jupiter: '#fb923c',
  saturn: '#facc15',
  uranus: '#06b6d4',
  neptune: '#2563eb'
};

async function getPlanets() {
  try {
    let res = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets");
    let data = await res.json();
    allPlanets = data.bodies || [];
    displayPlanets();
    displayPlanetComparison();
  } catch (error) {
    console.log(error);
  }
}

function displayPlanets() {
  if (allPlanets.length === 0) return;

  let cartona = '';
  for (let i = 0; i < allPlanets.length; i++) {
    let planet = allPlanets[i];
    let key = planet.englishName.toLowerCase();
    let color = planetColors[key] || '#3b82f6';
    let distanceAU = (planet.semimajorAxis / 149598023).toFixed(2);

    cartona += `
      <div
        class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group"
        data-planet-id="${key}"
        style="--planet-color: ${color}"
        onclick="selectPlanet('${key}')"
      >
        <div class="relative mb-3 h-24 flex items-center justify-center">
          <img
            class="w-20 h-20 object-contain group-hover:scale-110 transition-transform"
            src="./assets/images/${key}.png"
            alt="${planet.englishName}"
          />
        </div>
        <h4 class="font-semibold text-center text-sm">${planet.englishName}</h4>
        <p class="text-xs text-slate-400 text-center">${distanceAU} AU</p>
      </div>
    `;
  }
  document.getElementById('planets-grid').innerHTML = cartona;

 
  selectPlanet('earth');
}

function selectPlanet(key) {
  let planet = allPlanets.find(function(p) { return p.englishName.toLowerCase() === key; });
  if (!planet) return;

  displayPlanetDetails(planet);

  
  let cards = document.querySelectorAll('.planet-card');
  for (let i = 0; i < cards.length; i++) {
    cards[i].classList.remove('active-card');
  }

  let activeCard = document.querySelector(`[data-planet-id="${key}"]`);
  if (activeCard) {
    activeCard.classList.add('active-card');
  }
}
window.selectPlanet = selectPlanet;

function displayPlanetDetails(planet) {
  let key = planet.englishName.toLowerCase();
  
 

  document.getElementById('planet-detail-image').src = `./assets/images/${key}.png`;
  document.getElementById('planet-detail-image').alt = planet.englishName;
  document.getElementById('planet-detail-name').innerText = planet.englishName;
  document.getElementById('planet-detail-description').innerText = planet.description || 'No description available.';
  


  document.getElementById('planet-distance').innerText = (planet.semimajorAxis / 1000000).toFixed(1) + 'M km';
  document.getElementById('planet-radius').innerText = planet.meanRadius + ' km';
  document.getElementById('planet-mass').innerHTML = `${planet.mass.massValue} × 10<sup>${planet.mass.massExponent}</sup> kg`;
  document.getElementById('planet-density').innerText = `${planet.density} g/cm³`;
  document.getElementById('planet-orbital-period').innerText = `${planet.sideralOrbit.toFixed(2)} days`;

 

  let rotation = planet.sideralRotation;
  if (rotation < 0) {
    rotation = -rotation;
  }
  document.getElementById('planet-rotation').innerText = rotation.toFixed(1) + ' hours';

  document.getElementById('planet-moons').innerText = planet.moons ? planet.moons.length : 0;
  document.getElementById('planet-gravity').innerText = `${planet.gravity} m/s²`;
  

  document.getElementById('planet-discoverer').innerText = planet.discoveredBy || 'Known since antiquity';
  document.getElementById('planet-discovery-date').innerText = planet.discoveryDate || 'Ancient';
  document.getElementById('planet-body-type').innerText = planet.type || planet.bodyType || 'Planet';
  document.getElementById('planet-volume').innerHTML = `${planet.vol.volValue} × 10<sup>${planet.vol.volExponent}</sup> km³`;



  document.getElementById('planet-perihelion').innerText = (planet.perihelion / 1000000).toFixed(1) + 'M km';
  document.getElementById('planet-aphelion').innerText = (planet.aphelion / 1000000).toFixed(1) + 'M km';
  document.getElementById('planet-eccentricity').innerText = planet.eccentricity;
  document.getElementById('planet-inclination').innerText = planet.inclination.toFixed(2) + '°';
  document.getElementById('planet-axial-tilt').innerText = planet.axialTilt ? planet.axialTilt + '°' : '0°';
  document.getElementById('planet-temp').innerText = (planet.avgTemp - 273) + '°C';
  document.getElementById('planet-escape').innerText = (planet.escape / 1000).toFixed(1) + ' km/s';

 

  let factsData = [
    { label: 'Mass', value: `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg` },
    { label: 'Surface gravity', value: `${planet.gravity} m/s²` },
    { label: 'Density', value: `${planet.density} g/cm³` },
    { label: 'Axial tilt', value: planet.axialTilt ? `${planet.axialTilt}°` : '0°' }
  ];
  
  let factsHtml = '';
  for (let i = 0; i < factsData.length; i++) {
    factsHtml += `
      <li class="flex items-start">
        <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
        <span class="text-slate-300">${factsData[i].label}: ${factsData[i].value}</span>
      </li>
    `;
  }
  document.getElementById('planet-facts').innerHTML = factsHtml;
}

const planetRelativeMasses = {
  mercury: '0.055',
  venus: '0.815',
  earth: '1.000',
  mars: '0.107',
  jupiter: '317.829',
  saturn: '95.161',
  uranus: '14.536',
  neptune: '17.148'
};

function getMassRelative(planet) {
  let key = planet.englishName.toLowerCase();
  return planetRelativeMasses[key] || '1.000';
}

function displayPlanetComparison() {
  const tbody = document.getElementById('planet-comparison-tbody');
  if (!tbody) return;

  const tableColors = {
    mercury: '#6b7280',
    venus: '#fb923c',
    earth: '#3b82f6',
    mars: '#ef4444',
    jupiter: '#fdba74',
    saturn: '#fde047',
    uranus: '#22d3ee',
    neptune: '#2563eb'
  };

  let tableHtml = '';
  for (let i = 0; i < allPlanets.length; i++) {
    let planet = allPlanets[i];
    let key = planet.englishName.toLowerCase();
    let distanceAU = (planet.semimajorAxis / 149598023).toFixed(2);
    let diameter = (planet.meanRadius * 2).toFixed(0);
    let diameterStr = Number(diameter).toLocaleString('en-US');
    let massRelative = getMassRelative(planet);
  

    let orbitStr = planet.sideralOrbit < 365 ? planet.sideralOrbit.toFixed(0) + ' days' : `${(planet.sideralOrbit / 365.25).toFixed(1)} years`;
    let moonsCount = planet.moons ? planet.moons.length : 0;
    
    let typeLabel = 'Terrestrial';
    let badgeBg = '#f9731680';
    let badgeColor = '#fb923c';

    if (['jupiter', 'saturn'].includes(key)) {
      typeLabel = 'Gas Giant';
      badgeBg = '#a855f780';
      badgeColor = '#c084fc';
    } else if (['uranus', 'neptune'].includes(key)) {
      typeLabel = 'Ice Giant';
      badgeBg = '#3b82f680';
      badgeColor = '#60a5fa';
    }

    const rowClass = key === 'earth' 
      ? 'hover:bg-slate-800/30 transition-colors bg-blue-500/5' 
      : 'hover:bg-slate-800/30 transition-colors';

    const color = tableColors[key] || '#6b7280';

    tableHtml += `
      <tr class="${rowClass}">
        <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">
          <div class="flex items-center space-x-2 md:space-x-3">
            <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ${color}"></div>
            <span class="font-semibold text-sm md:text-base whitespace-nowrap">${planet.englishName}</span>
          </div>
        </td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${distanceAU}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${diameterStr}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${massRelative}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${orbitStr}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">${moonsCount}</td>
        <td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">
          <span class="px-2 py-1 rounded text-xs" style="background-color: ${badgeBg}; color: ${badgeColor}">
            ${typeLabel}
          </span>
        </td>
      </tr>
    `;
  }
  tbody.innerHTML = tableHtml;
}


getPlanets();

let navLinks = document.querySelectorAll('.nav-link');
let sections = document.querySelectorAll('.app-section');
let sidebarToggle = document.getElementById('sidebar-toggle');
let sidebar = document.getElementById('sidebar');


if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener('click', function() {
    sidebar.classList.toggle('sidebar-open');
  });
}


for (let i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener('click', function(e) {
    e.preventDefault();
    let target = navLinks[i].getAttribute('data-section');
    
  

    for (let j = 0; j < sections.length; j++) {
      if (sections[j].getAttribute('data-section') === target) {
        sections[j].classList.remove('hidden');
      } else {
        sections[j].classList.add('hidden');
      }
    }



    for (let j = 0; j < navLinks.length; j++) {
      navLinks[j].classList.remove('bg-blue-500/10', 'text-blue-400');
      navLinks[j].classList.add('text-slate-300', 'hover:bg-slate-800');
    }
    navLinks[i].classList.add('bg-blue-500/10', 'text-blue-400');
    navLinks[i].classList.remove('text-slate-300', 'hover:bg-slate-800');



    if (sidebar) {
      sidebar.classList.remove('sidebar-open');
    }
  });
}