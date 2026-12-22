const core   = require('@actions/core');
const exec   = require('@actions/exec');

function validateBranchName(branchName)
{
    let state = false;
    state = /^[a-zA-Z0-9_\-\.\/]+$/.test(branchName);
    return state;
}

function validateDirName(dirName)
{
    let state = false;
    state = /^[a-zA-Z0-9_\-\/]+$/.test(dirName);
    return state;
}

async function setupGit()
{
    await exec.exec(`git config --global user.name "gh-automation"`);
    await exec.exec(`git config --global user.email "gh-automation@email.com"`);
}

async function requestPull(sourceBranch, targetBranch, token)
{
    const owner = 'ivaylolivanov';
    const repo  = 'github-actions-learning-case';

    const response = await fetch(
        `https://github.com/${owner}/${repo}/pulls`,
        {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Accept": "application/vnd.github+json",
                "Content-Type": "application/json",
                "X-GitHub-Api-Version": "2022-11-28"
            },
            body: JSON.stringify({
                title: "Automated Pull Request",
                head: targetBranch,
                base: sourceBranch,
                body: "Pull request created automatically using JavaScript."
            })
        }
    );

    const result = await response.json();
    if (!response.ok)
    {
        throw new Error(`Failed to create PR: ${JSON.stringify(result)}`);
    }

    return result.html_url;
}

async function run()
{
    const baseBranch   = core.getInput("base-branch");
    const targetBranch = core.getInput("target-branch");
    const workDir      = core.getInput("working-directory");
    const ghToken      = core.getInput("gh-token");
    const debug        = core.getBooleanInput("debug");

    const commonExecOpts = {
        cwd: workDir,
    };
    core.setSecret(ghToken);

    if (!validateBranchName(baseBranch))
    {
        core.setFailed(
            'Invalid base-branch name. Branch names should include only characters, numbers, hyphens, underscores, dots, and forward slashes.'
        );
        return;
    }

    if (!validateBranchName(targetBranch))
    {
        core.setFailed(
            'Invalid target-branch name. Branch names should include only characters, numbers, hyphens, underscores, dots, and forward slashes.'
        );
        return;
    }

    if (!validateDirName(workDir))
    {
        core.setFailed(
            'Invalid working-directory name. Directory names should include only characters, numbers, hyphens, underscores, and forward slashes.'
        );
        return;
    }

    core.info(`[js-dependency-update]: base branch is ${baseBranch}`);
    core.info(`[js-dependency-update]: target branch is ${targetBranch}`);
    core.info(`[js-dependency-update]: working directory is ${workDir}`);

    await exec.exec('npm update', [], {
        ...commonExecOpts
    });

    const gitStatus = await exec.getExecOutput(
        'git status -s package*.json',
        [],
        {
            ...commonExecOpts
        }
    );

    if (gitStatus.stdout.length > 0)
    {
        core.info('[js-dependency-update]: There are updates available!');

        const repoUrl = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}`;

        await setupGit();
        await exec.exec(`git checkout -b ${targetBranch}`, [], {
            ...commonExecOpts,
        });
        await exec.exec(`git add -- package.json package-lock.json`, [], {
            ...commonExecOpts,
        });
        await exec.exec(`git commit -m "[AUTO] Update dependencies"`, [], {
            ...commonExecOpts,
        });
        await exec.exec(`git push -u origin ${targetBranch} --force`, [], {
            ...commonExecOpts,
        });

        requestPull(
            baseBranch,
            targetBranch,
            ghToken
        );
    }
    else
    {
        core.info('[js-dependency-update]: No updates at this point in time.');
    }

    core.info('This is my first custom js action.');
}

run();
