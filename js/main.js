import { ui, personIcon } from "./ui.js";
import { getNoteIcon, formatDate, getStatus } from "./helpers.js";

// Global değişkenler
const STATE = {
  map: null,
  layer: null,
  clickedCoords: null,
  notes: JSON.parse(localStorage.getItem("notes") || "[]"),
};

// kullanıcının konumuna göre haritayı yükle
window.navigator.geolocation.getCurrentPosition(
  (e) => loadMap([e.coords.latitude, e.coords.longitude]),
  () => loadMap([41.104187, 29.051014]),
);

// harita kurulumunu yap
function loadMap(position) {
  // harita kurulumu
  STATE.map = L.map("map", { zoomControl: false }).setView(position, 11);

  // haritayı arayüze ekle
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
  }).addTo(STATE.map);

  // kontrolcüyü sağ alta taşı
  L.control.zoom({ position: "bottomright" }).addTo(STATE.map);

  // harita üzerinde bir layer oluştur
  STATE.layer = L.layerGroup().addTo(STATE.map);

  // ekrana marker bas
  const marker = L.marker(position, { icon: personIcon }).addTo(STATE.map);

  // marker'a popup ekle
  marker.bindPopup("<b>Buradasın</b>");

  // haritaya tıklanma
  STATE.map.on("click", onMapClick);

  // notları ekrana bas
  renderNoteCards(STATE.notes);
  renderMarker(STATE.notes);
}

function onMapClick(e) {
  console.log(e);

  // son tıklanılan konumu al
  STATE.clickedCoords = [e.latlng.lat, e.latlng.lng];

  // formu aktif et
  ui.aside.classList.add("add");

  // aside güncelle
  ui.asideTitle.textContent = "Yeni Not";
}

// kapat butonuna basıldığında
ui.cancelButton.addEventListener("click", () => {
  //aside alanında add classı kaldır
  ui.aside.classList.remove("add");

  // aside baslığı değiştir
  ui.asideTitle.textContent = "Notlar";
});

// arrow a tıklanıldığında
ui.arrow.addEventListener("click", () => {
  ui.aside.classList.toggle("hide");
});

// form submit edildiğinde
ui.form.addEventListener("submit", (e) => {
  e.preventDefault();

  // formdaki alanlara ve verilerine eriş
  const title = e.target[0].value;
  const date = e.target[1].value;
  const status = e.target[2].value;

  // form alanları bos olmasın
  if (!title || !date || !status) {
    return alert("alanlar boş olamaz");
  }

  // note objesi oluştur
  const newNote = {
    id: new Date().getTime(),
    title,
    date,
    status,
    coords: STATE.clickedCoords,
  };

  // notes dizisine yeni not ekle
  STATE.notes.push(newNote);

  // localStorage güncelle
  localStorage.setItem("notes", JSON.stringify(STATE.notes));

  // ekleme modunu kapat
  ui.aside.classList.remove("add");
  ui.asideTitle.textContent = "Notlar";

  // noktaları ekrana bas
  renderNoteCards(STATE.notes);

  // markerları ekrana bas
  renderMarker(STATE.notes);
});

// not kartlarını ekrana bas
function renderNoteCards(notes) {
  // notes dizisindeki elemanlar kadar dön
  const notesHtml = notes
    .map(
      (note) => `
        <li>
          <div>
            <h3>${note.title}</h3>
            <p>${formatDate(note.date)}</p>
            <p class="status">${getStatus(note.status)}</p>
          </div>
          <div class="icons">
            <i data-id="${note.id}" id="fly-btn" class="bi bi-airplane-fill"></i>
            <i data-id="${note.id}" id="trash-btn" class="bi bi-trash"></i>
          </div>
        </li> `,
    )
    .join(" ");

  // oluşturulan bu html i ekle
  ui.noteList.innerHTML = notesHtml;

  // sil butonlarına eriş
  document.querySelectorAll("#trash-btn").forEach((btn) => {
    // id sine eriş
    const id = +btn.dataset.id;

    // butona tıklanıldığında
    btn.addEventListener("click", () => deleteNote(id));
  });

  // yakınlaş button a tıklanırsa
  document.querySelectorAll("#fly-btn").forEach((btn) => {
    // id ye eriş
    const id = +btn.dataset.id;

    // tıklanma anı
    btn.addEventListener("click", () => flyToNote(id));
  });
}

// yakınlaşa tıklanıldığında
const flyToNote = (id) => {
  // tıklanılan notu bul
  const note = STATE.notes.find((note) => note.id === id);

  STATE.map.flyTo(note.coords, 15);
};

// sil butonuna tıklanırsa
const deleteNote = (id) => {
  // onay al
  if (!confirm("silmek istedigine emin misin?")) return;

  // diziden kaldır
  STATE.notes = STATE.notes.filter((note) => note.id !== id);

  // localStorage güncelle
  localStorage.setItem("notes", JSON.stringify(STATE.notes));

  // arayüzü güncelle
  renderMarker(STATE.notes);
  renderNoteCards(STATE.notes);
};

// markerları işle
function renderMarker(notes) {
  // haritadaki katmana daha önceden eklenmiş marker'ları temizle
  STATE.layer.clearLayers();

  // note dizisini dön her biri için ekrana bas
  notes.forEach((note) => {
    // notun iconu al
    const icon = getNoteIcon(note.status);

    // marker oluştur
    const marker = L.marker(note.coords, { icon }).addTo(STATE.layer);

    // note'ların başlığını popup olarak marker'a ekle
    marker.bindPopup(`<p class="popup">${note.title}<p>`);
  });
}
