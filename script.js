const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearBtn = document.getElementById("clearBtn");
const results = document.getElementById("results");

function getLocalTime(timeZone) {
  if (!timeZone) return "";
  const options = { timeZone: timeZone, hour12: true, hour: "numeric", minute: "numeric" };
  return new Date().toLocaleTimeString("en-US", options);
}

function showPlaces(places) {
  results.innerHTML = "";

  if (places.length === 0) {
    results.innerHTML = '<div class="no-results">No results found. Try beach, temple or country.</div>';
    return;
  }

  places.forEach(function (place) {
    const card = document.createElement("div");
    card.className = "card";

    const time = getLocalTime(place.timeZone);
    const timeHtml = time ? '<p class="time">Local time: ' + time + "</p>" : "";

    card.innerHTML =
      '<img src="' + place.imageUrl + '" alt="' + place.name + '">' +
      '<div class="card-body">' +
        "<h3>" + place.name + "</h3>" +
        "<p>" + place.description + "</p>" +
        timeHtml +
      "</div>";

    results.appendChild(card);
  });
}

function search() {
  const keyword = searchInput.value.trim().toLowerCase();
  if (!keyword) return;

  fetch("travel_recommendation_api.json")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      let places = [];

      if (keyword.startsWith("beach")) {
        places = data.beaches;
      } else if (keyword.startsWith("temple")) {
        places = data.temples;
      } else if (keyword.startsWith("countr")) {
        data.countries.forEach(function (country) {
          places = places.concat(country.cities);
        });
      } else {
        const country = data.countries.find(function (c) {
          return c.name.toLowerCase() === keyword;
        });
        if (country) {
          places = country.cities;
        }
      }

      showPlaces(places);
    })
    .catch(function (error) {
      console.error("Error loading data:", error);
      results.innerHTML = '<div class="no-results">Could not load recommendations.</div>';
    });
}

function clearResults() {
  searchInput.value = "";
  results.innerHTML = "";
}

searchBtn.addEventListener("click", search);
clearBtn.addEventListener("click", clearResults);
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") search();
});