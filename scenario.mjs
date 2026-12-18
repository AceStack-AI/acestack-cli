import projects from './project-scenarios.json' with { type: 'json' };

export const scenario = Object.freeze({
    id: 'retrieve-current-policy',
    version: 1,
    baselineSha: '93cc860e31d23a5321367119408ba2ae456ea07b',
    title: 'Retrieve the current policy',
    role: 'AI Product Engineer',
    durationMinutes: 40,
    aiPolicy: 'optional',
    requirements: [
        'Resolve the latest revision for each policy before filtering inactive rows and matching query terms.',
        'Keep one result per policy. Rank by hits and break ties by policy ID.',
        'Preserve response shape and limits. Add one regression check and explain the evidence in your defense.',
    ],
    followUps: [
        'What happens when the newest revision is a retirement with no text?',
        'Which test proves a retired revision can never win retrieval?',
        'How would you detect stale citations after a rollout?',
    ],
});

const evaluationScenario = Object.freeze({
    id: 'guard-cohort-rollout',
    version: 1,
    baselineSha: '67cfaaf6be91aeae150258f20fbc0eb42a94e1b0',
    title: 'Guard a cohort rollout',
    role: 'AI Evaluation Engineer',
    family: 'AI Evaluation and Observability',
    durationMinutes: 45,
    aiPolicy: 'optional',
    requirements: [
        'Pair results by stable case ID within the same cohort and ignore unmatched cases.',
        'Count pass-to-fail transitions independently for each required cohort.',
        'Hold the rollout when a required cohort has insufficient evidence or exceeds its threshold.',
        'Show which regression case supports the decision and explain one limitation of the evaluation.',
    ],
    followUps: [
        'Why can a candidate with a higher overall pass rate still be unsafe to release?',
        'How does a case moved to another cohort affect your denominator and why?',
        'What would you show the operator when a required cohort has zero comparable cases?',
    ],
});

const notificationScenario = Object.freeze({
    id: 'retry-notifications-once',
    version: 1,
    baselineSha: '134b485bbe764ef7d80645090d53a2b2c0e364ed',
    title: 'Recover notification delivery',
    role: 'AI-native Software Engineer',
    family: 'Notification and Queue Service',
    durationMinutes: 45,
    aiPolicy: 'optional',
    requirements: [
        'Use the stable notification ID to skip repeats within and across batches.',
        'Mark a job completed only after the delivery adapter succeeds.',
        'Return an ordered outcome per job and continue after a temporary failure.',
        'Add a regression case and explain the risk between delivery and recording completion.',
    ],
    followUps: [
        'Which observation shows that the failed notification can be delivered by a later batch?',
        'What failure can still cause repetition between delivery and recording completion?',
        'What would an operator need to diagnose a backlog of retryable notifications?',
    ],
});

const supportScenario = Object.freeze({
    id: 'verify-support-handoff',
    version: 1,
    baselineSha: '0510602b2c5e3d613ff7985636eb15c94ae0319d',
    title: 'Verify a support handoff',
    role: 'AI Product Engineer',
    family: 'AI Customer Support',
    durationMinutes: 45,
    aiPolicy: 'optional',
    requirements: [
        'Accept the supported intent and clarify when the order reference is missing.',
        'Hand off a missing or unavailable lookup and report conflicting evidence distinctly.',
        'Answer only with status that is present and matches in both systems.',
        'Add coverage for ambiguous input and name a signal you would monitor after release.',
    ],
    followUps: [
        'What is the difference between an uncertain intent and an unverified shipment status?',
        'How could you tell when the new clarification request makes support worse?',
        'What evidence would justify answering safely when the two systems disagree?',
    ],
});

const orderScenario = Object.freeze({
    id: 'amend-order-before-cutoff',
    version: 1,
    baselineSha: '9e6a03e363be97abf96eed5f74b46202b81e151e',
    title: 'Amend an order before cutoff',
    role: 'AI-native Software Engineer',
    family: 'E-commerce and Order Management',
    durationMinutes: 45,
    aiPolicy: 'optional',
    requirements: [
        'Apply the denial precedence for closed, late, stale and unavailable edits.',
        'Treat equality with the cutoff as expired and use the supplied server timestamp.',
        'Return a new order snapshot on success without mutating the original order.',
        'Add a regression case and explain the conditional write needed by the caller.',
    ],
    followUps: [
        'Why does the result change when the request arrives exactly at the cutoff?',
        'Which version must the storage layer compare when it persists the amendment?',
        'Why should the client refresh the order after a conflict?',
    ],
});

const commonBaselinePaths = ['README.md', 'package.json', 'src', 'test'];
const setupPaths = ['LICENSE', 'package-lock.json', 'architecture.md', 'config.example.json', 'scenario.json'];
const preparedBaselinePaths = [...commonBaselinePaths, ...setupPaths];
const definitions = [
    {
        brief: scenario,
        starter: './starter/',
        baselinePaths: commonBaselinePaths,
        supplementalPaths: setupPaths,
        requiredSources: ['src/retrieve.mjs', 'src/answer.mjs'],
        checkFollowUps: {
            failing: 'The public checks still report a failure. Which failing case separates revision selection from result ranking, and what observation would rule one out?',
            passing: 'The current diff passes the public checks. What condition did you change, and what additional input would fail if retrieval still selected a retired policy?',
        },
    },
    {
        brief: evaluationScenario,
        starter: './evaluation-starter/',
        baselinePaths: preparedBaselinePaths,
        requiredSources: ['src/release-gate.mjs', 'src/report.mjs'],
        checkFollowUps: {
            failing: 'The public checks still report a failure. Which failing cohort shows the largest difference between global improvement and a safe rollout?',
            passing: 'The current diff passes the public checks. Which further fixture would reveal a denominator error when the baseline and candidate share few cases?',
        },
    },
    {
        brief: notificationScenario,
        starter: './notification-starter/',
        baselinePaths: preparedBaselinePaths,
        requiredSources: ['src/worker.mjs', 'src/delivery-result.mjs'],
        checkFollowUps: {
            failing: 'The public checks still report a failure. Which case distinguishes a repeated delivery from a retryable failure that stopped the batch?',
            passing: 'The current diff passes the public checks. What failure between sending and saving completion could still cause a duplicate, and how would you test for it?',
        },
    },
    {
        brief: supportScenario,
        starter: './support-starter/',
        baselinePaths: preparedBaselinePaths,
        requiredSources: ['src/decision.mjs', 'src/contract.mjs'],
        checkFollowUps: {
            failing: 'The public checks still report a failure. Which case proves that confidence cannot substitute for verified status?',
            passing: 'The current diff passes the public checks. What would you log to tell a needless handoff from a handoff caused by conflicting evidence?',
        },
    },
    {
        brief: orderScenario,
        starter: './orders-starter/',
        baselinePaths: preparedBaselinePaths,
        requiredSources: ['src/amendment.mjs', 'src/result.mjs'],
        checkFollowUps: {
            failing: 'The public checks still report a failure. Which input isolates the cutoff comparison from the order status check?',
            passing: 'The current diff passes the public checks. How would you prove that two requests that read one version cannot both commit a change?',
        },
    },
    {
        brief: Object.freeze({
            id: "measure-active-workspaces",
            version: 1,
            baselineSha: "064d326a79eea0b7c1634fe9f1d358e141b9c8b9",
            title: "Measure active workspaces",
            role: "AI Product Engineer",
            family: "SaaS Dashboard",
            durationMinutes: 45,
            aiPolicy: 'optional',
            requirements: [
                "Include each eligible workspace once and exclude workspaces created at or after the end of the window.",
                "Count a workspace as active if it has a feature_used event within the half-open interval from startMs inclusive to endMs exclusive.",
                "Ignore events from unknown workspaces. Return the numerator, denominator and ratio. Return null for the ratio when the denominator is zero.",
                "Keep the existing result shape and explain how late-arriving events affect a recomputed period.",
            ],
            followUps: [
                "What will change when late events arrive, and how would you let users distinguish a provisional metric from a final one?",
                "Which case separates an eligible workspace from an event that merely arrived during the period?",
            ],
        }),
        starter: "./dashboard-starter/",
        baselinePaths: preparedBaselinePaths,
        requiredSources: ["src/summary.mjs","src/period.mjs"],
        checkFollowUps: {
            failing: "The public checks still report a failure. Which case separates an eligible workspace from an event that merely arrived during the period?",
            passing: "The current diff passes the public checks. What will change when late events arrive, and how would you let users distinguish a provisional metric from a final one?",
        },
    },
    {
        brief: Object.freeze({
            id: "reconcile-synthetic-settlements",
            version: 1,
            baselineSha: "e3d5fa47938ea27305ad5241251a5e630d1cbcdb",
            title: "Reconcile synthetic settlement events",
            role: "AI-native Software Engineer",
            family: "Payment and Webhook Service",
            durationMinutes: 45,
            aiPolicy: 'optional',
            requirements: [
                "Reconcile only the known settlement ID and supported event types. A delivery for another settlement does not update the result.",
                "Advance only to a strictly greater sequence number. Keep the original state object unchanged.",
                "Repeated event IDs retain their first accepted meaning. The output records unique applied IDs in application order.",
                "Preserve the reducer signature and explain how an application would persist the checkpoint between deliveries.",
            ],
            followUps: [
                "How would storing an applied-event checkpoint with the current revision keep a retry consistent after an interrupted process?",
                "Which replay verifies that delivery order cannot override the fixture sequence?",
            ],
        }),
        starter: "./settlements-starter/",
        baselinePaths: preparedBaselinePaths,
        requiredSources: ["src/reconcile.mjs","src/accepted-events.mjs"],
        checkFollowUps: {
            failing: "The public checks still report a failure. Which replay verifies that delivery order cannot override the fixture sequence?",
            passing: "The current diff passes the public checks. How would storing an applied-event checkpoint with the current revision keep a retry consistent after an interrupted process?",
        },
    },
    {
        brief: Object.freeze({
            id: "publish-reviewed-content-revision",
            version: 1,
            baselineSha: "de0c14338e55c2e9614709f77c4c0e522ea523f8",
            title: "Publish only the reviewed content revision",
            role: "AI Product Engineer",
            family: "AI Content Platform",
            durationMinutes: 45,
            aiPolicy: 'optional',
            requirements: [
                "Select the latest edit per requested locale and use only the editor decision matching that exact revision and locale.",
                "A later rejection for the same revision supersedes an earlier approval. Review timestamps determine ordering.",
                "Return a clear reason for a missing draft or a draft without a current approval. Return the approved draft unchanged when eligible.",
                "Add coverage for one edited translation and explain what a reviewer should see before approving again.",
            ],
            followUps: [
                "What information would you show the editor when a reviewed translation is edited again?",
                "Which fixture distinguishes an approved locale from an approved version?",
            ],
        }),
        starter: "./content-starter/",
        baselinePaths: preparedBaselinePaths,
        requiredSources: ["src/publish.mjs","src/locale.mjs"],
        checkFollowUps: {
            failing: "The public checks still report a failure. Which fixture distinguishes an approved locale from an approved version?",
            passing: "The current diff passes the public checks. What information would you show the editor when a reviewed translation is edited again?",
        },
    },
    {
        brief: Object.freeze({
            id: "shape-mcp-tool-results",
            version: 1,
            baselineSha: "7d6928aea777c82877cb15cfeb7a12560b8ca965",
            title: "Preserve MCP tool result semantics",
            role: "Agent Engineer",
            family: "MCP and Tool Integration",
            durationMinutes: 45,
            aiPolicy: 'optional',
            requirements: [
                "Return the existing valid tool descriptor for tools/list.",
                "Use the declared releaseId string to look up a fixture. Return text and structured release details on success.",
                "Return a tool result with isError for a well-formed lookup with no matching release. Return a JSON-RPC parameter error for invalid arguments and an unknown-tool error for unlisted tools.",
                "Keep request IDs and distinguish a notification from a request. Add an error-handling test.",
            ],
            followUps: [
                "How would a tool client choose whether to retry, clarify the user request, or show that data is missing?",
                "Which public case distinguishes a valid input with an absent release from an invalid tool invocation?",
            ],
        }),
        starter: "./tool-bridge-starter/",
        baselinePaths: preparedBaselinePaths,
        requiredSources: ["src/dispatch.mjs","src/catalog.mjs","src/server.mjs"],
        checkFollowUps: {
            failing: "The public checks still report a failure. Which public case distinguishes a valid input with an absent release from an invalid tool invocation?",
            passing: "The current diff passes the public checks. How would a tool client choose whether to retry, clarify the user request, or show that data is missing?",
        },
    },
    {
        brief: Object.freeze({
            id: "resume-approved-agent-draft",
            version: 1,
            baselineSha: "0d869eab3fabdda52de6065a3c9e37b0ccb9e3d5",
            title: "Resume the approved agent draft",
            role: "Agent Engineer",
            family: "Agent Orchestration",
            durationMinutes: 45,
            aiPolicy: 'optional',
            requirements: [
                "Schedule only when the snapshot has an approval matching the current draft version.",
                "Once a run ID is attached to the approved draft, return the existing run on retries.",
                "Treat missing approval and approval of an older draft as different reasons to wait.",
                "Return a proposed transition without mutating input. Explain where a caller must make the transition atomic.",
            ],
            followUps: [
                "What could still cause two schedules if callers evaluate the same snapshot concurrently, and what step needs to be atomic?",
                "Which observed transition shows that an approval did not apply to the draft that was scheduled?",
            ],
        }),
        starter: "./orchestration-starter/",
        baselinePaths: preparedBaselinePaths,
        requiredSources: ["src/resume.mjs","src/states.mjs"],
        checkFollowUps: {
            failing: "The public checks still report a failure. Which observed transition shows that an approval did not apply to the draft that was scheduled?",
            passing: "The current diff passes the public checks. What could still cause two schedules if callers evaluate the same snapshot concurrently, and what step needs to be atomic?",
        },
    },
];

export const getPublicStarter = ({ id, baselineSha, publicStarter }) => publicStarter ?? ({
    repositoryUrl: `https://github.com/AceStack-AI/${id}`,
    tag: 'training-v1',
    baselineSha,
});

const exercises = [...definitions, ...projects];
export const listScenarios = () => exercises.map(({ brief }) => ({ ...brief, starter: getPublicStarter(brief) }));
export const getScenarioDefinition = (id) => exercises.find(({ brief }) => brief.id === id);
