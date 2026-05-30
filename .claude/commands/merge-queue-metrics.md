# Merge Queue Metrics

Analyze the merge queue health for this repository using the GitHub API.

## Steps

1. Get the repository owner and name from git remote
2. Fetch recent merge queue workflow runs using:
   ```
   gh api repos/{owner}/{repo}/actions/runs --paginate -q '.workflow_runs[] | select(.event == "merge_group")'
   ```
3. Analyze the last 50-100 runs and calculate:
   - **Total runs**: Number of merge queue CI runs
   - **Success rate**: Percentage of runs that succeeded
   - **Failure rate**: Percentage of runs that failed (indicates batch failures)
   - **Average duration**: Mean time for merge queue CI runs
   - **P95 duration**: 95th percentile duration (useful for timeout tuning)

4. Provide recommendations based on the data:
   - If failure rate > 20%: Suggest lowering "max PRs to merge"
   - If average duration is well below the timeout setting: Suggest lowering timeout
   - If success rate is very high (>95%): Suggest increasing batch size for better throughput

5. Show a summary table with the metrics and any actionable recommendations

## Output format

Present findings in a clear summary with:
- A metrics table
- Trend observations (if enough data)
- Specific tuning recommendations with rationale
