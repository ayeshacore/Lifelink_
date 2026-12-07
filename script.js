const donorForm = document.getElementById("donorForm");
const donorTable = document.getElementById("donorTable");
const formMessage = document.getElementById("formMessage");

const totalDonors = document.getElementById("totalDonors");
const availableDonors = document.getElementById("availableDonors");
const unavailableDonors = document.getElementById("unavailableDonors");

const searchName = document.getElementById("searchName");
const searchGroup = document.getElementById("searchGroup");
const searchAvailability = document.getElementById("searchAvailability");
const recordCount = document.getElementById("recordCount");

let donors = [];

try {
    const savedDonors = JSON.parse(localStorage.getItem("lifelinkDonors"));
    donors = Array.isArray(savedDonors) ? savedDonors : [];
} catch (error) {
    donors = [];
}

// SAVE DONORS

function saveDonors() {
    localStorage.setItem("lifelinkDonors", JSON.stringify(donors));
}

// UPDATE DASHBOARD

function updateDashboard() {
    const total = donors.length;

    const available = donors.filter(function(donor) {
        return donor.availability === "1";
    }).length;

    const unavailable = total - available;

    totalDonors.textContent = total;
    availableDonors.textContent = available;
    unavailableDonors.textContent = unavailable;

    updateBloodStock();
}

// UPDATE BLOOD STOCK

function updateBloodStock() {

    const bloodGroups = {
        "A+": "stock-A-plus",
        "B+": "stock-B-plus",
        "O+": "stock-O-plus",
        "AB+": "stock-AB-plus",
        "O-": "stock-O-minus"
    };

    Object.keys(bloodGroups).forEach(function(group) {

        const count = donors.filter(function(donor) {
            return donor.bloodGroup === group &&
                   donor.availability === "1";
        }).length;

        const stockElement = document.getElementById(
            bloodGroups[group]
        );

        if (stockElement) {
            stockElement.textContent = count;
        }
    });
}

// DISPLAY DONORS

function displayDonors() {
    donorTable.innerHTML = "";

    const nameFilter = searchName.value.trim().toLowerCase();
    const groupFilter = searchGroup.value;
    const availabilityFilter = searchAvailability.value;

    const filteredDonors = donors.filter(function(donor) {
        const matchesName = donor.name.toLowerCase().includes(nameFilter);
        const matchesGroup = !groupFilter || donor.bloodGroup === groupFilter;

        const matchesAvailability =
            availabilityFilter === "" ||
            donor.availability === availabilityFilter;

        return matchesName && matchesGroup && matchesAvailability;
    });

    if (filteredDonors.length === 0) {
        donorTable.innerHTML = `
            <tr>
                <td colspan="5" style="text-align:center;padding:25px;">
                    No donor records found.
                </td>
            </tr>
        `;
    }

    filteredDonors.forEach(function(donor) {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = donor.name;

        const groupCell = document.createElement("td");
        const groupBadge = document.createElement("span");
        groupBadge.className = "status unavailable";
        groupBadge.textContent = donor.bloodGroup;
        groupCell.appendChild(groupBadge);

        const ageCell = document.createElement("td");
        ageCell.textContent = donor.age;

        const statusCell = document.createElement("td");
        const statusBadge = document.createElement("span");

        if (donor.availability === "1") {
            statusBadge.className = "status available";
            statusBadge.textContent = "Available";
        } else {
            statusBadge.className = "status unavailable";
            statusBadge.textContent = "Unavailable";
        }

        statusCell.appendChild(statusBadge);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "DELETE";

        deleteButton.addEventListener("click", function() {
            deleteDonor(donor.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(groupCell);
        row.appendChild(ageCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        donorTable.appendChild(row);
    });

    recordCount.textContent =
        filteredDonors.length + " records found";

    updateDashboard();
}

// REGISTER DONOR

donorForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const bloodGroup = document.getElementById("bloodGroup").value;
    const age = Number(document.getElementById("age").value);
    const availability = document.getElementById("availability").value;

    if (name.length < 2) {
        showMessage("Please enter a valid donor name.", false);
        return;
    }

    if (!["A+", "B+", "O+", "AB+", "O-"].includes(bloodGroup)) {
        showMessage("Please select a valid blood group.", false);
        return;
    }

    if (!Number.isInteger(age) || age < 18 || age > 120) {
        showMessage("Please enter an age between 18 and 120.", false);
        return;
    }

    if (availability !== "1" && availability !== "0") {
        showMessage("Please select an availability status.", false);
        return;
    }

    const newDonor = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: name,
        bloodGroup: bloodGroup,
        age: age,
        availability: availability
    };

    donors.push(newDonor);

    saveDonors();
    displayDonors();

    donorForm.reset();

    showMessage("Donor successfully registered!", true);
});

// SHOW FORM MESSAGE

function showMessage(message, success) {
    formMessage.textContent = message;
    formMessage.style.color = success ? "#8ee0a6" : "#ff9b9b";
}

// DELETE DONOR

function deleteDonor(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this donor record?"
    );

    if (!confirmed) {
        return;
    }

    donors = donors.filter(function(donor) {
        return donor.id !== id;
    });

    saveDonors();
    displayDonors();
}

// SEARCH AND FILTER

searchName.addEventListener("input", displayDonors);
searchGroup.addEventListener("change", displayDonors);
searchAvailability.addEventListener("change", displayDonors);

// SCROLL ANIMATIONS

const revealSections = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealSections.forEach(function(section) {
        revealObserver.observe(section);
    });
} else {
    revealSections.forEach(function(section) {
        section.classList.add("visible");
    });
}

// INITIAL DISPLAY

displayDonors();