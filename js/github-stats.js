const statsFile = "stats.json";

async function loadGitHubStats() {
    try {
        const response = await fetch(statsFile);
        if (!response.ok) throw new Error("Unable to load stats file");
        const stats = await response.json();
        document.getElementById("repo-count").textContent = stats.repoCount;
        document.getElementById("commit-count").textContent = stats.commitCount;
    } catch (e) {
        console.error("GitHub stats error:", e);
        document.getElementById("repo-count").textContent = "—";
        document.getElementById("commit-count").textContent = "—";
    }
}

loadGitHubStats();
