const API = "http://43.207.190.100:30001/complaints";

const form = document.getElementById("complaintForm");
const complaintList = document.getElementById("complaintList");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

let allComplaints = [];

// Submit complaint
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const subject = document.getElementById("subject").value.trim();
    const description = document.getElementById("description").value.trim();

    try {
        const response = await fetch(API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                subject,
                description
            })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert("Complaint submitted successfully!");

        form.reset();
        loadComplaints();

    } catch (error) {
        alert("Unable to connect to backend.");
    }
});

// Load complaints
async function loadComplaints() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Failed to load complaints");
        }

        allComplaints = await response.json();

        updateDashboard();
        displayComplaints();

    } catch (error) {
        complaintList.innerHTML =
            `<tr><td colspan="6">Unable to load complaints. Check backend.</td></tr>`;
    }
}

// Update dashboard counts
function updateDashboard() {
    document.getElementById("totalCount").textContent =
        allComplaints.length;

    document.getElementById("pendingCount").textContent =
        allComplaints.filter(c => c.status === "Pending").length;

    document.getElementById("resolvedCount").textContent =
        allComplaints.filter(c => c.status === "Resolved").length;
}

// Display complaints
function displayComplaints() {
    complaintList.innerHTML = "";

    const search = searchInput.value.toLowerCase();
    const filter = statusFilter.value;

    const filtered = allComplaints.filter(c => {
        const matchesSearch =
            [c.name, c.subject, c.description, String(c.id)]
                .some(value => value.toLowerCase().includes(search));

        const matchesStatus =
            filter === "All" || c.status === filter;

        return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
        complaintList.innerHTML =
            `<tr><td colspan="6">No complaints found.</td></tr>`;
        return;
    }

    filtered.forEach(c => {
        const row = document.createElement("tr");

        const values = [
            c.id,
            c.name,
            c.subject,
            c.description
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Status
        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.className = `status ${c.status}`;
        badge.textContent = c.status;

        statusCell.appendChild(badge);
        row.appendChild(statusCell);

        // Actions
        const actionCell = document.createElement("td");

        const statusButton = document.createElement("button");

        statusButton.className =
            `action-btn ${c.status === "Pending" ? "resolve-btn" : "reopen-btn"}`;

        statusButton.textContent =
            c.status === "Pending" ? "Resolve" : "Reopen";

        statusButton.onclick = () => updateComplaint(c.id,
            c.status === "Pending" ? "Resolved" : "Pending"
        );

        const deleteButton = document.createElement("button");

        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => deleteComplaint(c.id);

        actionCell.append(statusButton, deleteButton);
        row.appendChild(actionCell);

        complaintList.appendChild(row);
    });
}

// Update complaint status
async function updateComplaint(id, status) {
    try {
        const response = await fetch(`${API}/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status })
        });

        if (!response.ok) {
            throw new Error("Update failed");
        }

        await loadComplaints();

    } catch (error) {
        alert("Unable to update complaint.");
    }
}

// Delete complaint
async function deleteComplaint(id) {
    if (!confirm("Are you sure you want to delete this complaint?")) {
        return;
    }

    try {
        const response = await fetch(`${API}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        await loadComplaints();

    } catch (error) {
        alert("Unable to delete complaint.");
    }
}

// Search and filter
searchInput.addEventListener("input", displayComplaints);
statusFilter.addEventListener("change", displayComplaints);

// Initial load
loadComplaints();
