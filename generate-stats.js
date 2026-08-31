const fs = require('fs');

const githubOrg = "MelogneStudio";
const since = new Date();
since.setDate(since.getDate() - 90);

async function generateStats() {
    try {
        console.log(`Fetching repositories for ${githubOrg}...`);
        const repoResponse = await fetch(`https://api.github.com/users/${githubOrg}/repos?per_page=100&type=owner`);
        if (!repoResponse.ok) throw new Error(`Unable to load repositories: ${repoResponse.statusText}`);
        const repos = await repoResponse.json();

        console.log(`Fetching commits for ${repos.length} repositories...`);
        let totalCommits = 0;

        for (const repo of repos) {
            try {
                const commitsResponse = await fetch(`${repo.commits_url.replace("{/sha}", "")}?since=${since.toISOString()}&per_page=100`);
                if (commitsResponse.ok) {
                    const commits = await commitsResponse.json();
                    totalCommits += commits.length;
                }
            } catch (e) {
                console.error(`Error fetching commits for ${repo.name}: ${e.message}`);
            }
        }

        const stats = {
            repoCount: repos.length,
            commitCount: totalCommits,
            updatedAt: new Date().toISOString()
        };

        fs.writeFileSync('stats.json', JSON.stringify(stats, null, 2));
        console.log("Successfully generated stats.json");
    } catch (error) {
        console.error("Error generating stats:", error);
        process.exit(1);
    }
}

generateStats();
