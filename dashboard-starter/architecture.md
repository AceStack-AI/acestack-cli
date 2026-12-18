# Architecture

The dashboard receives a fixed eligible workspace collection and an event export. The period helper defines the time boundary. The metric builder produces one numerator and denominator from stable workspace IDs without mutating the source. The SQL or event pipeline that supplies the export is outside the exercise.
