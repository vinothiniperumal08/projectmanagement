async function createProject() {
    const token = localStorage.getItem("token");

    if (!token) {
        alert("Please login first!");
        return;
    }

    const title = document.getElementById("projectTitle").value;
    const description = document.getElementById("projectDescription").value;

    if (!title.trim()) {
        alert("Enter project title");
        return;
    }

    try {
        const response = await fetch("/api/projects", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ title, description })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert("Project created successfully!");

        document.getElementById("projectTitle").value = "";
        document.getElementById("projectDescription").value = "";

        loadProjects();

    } catch (error) {
        alert(error.message);
    }
}

async function loadProjects() {
    const token = localStorage.getItem("token");

    if (!token) return;

    const response = await fetch("/api/projects", {
        headers: {
            "Authorization": "Bearer " + token
        }
    });

    const projects = await response.json();

    const container = document.getElementById("projects");
    container.innerHTML = "";

    if (!response.ok) {
        container.textContent = projects.message || "Unable to load projects";
        return;
    }

    projects.forEach(project => {
        const card = document.createElement("div");
        card.className = "project-card";

        const title = document.createElement("h3");
        title.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description || "No description";

        card.append(title, description);
        container.appendChild(card);
    });
}

loadProjects();