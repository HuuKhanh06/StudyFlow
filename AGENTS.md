# StudyFlow

Use this private repository as the reviewed engineering handoff between personal and team sessions. The deployed study planner lives separately on Sites. Do not assume this checkout contains its application code.

- Work on a focused branch. Start by reading the current issue, README and latest changes. Inspect the diff before sharing.
- Keep academic records, private class links, real schedules, account details, exports and secrets out of Git. Use synthetic examples only.
- Keep a dedicated StudyFlow backend. Never target a different course project. Test schema changes on isolated data before requesting production access.
- Run node tools/check.mjs before each handoff. Report exactly what was tested. For app changes add behavior tests, including preserving progress after deadline edits.
- Hand off via a commit or pull request. Record goal, decision, test result, remaining blocker and next acceptance criterion. Do not copy personal chat history.
- For dependency updates verify vendor, release notes, permissions, license, regression tests and rollback. Never auto-merge a new integration.
