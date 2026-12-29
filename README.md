# Introduction

This repository is my study case of GitHub Actions.

# My impressions so far
## Workflows
- Created at repository level
- If I have to point something I can liken them to something like classes in the normal programming
  - They can be reused in other workflows 📦️
  - They can use the so called Actions (just officially supplied workflows by other developers)
- For some reasons the workflow repository does not have access to the normal code in the same repository ...

## Jobs
- Run in parallel
- If they run on the officially provided runners, they start from a clean VM

## Steps
- Run sequentially
- Can be other workflows or Actions
- For a step to run multiline script it requires |(pipe) on the run clause
- If a specific directory is required, we use "working-directory"

# Further impressions
## Environmental variables
- Can be defined at different levels: workflow, job and step
- The can overwrite the "global variables", aka. Organization's, Repository's and Environment's variables

## "Global variables", aka. Organization / Repository / Environment
- Depending on the level could be visible by different workflows or even different repositories
- Environments provide options to define global variables that could be switched inside the workflow depending on the usecases
  - Using the keyword "environment"


# Workflow Security
- Just a dummy entry
