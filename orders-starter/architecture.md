# Architecture

The HTTP layer validates the request and supplies a server timestamp. It reads the order and calls the pure amendment function with the snapshot, requested change and current timestamp.

The function returns an updated snapshot or a denial reason. The persistence layer is responsible for comparing the previous version when writing the new snapshot. That conditional write is outside this small exercise. It prevents two requests that both read the same prior version from silently overwriting one another.

The client uses `version_conflict` to refresh the current state before offering another edit. The cutoff and closed responses tell the client when to remove the edit action.
