
// Baza produktów
let items = []; // początkowo pusta tablica produktów
  
let nextId = 1; // licznik globalny ID, zaczyna od 1

let currentSort = "id"; //domyślnie ustawia po ID

// FUNKCJE

// 1. Dodawanie produktu
function addItem({ name, category, price, promoSale = false, promoOff = 0 }) {
  const newItem = {
    id: nextId++, // pobiera aktualny ID, potem zwiększa licznik
    name,
    category,
    price,
    promoSale,
    promoOff
  };

  items.push(newItem);


// Jeżeli jest ustawiony tryb sortowania, zastosuj go
if (currentSort) {
  sortItems(currentSort); // to wykona renderList(sorted)
} else {
  renderList(); // awaryjnie
}
}

const form = document.getElementById("addProductForm");

// --- BLOKOWANIE POLA "RABAT" GDY PRODUKT NIE JEST NA WYPRZEDAŻY ---
const promoCheckbox = form.querySelector('input[name="promoSale"]');
const promoInput = form.querySelector('input[name="promoOff"]');

// Na start pole rabatu jest zablokowane
promoInput.disabled = true;

// Jeśli zaznaczymy/odznaczymy promocję
promoCheckbox.addEventListener("change", () => {
  if (promoCheckbox.checked) {
      promoInput.disabled = false;     // można wpisać rabat
  } else {
      promoInput.disabled = true;      // zablokowane
      promoInput.value = "";           // czyścimy, aby nie przeciekło do logiki
  }
});

form.addEventListener("submit", function(e) {
  e.preventDefault(); //  zapobiega przeładowaniu strony.

  const formData = new FormData(form);
  const name = formData.get("name");
  const category = formData.get("category");
  const price = Number(formData.get("price"));
  const promoSale = formData.get("promoSale") === "on";

    let promoOff = 0;
    if (promoSale) {
        promoOff = Number(formData.get("promoOff")) / 100;
}

  addItem({ name, category, price, promoSale, promoOff });

  form.reset(); // czyścimy formularz
});


// 2. Filtrowanie
function getItemsByCategory(category) {
  return items.filter(item => item.category === category);
}

// 3. Liczenie ceny promocyjnej
function calculatePromoPrice(itemId) {
  const item = items.find(item => item.id === itemId);
  if (!item) return { error: "Nie znaleziono produktu" };

  const newPrice = item.promoSale
   ? item.price - item.price * item.promoOff 
   : item.price;

  return { ...item, newPrice };
}

//  MODYFIKACJA (updateItem)
function updateItem(id, updates = {}) {
  // Sprawdź czy item istnieje
  const existing = items.find(item => item.id === id);
  if (!existing) {
    console.warn(`Nie znaleziono produktu o id=${id}`);
    return null;
  }

  // Walidacja / konwersje jeżeli potrzebne:
  if (updates.price !== undefined) { 
    updates.price = Number(updates.price);
    if (updates.price < 0) updates.price = 0;
  }

  if (updates.promoOff !== undefined) { 
    updates.promoOff = Math.min(Math.max(Number(updates.promoOff), 0), 1);
  }

  if (updates.promoSale !== undefined) {
    updates.promoSale = Boolean(updates.promoSale);
  }

  // Zastąp obiekt nowym, scalając pola
  items = items.map(item =>
    item.id === id ? { ...item, ...updates } : item
  );

  const updated = items.find(el => el.id === id);
  console.log(`Zaktualizowano produkt id=${id}:`);
  sortItems(currentSort)

  return updated;
}
// USUWANIE (deleteItem)
// Ustawia items = items.filter(...) żeby usunąć produkt.
function deleteItem(id) {
  const existing = items.find(item => item.id === id);
  if (!existing) {
    console.warn(`Nie znaleziono produktu o id=${id}.`);
    return null;
  }

  // Usuń i zwróć usunięty element
  items = items.filter(item => item.id !== id);
  console.log(`Usunięto produkt id=${id}:`);
  sortItems(currentSort)

  return existing;
}

// 3) SORTOWANIE TABLICY  = warto motyfikowac kopie tablicy, a nie tablicze, np pierw zmappować
 // --- TWORZYMY KOPIĘ TABLICY PRZEZ MAP() ---
  // każdy element jest przepisywany 1:1 → kopia płaska, nie referencja
//sortowanie, domyślnie ustawione są kryteria

function sortItems(criteria = "id")  {
  currentSort = criteria;
  const sortedList = items.map(item=>({...item})); //to tu idzie mapowanie
  
  switch (criteria) {
    case "name":
      sortedList.sort((a, b) => a.name.localeCompare(b.name));
      break;

    case "price":
      sortedList.sort((a, b) => a.price - b.price);
      break;

    case "category":
        sortedList.sort((a,b) => a.category.localeCompare(b.category));
        break;  

    default:
      sortedList.sort((a, b) => a.id - b.id); // domyślnie sortowanie po ID
  }

  renderList(sortedList); // odśwież kopię tabeli (sorted) po zmianach, nie zmieniamy orginalu
  return sortedList;
}

function renderList(list = items) {
  const tbody = document.querySelector("#productsTable tbody");
  tbody.innerHTML = ""; // czyścimy tabelę

  const fragment = document.createDocumentFragment();

  if (list.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `
    <td colspan="5"style="text-align:center; opacity:0,6;">Brak produktów<td>`;
      fragment.appendChild(row);
      tbody.appendChild(fragment);
      return;
  }

  list.forEach(item => {
      const row = document.createElement("tr");

    const promoPrice = item.promoSale
      ? (item.price - item.price * item.promoOff).toFixed(2)
      : item.price.toFixed(2);

      //Cena promocyjna obliczana jest dynamicznie: price - price * promoOff.
      
    row.innerHTML = `
      <td>${item.id}</td>
      <td>${item.name}</td>
      <td>${item.category}</td>
      <td>${item.price.toFixed(2)}</td>
      <td>${promoPrice}</td>
    `;
    fragment.appendChild(row);
  });
  tbody.appendChild(fragment);
}

// Dodanie PRODUKTU BEZPOŚREDNIO W KODZIE

addItem({
  name: "Kolczyki Płonące serce",
  category: "earrings",
  price: 21,
  promoSale: true,
  promoOff: 0.30
});

addItem({
  name: "Kolczyki Kocie spojrzenie",
  category: "earrings",
  price: 19,
  promoSale: true,
  promoOff: 0.30
});

addItem({
  name: "Kolczyki Ametystowa moc",
  category: "earrings",
  price: 31,
  promoSale: false,
  promoOff: 0
});

addItem({
  name: "Naszyjnik Miecz w dłoni",
  category: "necklaces",
  price: 29,
  promoSale: false,
  promoOff: 0
});

addItem({
  name: "Naszyjnik Zew wilka",
  category: "necklaces",
  price: 26,
  promoSale: false,
  promoOff: 0
});

renderList();

const sortSelect = document.getElementById("sortSelect");

sortSelect.addEventListener("change", () => {
  const selected = sortSelect.value;
  sortItems(selected);
});

// WYŚWIETLANIE WYNIKÓW

console.log("Aktualna lista produktów:");
console.table(items);

console.log("Produkty w kategorii 'clothes':");
console.table(getItemsByCategory("clothes"));

// ----------  TESTY ----------

// 1) Dodajemy produkt w kodzie (przykład)
addItem({ name: "Dodanie nowego produktu", category: "clothes", price: 220, promoSale: true, promoOff: 0.5 });
console.log("Po dodaniu:");
console.table(items);

// 2) Modyfikacja: zmieniamy cenę i nazwę itemu o id=3
updateItem(3, { price: 99, name: "Przykład zmiany" });

// 3) Usuwanie: usuwamy item o id=1
deleteItem(1);

// 4) Sortowanie: sortujemy alfabetycznie
sortItems();

// 5) Pokazanie ceny promocyjnej dla id=1
console.log("Cena promocyjna (id=1):", calculatePromoPrice(1));