const addMemoryButton = document.querySelector(".add-memory");
const memoryContainer = document.querySelector(".memory-container");

const photoInputElement = document.querySelector("#photoInput");
const photoPreviewElement = document.querySelector("#photoPreview");

let currentPhotoPreviewUrl = null;

photoInputElement.addEventListener("change", function() {

    const file = photoInputElement.files[0];

    if (currentPhotoPreviewUrl) {
        URL.revokeObjectURL(currentPhotoPreviewUrl);
        currentPhotoPreviewUrl = null;
    }

    if (file) {

        currentPhotoPreviewUrl = URL.createObjectURL(file);

        photoPreviewElement.src = currentPhotoPreviewUrl;
        photoPreviewElement.style.display = "block";

    } else {

        photoPreviewElement.removeAttribute("src");
        photoPreviewElement.style.display = "none";

    }

});

// Get saved memories from browser storage
let memories = JSON.parse(localStorage.getItem("dearDaysMemories")) || [];
let currentFilter = "all";

// Display memories on the webpage
function displayMemories() {
    memoryContainer.innerHTML = "";
    updateMemoryStats();

    const searchInput = document.querySelector("#searchInput");
const searchText = searchInput.value.toLowerCase();
const selectedCategory =
    document.querySelector("#filterCategory").value;

const filteredMemories = memories.filter(function(memory) {

    const matchesFavourite =
        currentFilter === "all" || memory.favourite === true;

    const matchesSearch =
        memory.title.toLowerCase().includes(searchText) ||
        memory.description.toLowerCase().includes(searchText);

    const matchesCategory =
    selectedCategory === "all" ||
    memory.category === selectedCategory;

return matchesFavourite && matchesSearch && matchesCategory;

});
const sortOrder = document.querySelector("#sortMemories").value;

filteredMemories.sort(function(a, b) {

    const dateA = new Date(
        a.date + " 00:00:00"
    );

    const dateB = new Date(
        b.date + " 00:00:00"
    );

    if (sortOrder === "newest") {
        return dateB.getTime() - dateA.getTime();
    }

    return dateA.getTime() - dateB.getTime();

});
filteredMemories.forEach(function(memory) {

        const newCard = document.createElement("div");
        newCard.classList.add("memory-card");

        const photo = document.createElement("div");
        photo.classList.add("memory-photo");

         if (memory.image) {
             const image = document.createElement("img");
         image.src = memory.image;
         image.alt = memory.title;
         photo.appendChild(image);
          } else {
          photo.textContent = "♡";
          }


        

        const heading = document.createElement("h3");
        heading.textContent = memory.title;

        const favouriteButton = document.createElement("button");

favouriteButton.classList.add("favourite-memory");

favouriteButton.textContent = memory.favourite ? "❤️" : "♡";

favouriteButton.addEventListener("click", function() {

    memory.favourite = !memory.favourite;

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();

});

        const paragraph = document.createElement("p");
        paragraph.textContent = memory.description;

        const date = document.createElement("small");
date.classList.add("memory-date");
date.textContent = memory.date || "";
const category = document.createElement("small");
category.classList.add("memory-category-label");
category.textContent = memory.category || "Personal";


        newCard.appendChild(photo);
        newCard.appendChild(heading);
        newCard.appendChild(favouriteButton);
        newCard.appendChild(paragraph);
        newCard.appendChild(date);
        newCard.appendChild(category);
        const deleteButton = document.createElement("button");

deleteButton.textContent = "Delete";

deleteButton.classList.add("delete-memory");

deleteButton.addEventListener("click", function() {

    memories = memories.filter(function(item) {
        return item !== memory;
    });

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();
});
const editButton = document.createElement("button");

editButton.textContent = "Edit";
editButton.classList.add("edit-memory");

editButton.addEventListener("click", function() {

    const newTitle = prompt("Edit memory title:", memory.title);

    if (newTitle === null || newTitle.trim() === "") {
        return;
    }

    const newDescription = prompt(
        "Edit memory description:",
        memory.description
    );

    if (newDescription === null) {
        return;
    }

    memory.title = newTitle.trim();
    memory.description = newDescription.trim();

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();

});

const buttonContainer = document.createElement("div");
buttonContainer.classList.add("memory-actions");

buttonContainer.appendChild(editButton);
buttonContainer.appendChild(deleteButton);

newCard.appendChild(buttonContainer);

memoryContainer.appendChild(newCard);
    });
}
// New Add Memory Form

const memoryForm = document.querySelector("#memoryForm");
const saveMemoryButton = document.querySelector("#saveMemory");
const cancelMemoryButton = document.querySelector("#cancelMemory");

const memoryTitleInput = document.querySelector("#memoryTitle");
const memoryDescriptionInput = document.querySelector("#memoryDescription");
const memoryDateInput = document.querySelector("#memoryDate");

// Open form
addMemoryButton.addEventListener("click", function() {

    memoryForm.style.display = "block";

    memoryDateInput.value = new Date().toLocaleDateString("en-CA");

});

// Save memory
saveMemoryButton.addEventListener("click", async function() {

    const title = memoryTitleInput.value.trim();
    const description = memoryDescriptionInput.value.trim();
    const dateValue = memoryDateInput.value;

    if (!title || !description || !dateValue) {
        alert("Please fill in all the fields!");
        return;
    }

    let imageData = "";
    const file = photoInputElement.files[0];

    if (file) {

    try {

        imageData = await new Promise((resolve, reject) => {

            const reader = new FileReader();

            reader.onload = function() {
                resolve(reader.result);
            };

            reader.onerror = function() {
                reject(reader.error);
            };

            reader.readAsDataURL(file);

        });

    } catch (error) {

        console.error("Photo upload failed:", error);

        alert("Photo could not be uploaded. Please try again.");

        return;

    }

}

    const selectedDate = new Date(dateValue + "T00:00:00");

    const newMemory = {
        title: title,
        description: description,
        image: imageData,
        category: document.querySelector("#memoryCategory").value,
        date: getFormattedDate(selectedDate)
    };

    memories.push(newMemory);

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();
    renderCalendar();

    memoryTitleInput.value = "";
    memoryDescriptionInput.value = "";
    memoryDateInput.value = "";
    photoInputElement.value = "";
    photoPreviewElement.removeAttribute("src");
    photoPreviewElement.style.display = "none";

    memoryForm.style.display = "none";

    alert("Your memory has been saved! ♡");

});

// Cancel form
cancelMemoryButton.addEventListener("click", function() {

    memoryForm.style.display = "none";

    memoryTitleInput.value = "";
    memoryDescriptionInput.value = "";
    memoryDateInput.value = "";

    photoInputElement.value = "";
    photoPreviewElement.removeAttribute("src");
    photoPreviewElement.style.display = "none";

});

  

// Update Memory Statistics
function updateMemoryStats() {

    document.querySelector("#totalMemories").textContent =
        memories.length;

    document.querySelector("#totalFavourites").textContent =
        memories.filter(function(memory) {
            return memory.favourite === true;
        }).length;

    document.querySelector("#totalPhotos").textContent =
        memories.filter(function(memory) {
            return memory.image && memory.image !== "";
        }).length;
        // Update category counts
document.querySelector("#personalCount").textContent =
    memories.filter(memory => memory.category === "Personal").length;

document.querySelector("#travelCount").textContent =
    memories.filter(memory => memory.category === "Travel").length;

document.querySelector("#birthdayCount").textContent =
    memories.filter(memory => memory.category === "Birthday").length;

document.querySelector("#familyCount").textContent =
    memories.filter(memory => memory.category === "Family").length;

document.querySelector("#friendsCount").textContent =
    memories.filter(memory => memory.category === "Friends").length;
}
// Filter memories by category
const categoryFilter = document.querySelector("#filterCategory");

categoryFilter.addEventListener("change", function() {
    displayMemories();
});

// Show saved memories when page opens
displayMemories();
const showAllButton = document.querySelector("#showAll");
const showFavouritesButton = document.querySelector("#showFavourites");

showAllButton.addEventListener("click", function() {
    currentFilter = "all";
    showAllButton.classList.add("active");
    showFavouritesButton.classList.remove("active");
    displayMemories();
});


showFavouritesButton.addEventListener("click", function() {
    currentFilter = "favourites";
    showFavouritesButton.classList.add("active");
    showAllButton.classList.remove("active");
    displayMemories();
});
const searchInput = document.querySelector("#searchInput");

searchInput.addEventListener("input", function() {
    displayMemories();
});


// Export memories as JSON file
const exportButton = document.querySelector("#exportMemories");

exportButton.addEventListener("click", function() {
    const data = JSON.stringify(memories, null, 2);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "Dear-Days-Memories.json";

    link.click();

    URL.revokeObjectURL(url);
});

// Import memories from JSON backup
const importInput = document.querySelector("#importMemories");

importInput.addEventListener("change", function(event) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const importedMemories = JSON.parse(e.target.result);

            if (
                !Array.isArray(importedMemories) ||
                !importedMemories.every(memory =>
                    memory &&
                    typeof memory.title === "string" &&
                    typeof memory.description === "string" &&
                    typeof memory.date === "string"
                )
            ) {
                alert("Invalid memory backup file!");
                return;
            }

            if (confirm("This will replace your current memories. Continue?")) {
                memories = importedMemories;

                localStorage.setItem(
                    "dearDaysMemories",
                    JSON.stringify(memories)
                );

                displayMemories();
                renderCalendar();

                alert("Memories imported successfully! 💗");
            }

        } catch (error) {
            alert("Could not read this backup file!");
        }

        importInput.value = "";
    };

    reader.readAsText(file);
});


// Memory Calendar

const calendarDays = document.getElementById("calendarDays");
const calendarMonth = document.getElementById("calendarMonth");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const todayButton = document.getElementById("todayButton");
const selectedDateMemories = document.getElementById("selectedDateMemories");

const clearDateSelection = document.getElementById("clearDateSelection");

let currentCalendarDate = new Date();
let selectedCalendarDate = null;

function getFormattedDate(date) {
    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function renderCalendar() {

    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();

    calendarMonth.textContent = currentCalendarDate.toLocaleString("en-US", {
        month: "long",
        year: "numeric"
    });

    calendarDays.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        calendarDays.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= totalDays; day++) {

        const button = document.createElement("button");
        button.textContent = day;

        const selectedDate = new Date(year, month, day);
        if (
    selectedCalendarDate &&
    selectedCalendarDate.getFullYear() === year &&
    selectedCalendarDate.getMonth() === month &&
    selectedCalendarDate.getDate() === day
) {
    button.classList.add("selected");
}
        const formattedDate = getFormattedDate(selectedDate);

        const dayMemories = memories.filter(function(memory) {
            return memory.date === formattedDate;
        });

        if (dayMemories.length > 0) {
            button.classList.add("has-memory");
            button.title = dayMemories.length + " memory/memories";
        }

        button.addEventListener("click", function() {
            selectedCalendarDate = selectedDate;

            document.querySelectorAll(".calendar-days button").forEach(function(dayButton) {
    dayButton.classList.remove("selected");
});

button.classList.add("selected");

            selectedDateMemories.innerHTML = "";

            const heading = document.createElement("h3");
            heading.textContent = formattedDate;

            selectedDateMemories.appendChild(heading);

            if (dayMemories.length === 0) {
                const message = document.createElement("p");
                message.textContent = "No memories on this date ♡";
                selectedDateMemories.appendChild(message);
                return;
            }

            dayMemories.forEach(function(memory) {

                const card = document.createElement("div");

                if (memory.image) {
    const photo = document.createElement("img");

    photo.src = memory.image;
    photo.alt = memory.title;

    photo.style.width = "150px";
    photo.style.borderRadius = "12px";
    photo.style.margin = "10px 0";

    card.appendChild(photo);
}

                const title = document.createElement("h4");
                title.textContent = memory.title;

                const description = document.createElement("p");
                description.textContent = memory.description;

                card.appendChild(title);
                card.appendChild(description);
                const category = document.createElement("p");

category.textContent = "Category: " + (memory.category || "Personal");

card.appendChild(category);

const editBtn = document.createElement("button");
editBtn.textContent = "Edit";

editBtn.addEventListener("click", function() {

    const newTitle = prompt("Edit memory title:", memory.title);

    if (!newTitle || newTitle.trim() === "") return;

    const newDescription = prompt(
        "Edit memory description:",
        memory.description
    );

    if (newDescription === null) return;

    memory.title = newTitle.trim();
    memory.description = newDescription.trim();

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();
    renderCalendar();
    const updatedDayButton = Array.from(
    calendarDays.querySelectorAll("button")
).find(dayButton =>
    Number(dayButton.textContent) === selectedDate.getDate()
);

if (updatedDayButton) {
    updatedDayButton.click();
}

});

const deleteBtn = document.createElement("button");
deleteBtn.textContent = "Delete";

deleteBtn.addEventListener("click", function() {

    if (!confirm("Delete this memory?")) return;

    memories = memories.filter(function(item) {
        return item !== memory;
    });

    localStorage.setItem(
        "dearDaysMemories",
        JSON.stringify(memories)
    );

    displayMemories();
    renderCalendar();

    selectedDateMemories.innerHTML =
        "<h3>Memory deleted ♡</h3>";

});

card.appendChild(editBtn);
card.appendChild(deleteBtn);

                selectedDateMemories.appendChild(card);

            });

        });

        calendarDays.appendChild(button);
    }
}

prevMonth.addEventListener("click", function() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
});

nextMonth.addEventListener("click", function() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
});
todayButton.addEventListener("click", function() {
    currentCalendarDate = new Date();
    renderCalendar();

    selectedDateMemories.innerHTML =
        "<h3>Select a date to see memories ♡</h3>";
});

clearDateSelection.addEventListener("click", function() {

    selectedCalendarDate = null;

    renderCalendar();

    selectedDateMemories.innerHTML =
        "<h3>Select a date to see memories ♡</h3>";

});


renderCalendar();

const backToTopButton = document.getElementById("backToTop");

window.addEventListener("scroll", function() {
    if (window.scrollY > 300) {
        backToTopButton.style.display = "block";
    } else {
        backToTopButton.style.display = "none";
    }
});

backToTopButton.addEventListener("click", function() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
if (localStorage.getItem("dearDaysTheme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

// Switch theme
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Mode";
        localStorage.setItem("dearDaysTheme", "dark");
    } else {
        themeToggle.textContent = "🌙 Dark Mode";
        localStorage.setItem("dearDaysTheme", "light");
    }
});
