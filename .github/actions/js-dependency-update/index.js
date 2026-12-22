const core = require('@actions/core');
const { exec } = require('@actions/exec');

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

async function run()
{
    const baseBranch   = core.getInput("base-branch");
    const targetBranch = core.getInput("target-branch");
    const workDir      = core.getInput("working-directory");
    const ghToken      = core.getInput("gh-token");
    const debug        = core.getBooleanInput("debug");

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

    core.info(`[js-dependency-update] : base branch is ${baseBranch}`);
    core.info(`[js-dependency-update] : target branch is ${targetBranch}`);
    core.info(`[js-dependency-update] : working directory is ${workDir}`);

    await exec.exec("npm update", [], {
        cwd: workDir,
    });

    const gitStatus = await exec.getExecOutput(
        'git status -s package*.json',
        [],
        {
            cwd: workingDir,
        }
    );

    if (gitStatus.stdout.length > 0) {
        core.info('[js-dependency-update] : There are updates available!');
    } else {
        core.info('[js-dependency-update] : No updates at this point in time.');
    }

    core.info('This is my first custom js action.');
}

run();
