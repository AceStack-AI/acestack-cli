# Architecture

- An upstream classifier sends an intent, order reference, and confidence estimate. Its confidence says how certain it was about the intent.
- A lookup gateway supplies verified, current order and carrier statuses for the same shipment. A missing result or a state other than `found` means the assistant lacks usable evidence.
- The decision module returns exactly one action. A response quotes an agreed status. A clarification asks for the order reference. A handoff routes to a human queue with a structured reason.

The exercise tests policy and routing. Use the provided fixtures for the classifier and lookup, so the public checks need no external services.
