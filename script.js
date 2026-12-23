// North Star Bakery - JavaScript for the pre-order list and form validation

// Array of product objects used by the pre-order list
var menuItems = [
  { id: "signature-loaf", name: "Signature Loaf" },
  { id: "country-sourdough", name: "Country Sourdough" },
  { id: "whole-wheat", name: "Whole Wheat Loaf" },
  { id: "baguette", name: "Baguette" },
  { id: "butter-croissant", name: "Butter Croissant" },
  { id: "cinnamon-roll", name: "Cinnamon Roll" },
  { id: "fruit-danish", name: "Fruit Danish" },
  { id: "cookie-box", name: "Cookie Box" },
  { id: "pastry-tray", name: "Pastry Tray" },
  { id: "six-inch-cake", name: "Six-Inch Layer Cake" },
  { id: "eight-inch-cake", name: "Eight-Inch Layer Cake" },
  { id: "cupcakes", name: "Cupcakes" },
  { id: "tiered-cake", name: "Custom Tiered Cake" }
];

// Object that holds the error messages used by the contact form
var errorMessages = {
  name: "Please enter your full name (at least 2 characters).",
  email: "Please enter a valid email address, like name@example.com.",
  phone: "Please use the format 651-555-0142, or leave this blank.",
  requestType: "Please choose a request type.",
  pickupDate: "Please choose a pickup date that is not a Monday.",
  itemDetails: "Please enter at least 10 characters about your order."
};

var STORAGE_KEY = "northStarPreorder";

// ---------- Browser storage helpers ----------

function loadList() {
  var saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    return [];
  }
  try {
    var list = JSON.parse(saved);
    if (Array.isArray(list)) {
      return list;
    }
  } catch (error) {
    return [];
  }
  return [];
}

function saveList(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function findItem(id) {
  for (var i = 0; i < menuItems.length; i++) {
    if (menuItems[i].id === id) {
      return menuItems[i];
    }
  }
  return null;
}

// ---------- Pre-order list on products.html ----------

function toggleItem(id) {
  var list = loadList();
  var position = list.indexOf(id);

  if (position === -1) {
    list.push(id);
  } else {
    list.splice(position, 1);
  }

  saveList(list);
  renderList();
  updateButtons();
}

function removeItem(id) {
  var list = loadList();
  var position = list.indexOf(id);
  if (position !== -1) {
    list.splice(position, 1);
    saveList(list);
    renderList();
    updateButtons();
  }
}

function updateButtons() {
  var list = loadList();
  var buttons = document.querySelectorAll(".add-btn");

  for (var i = 0; i < buttons.length; i++) {
    var button = buttons[i];
    var id = button.getAttribute("data-id");
    if (list.indexOf(id) !== -1) {
      button.textContent = "Added to List";
    } else {
      button.textContent = "Add to Pre-Order List";
    }
  }
}

function renderList() {
  var listElement = document.getElementById("preorder-items");
  var statusElement = document.getElementById("list-status");
  if (!listElement || !statusElement) {
    return;
  }

  var list = loadList();
  listElement.innerHTML = "";

  if (list.length === 0) {
    statusElement.textContent = "Your list is empty. Add items from the menu below.";
    return;
  }

  statusElement.textContent = "You have " + list.length + " item(s) saved for your next pre-order.";

  for (var i = 0; i < list.length; i++) {
    var item = findItem(list[i]);
    if (!item) {
      continue;
    }

    var listItem = document.createElement("li");
    listItem.textContent = item.name + " ";

    var removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("data-id", item.id);

    listItem.appendChild(removeButton);
    listElement.appendChild(listItem);
  }
}

function setUpProductsPage() {
  var buttons = document.querySelectorAll(".add-btn");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      toggleItem(this.getAttribute("data-id"));
    });
  }

  var clearButton = document.getElementById("clear-list");
  if (clearButton) {
    clearButton.addEventListener("click", function () {
      saveList([]);
      renderList();
      updateButtons();
    });
  }

  var listElement = document.getElementById("preorder-items");
  if (listElement) {
    listElement.addEventListener("click", function (event) {
      if (event.target.className === "remove-btn") {
        removeItem(event.target.getAttribute("data-id"));
      }
    });
  }

  renderList();
  updateButtons();
}

// ---------- Form validation and pre-fill on contact.html ----------

function setError(fieldId, message) {
  var errorElement = document.getElementById(fieldId + "-error");
  if (errorElement) {
    errorElement.textContent = message;
  }
}

function clearError(fieldId) {
  setError(fieldId, "");
}

function checkName() {
  var name = document.getElementById("name").value.trim();
  if (name.length < 2) {
    setError("name", errorMessages.name);
    return false;
  }
  clearError("name");
  return true;
}

function checkEmail() {
  var email = document.getElementById("email").value.trim();
  var pattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if (!pattern.test(email)) {
    setError("email", errorMessages.email);
    return false;
  }
  clearError("email");
  return true;
}

function checkPhone() {
  var phone = document.getElementById("phone").value.trim();
  var pattern = /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/;
  if (phone !== "" && !pattern.test(phone)) {
    setError("phone", errorMessages.phone);
    return false;
  }
  clearError("phone");
  return true;
}

function checkRequestType() {
  var requestType = document.getElementById("request-type").value;
  if (requestType === "") {
    setError("request-type", errorMessages.requestType);
    return false;
  }
  clearError("request-type");
  return true;
}

function checkPickupDate() {
  var dateValue = document.getElementById("pickup-date").value;
  if (dateValue === "") {
    setError("pickup-date", errorMessages.pickupDate);
    return false;
  }

  // The bakery is closed on Mondays, so a Monday pickup is not allowed.
  var parts = dateValue.split("-");
  var date = new Date(parts[0], parts[1] - 1, parts[2]);
  if (date.getDay() === 1) {
    setError("pickup-date", errorMessages.pickupDate);
    return false;
  }

  clearError("pickup-date");
  return true;
}

function checkItemDetails() {
  var details = document.getElementById("item-details").value.trim();
  if (details.length < 10) {
    setError("item-details", errorMessages.itemDetails);
    return false;
  }
  clearError("item-details");
  return true;
}

function validateForm() {
  var nameOk = checkName();
  var emailOk = checkEmail();
  var phoneOk = checkPhone();
  var typeOk = checkRequestType();
  var dateOk = checkPickupDate();
  var detailsOk = checkItemDetails();

  return nameOk && emailOk && phoneOk && typeOk && dateOk && detailsOk;
}

function prefillItemDetails() {
  var detailsField = document.getElementById("item-details");
  var note = document.getElementById("storage-note");
  var list = loadList();

  if (!detailsField || list.length === 0) {
    return;
  }

  // Only pre-fill when the textarea is still empty.
  if (detailsField.value.trim() !== "") {
    return;
  }

  var lines = [];
  for (var i = 0; i < list.length; i++) {
    var item = findItem(list[i]);
    if (item) {
      lines.push("- " + item.name);
    }
  }

  detailsField.value = "I would like to pre-order:\n" + lines.join("\n");

  if (note) {
    note.textContent = "We added the " + lines.length + " item(s) from your saved pre-order list below.";
  }
}

function setUpContactPage() {
  var form = document.getElementById("preorder-form");
  if (!form) {
    return;
  }

  prefillItemDetails();

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var successMessage = document.getElementById("form-success");
    if (validateForm()) {
      successMessage.textContent = "Thank you! Your request has been checked and is ready to send.";
    } else {
      successMessage.textContent = "";
    }
  });

  document.getElementById("name").addEventListener("input", checkName);
  document.getElementById("email").addEventListener("input", checkEmail);
  document.getElementById("phone").addEventListener("input", checkPhone);
  document.getElementById("request-type").addEventListener("change", checkRequestType);
  document.getElementById("pickup-date").addEventListener("change", checkPickupDate);
  document.getElementById("item-details").addEventListener("input", checkItemDetails);
}

// ---------- Start the right code for each page ----------

document.addEventListener("DOMContentLoaded", function () {
  setUpProductsPage();
  setUpContactPage();
});
