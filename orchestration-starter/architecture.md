# Architecture

The planner persists the draft version. A reviewer decision refers to that version. The resume service calculates a next action from the current snapshot, and the caller writes it with a version condition before scheduling any work. The training code is a pure reducer with no live agent or published output.
