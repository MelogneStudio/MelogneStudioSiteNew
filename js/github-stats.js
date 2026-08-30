const githubOrg = "MelogneStudio";
const since = new Date();
since.setDate(since.getDate() - 90);

async function loadGitHubStats() {
    try {
        const response = await fetch(`https://api.github.com/users/${githubOrg}/repos?per_page=100&type=owner`);
        if (!response.ok) throw new Error("Unable to load repositories");
        const repos = await response.json();
        document.getElementById("repo-count").textContent = repos.length;
        const counts = await Promise.all(repos.map(async (repo) => {
            const commits = await fetch(`${repo.commits_url.replace("{/sha}", "")}?since=${since.toISOString()}&per_page=100`);
            return commits.ok ? (await commits.json()).length : 0;
        }));
        document.getElementById("commit-count").textContent = counts.reduce((total, count) => total + count, 0);
    } catch {
        document.getElementById("repo-count").textContent = "—";
        document.getElementById("commit-count").textContent = "—";
    }
}

loadGitHubStats();
