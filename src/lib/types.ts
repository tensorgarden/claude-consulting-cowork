export type WorkspaceStatus = "healthy" | "watch" | "blocked" | "launching";

export type IntegrationStatus = "connected" | "needs-review" | "failing" | "planned";

export type AutomationRisk = "low" | "medium" | "high";

export interface ClaudeCoworkClient {
  id: string;
  company: string;
  industry: string;
  stack: string[];
  engagement: "MCP setup" | "AI operating system" | "Workflow rescue" | "Fractional AI lead";
  status: WorkspaceStatus;
  monthlyVolume: number;
  hoursSaved: number;
  confidenceScore: number;
  owner: string;
  nextMilestone: string;
}

export interface IntegrationHealth {
  id: string;
  clientId: string;
  system: "Claude" | "QuickBooks Online" | "JobTread" | "Google Workspace" | "Slack" | "Airtable" | "HubSpot";
  purpose: string;
  status: IntegrationStatus;
  lastSyncMinutesAgo: number;
  errorBudgetUsed: number;
  guardedActions: string[];
}

export interface AutomationPlaybook {
  id: string;
  clientId: string;
  name: string;
  trigger: string;
  humanApproval: boolean;
  risk: AutomationRisk;
  successRate: number;
  averageMinutesSaved: number;
  reviewSlaHours: number;
  governanceEvidence: string;
}

export type ValidationReviewStatus = "ready" | "needs-source" | "blocked";
export type ValidationReviewDecision = "approved-for-next-step" | "held-for-source-refresh" | "blocked-pending-review";
export type ValidationReviewerRole = "project-manager" | "operations-supervisor" | "claims-adjuster";
export type CitationVerification = "verified" | "needs-refresh" | "missing-source";
export type ClaimCheckStatus = "verified" | "needs-refresh" | "missing-source";
export type ApprovalTrailStatus = "captured" | "pending-review" | "escalated";
export type ApprovalTrailSystem = "Slack" | "JobTread" | "HubSpot" | "QuickBooks Online" | "Airtable" | "Google Workspace";

export interface ApprovalTrail {
  system: ApprovalTrailSystem;
  ticketId: string;
  status: ApprovalTrailStatus;
  blockedAction: string;
}

export type ExternalReleaseStatus = "blocked-pending-release-approval" | "blocked-pending-source-refresh" | "ready-for-external-action";

export interface ExternalReleaseGate {
  owner: string;
  status: ExternalReleaseStatus;
  action: string;
}

export type ConnectorTrustStatus = "verified" | "needs-review" | "blocked";
export type UntrustedContentAction = "quarantine-and-review" | "block-connector";
export type MetadataChangeResponse = "continue-monitoring" | "block-until-reapproved";
export type ToolInvocationConsent = "confirmed" | "required" | "blocked";
export type ToolDataClassification = "operational" | "confidential" | "financial";
export type ToolEgressDecision = "approved-minimized" | "review-required" | "blocked";
export type DestinationVerification = "verified" | "needs-review" | "blocked";
export type TokenAudienceVerification = "verified" | "needs-review" | "blocked";
export type AuditCoverageStatus = "complete" | "partial" | "unavailable";

export interface ConnectorCredentialReview {
  issuedFor: string;
  presentedTo: string;
  audienceVerification: TokenAudienceVerification;
  passesThroughDownstreamCredentials: boolean;
  reviewedBy: string;
  reviewedHoursAgo: number;
  note: string;
}

export interface ToolEgressReview {
  destination: string;
  destinationOwner: string;
  approvedEndpoint: string;
  destinationVerification: DestinationVerification;
  dataClassification: ToolDataClassification;
  approvedFields: string[];
  redactedFields: string[];
  decision: ToolEgressDecision;
}

export type ToolInvocationOutcome = "completed" | "denied" | "held-for-review";

export type AuditReviewFollowUp = "none-required" | "escalated-to-owner" | "incident-opened";

export interface ToolInvocationAuditReview {
  reviewer: string;
  reviewedHoursAgo: number;
  followUp: AuditReviewFollowUp;
  note: string;
}

export interface ToolInvocationAuditEvidence {
  requestId: string;
  actor: string;
  loggedAt: string;
  outcome: ToolInvocationOutcome;
  evidenceReference: string;
  auditReview: ToolInvocationAuditReview;
}

export interface ToolInvocationPreflight {
  requestedOperation: string;
  displayedInputs: string[];
  consentStatus: ToolInvocationConsent;
  consentTicket: string | null;
  egressReview: ToolEgressReview;
  auditEvidence: ToolInvocationAuditEvidence;
}

export interface ConnectorTrustReview {
  connector: ApprovalTrailSystem;
  status: ConnectorTrustStatus;
  reviewedBy: string;
  approvedToolDescriptionVersion: string;
  metadataChangedSinceReview: boolean;
  metadataChangeResponse: MetadataChangeResponse;
  toolOutputControl: string;
  untrustedContentAction: UntrustedContentAction;
  invocationPreflight: ToolInvocationPreflight;
}

export type AccessWindowStatus = "active" | "expired";

export interface WorkspaceAccessReview {
  id: string;
  clientId: string;
  dataScope: string[];
  connectorTrust: ConnectorTrustReview;
  credentialReview: ConnectorCredentialReview;
  auditCoverage: AuditCoverageStatus;
  auditCoverageNote: string;
  allowedActions: string[];
  blockedActions: string[];
  owner: string;
  reviewedHoursAgo: number;
  accessExpiresInHours: number;
  leastPrivilegeRationale: string;
  risk: AutomationRisk;
}

export type InferenceHookSurface = "Claude Cowork" | "Claude Code" | "Claude Chat";
export type InferenceHookPayload = "prompt" | "tool-response";
export type InferenceHookDecision = "allowed" | "review-required" | "blocked";

export interface InferenceHookReview {
  id: string;
  clientId: string;
  surface: InferenceHookSurface;
  payload: InferenceHookPayload;
  policyVersion: string;
  decision: InferenceHookDecision;
  dataClassification: ToolDataClassification;
  matchedSignals: string[];
  reviewedBy: string;
  loggedAt: string;
  note: string;
}

export interface ClaimCheck {
  claim: string;
  sourceAnchor: string;
  sourceLocator: string;
  status: ClaimCheckStatus;
  owner: string;
}

export interface OutputProvenance {
  modelVersion: string;
  promptVersion: string;
  generatedAt: string;
  outputLogRef: string;
}

export interface ValidationReview {
  id: string;
  clientId: string;
  artifact: string;
  risk: AutomationRisk;
  reviewer: string;
  reviewerRole: ValidationReviewerRole;
  evidenceAnchors: string[];
  status: ValidationReviewStatus;
  reviewDecision: ValidationReviewDecision;
  decisionRationale: string;
  dueInHours: number;
  decisionGuardrail: string;
  citationVerification: CitationVerification;
  sourceCheckedHoursAgo: number;
  sourceVerificationNote: string;
  claimChecks: ClaimCheck[];
  approvalTrail: ApprovalTrail;
  externalReleaseGate: ExternalReleaseGate;
  provenance: OutputProvenance;
}

export interface ConsultingActivity {
  id: string;
  clientId: string;
  timestamp: string;
  title: string;
  detail: string;
  type: "discovery" | "configuration" | "approval" | "handoff" | "alert";
}

export type ReadinessGateStatus = "passed" | "in_progress" | "blocked" | "not_started";

export type ReadinessGateCategory =
  | "data_quality"
  | "security"
  | "integration"
  | "governance"
  | "team_training"
  | "scope_discipline";

export interface ReadinessGate {
  id: string;
  clientId: string;
  category: ReadinessGateCategory;
  name: string;
  status: ReadinessGateStatus;
  detail: string;
  blockedBy?: string;
}

export interface HeroMetric {
  label: string;
  value: string;
  detail: string;
  tone: "emerald" | "sky" | "violet" | "amber" | "rose";
}
