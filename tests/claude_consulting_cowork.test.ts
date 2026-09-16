import { describe, expect, it } from "vitest";
import { accessWindowHoursRemaining, accessWindowStatus, activities, averageConfidence, canReleaseExternally, clients, failingIntegrationCount, healthyClientCount, heroMetrics, inferenceHookAllowsModelAccess, inferenceHookReviews, integrations, playbooks, readinessGates, validationReviews, workspaceAccessReviews } from "../src/lib/demo-data";

describe("claude consulting cowork demo data", () => {
  it("contains eight fictional consulting clients", () => {
    expect(clients).toHaveLength(8);
    expect(clients.every((client) => client.company.length > 6)).toBe(true);
  });

  it("models the requested Claude, MCP, QuickBooks, and JobTread stack", () => {
    const stack = clients.flatMap((client) => client.stack);
    expect(stack).toContain("Claude");
    expect(stack).toContain("MCP");
    expect(stack).toContain("QuickBooks Online");
    expect(stack).toContain("JobTread");
  });

  it("keeps client ids unique", () => {
    expect(new Set(clients.map((client) => client.id)).size).toBe(clients.length);
  });

  it("uses realistic confidence scores", () => {
    expect(clients.every((client) => client.confidenceScore >= 60 && client.confidenceScore <= 100)).toBe(true);
  });

  it("calculates average confidence from client data", () => {
    const computed = Math.round(clients.reduce((sum, client) => sum + client.confidenceScore, 0) / clients.length);
    expect(averageConfidence).toBe(computed);
  });

  it("tracks at least ten guarded integrations", () => {
    expect(integrations.length).toBeGreaterThanOrEqual(10);
    expect(integrations.every((integration) => integration.guardedActions.length > 0)).toBe(true);
  });

  it("references only known clients from integrations", () => {
    const clientIds = new Set(clients.map((client) => client.id));
    expect(integrations.every((integration) => clientIds.has(integration.clientId))).toBe(true);
  });

  it("has a failing integration for urgent remediation storytelling", () => {
    expect(failingIntegrationCount).toBe(1);
    expect(integrations.some((integration) => integration.status === "failing")).toBe(true);
  });

  it("contains human-gated playbooks for risky actions", () => {
    expect(playbooks.length).toBeGreaterThanOrEqual(8);
    expect(playbooks.filter((playbook) => playbook.humanApproval).length).toBeGreaterThan(4);
    expect(playbooks.filter((playbook) => playbook.risk === "high").every((playbook) => playbook.humanApproval)).toBe(true);
  });

  it("keeps playbook success rates in safe ranges", () => {
    expect(playbooks.every((playbook) => playbook.successRate >= 60 && playbook.successRate <= 100)).toBe(true);
  });

  it("surfaces governance evidence and review SLAs for every playbook", () => {
    expect(playbooks.every((playbook) => playbook.governanceEvidence.length > 20)).toBe(true);
    expect(playbooks.every((playbook) => playbook.reviewSlaHours > 0 && playbook.reviewSlaHours <= 24)).toBe(true);
  });

  it("keeps high-risk playbooks on same-day review SLAs", () => {
    const highRiskPlaybooks = playbooks.filter((playbook) => playbook.risk === "high");
    expect(highRiskPlaybooks.every((playbook) => playbook.humanApproval && playbook.reviewSlaHours <= 4)).toBe(true);
  });

  it("provides a consulting activity stream", () => {
    expect(activities).toHaveLength(8);
    expect(activities.some((activity) => activity.type === "alert")).toBe(true);
    expect(activities.some((activity) => activity.type === "configuration")).toBe(true);
  });

  it("builds five hero metrics for the dashboard", () => {
    expect(heroMetrics).toHaveLength(5);
    expect(heroMetrics.map((metric) => metric.label)).toContain("Human-gated playbooks");
  });

  it("counts healthy clients from the source collection", () => {
    expect(healthyClientCount).toBe(clients.filter((client) => client.status === "healthy").length);
  });
});

describe("validation reviews", () => {
  it("tracks evidence-backed validation reviews for Claude outputs", () => {
    const clientIds = new Set(clients.map((client) => client.id));
    expect(validationReviews.length).toBeGreaterThanOrEqual(3);
    expect(validationReviews.every((review) => clientIds.has(review.clientId))).toBe(true);
    expect(validationReviews.every((review) => review.evidenceAnchors.length >= 2)).toBe(true);
  });

  it("keeps high-risk validation reviews human-owned and time-bound", () => {
    const highRiskReviews = validationReviews.filter((review) => review.risk === "high");
    expect(highRiskReviews.length).toBeGreaterThan(0);
    expect(highRiskReviews.every((review) => review.reviewer.length > 3)).toBe(true);
    expect(highRiskReviews.every((review) => review.dueInHours <= 4)).toBe(true);
    expect(highRiskReviews.every((review) => review.decisionGuardrail.length > 20)).toBe(true);
  });

  it("keeps client-facing Claude outputs tied to fresh citation checks", () => {
    const highRiskReviews = validationReviews.filter((review) => review.risk === "high");
    expect(highRiskReviews.every((review) => review.citationVerification === "verified")).toBe(true);
    expect(highRiskReviews.every((review) => review.sourceCheckedHoursAgo <= review.dueInHours)).toBe(true);
    expect(validationReviews.every((review) => review.sourceVerificationNote.toLowerCase().includes("source"))).toBe(true);
  });

  it("keeps stale or incomplete citation packets out of ready status", () => {
    const incompleteReviews = validationReviews.filter((review) => review.citationVerification !== "verified");
    expect(incompleteReviews.length).toBeGreaterThan(0);
    expect(incompleteReviews.every((review) => review.status !== "ready")).toBe(true);
    expect(incompleteReviews.every((review) => review.sourceCheckedHoursAgo > review.dueInHours)).toBe(true);
  });

  it("ties blocked client-facing actions to auditable approval trails", () => {
    const highRiskReviews = validationReviews.filter((review) => review.risk === "high");
    const incompleteReviews = validationReviews.filter((review) => review.citationVerification !== "verified");

    expect(validationReviews.every((review) => review.approvalTrail.ticketId.length >= 8)).toBe(true);
    expect(validationReviews.every((review) => review.approvalTrail.blockedAction.length > 10)).toBe(true);
    expect(highRiskReviews.every((review) => review.approvalTrail.status === "captured")).toBe(true);
    expect(incompleteReviews.every((review) => review.approvalTrail.status !== "captured")).toBe(true);
  });

  it("requires claim-level source checks for every review packet", () => {
    expect(validationReviews.every((review) => review.claimChecks.length >= 2)).toBe(true);
    expect(
      validationReviews.every((review) => review.claimChecks.every((check) => review.evidenceAnchors.includes(check.sourceAnchor)))
    ).toBe(true);
    expect(validationReviews.every((review) => review.claimChecks.every((check) => check.owner === review.reviewer))).toBe(true);
    expect(validationReviews.every((review) => review.claimChecks.every((check) => check.sourceLocator.length > 12))).toBe(true);
    expect(validationReviews.every((review) => review.claimChecks.every((check) => /(?:line|lines|rows|items|paragraph|field)/i.test(check.sourceLocator)))).toBe(true);
  });

  it("blocks ready status when claim checks still need refresh", () => {
    const readyReviews = validationReviews.filter((review) => review.status === "ready");
    const incompleteReviews = validationReviews.filter((review) => review.citationVerification !== "verified");

    expect(readyReviews.every((review) => review.claimChecks.every((check) => check.status === "verified"))).toBe(true);
    expect(incompleteReviews.every((review) => review.claimChecks.some((check) => check.status !== "verified"))).toBe(true);
  });

  it("captures an explicit human decision rationale for every validation review", () => {
    expect(validationReviews.every((review) => typeof review.reviewDecision === "string" && review.reviewDecision.length > 0)).toBe(true);
    expect(validationReviews.every((review) => typeof review.decisionRationale === "string" && review.decisionRationale.length > 20)).toBe(true);
  });

  it("makes accountable human reviewer roles explicit", () => {
    const validRoles = ["project-manager", "operations-supervisor", "claims-adjuster"];

    expect(validationReviews.every((review) => validRoles.includes(review.reviewerRole))).toBe(true);
    expect(validationReviews.every((review) => review.reviewerRole.length > 0)).toBe(true);
    expect(new Set(validationReviews.map((review) => review.reviewerRole)).size).toBe(3);
    expect(validationReviews.filter((review) => review.risk === "high").every((review) => review.reviewerRole.length > 0)).toBe(true);
  });

  it("records model and output provenance for every validation review", () => {
    expect(validationReviews.every((review) => review.provenance.modelVersion.length > 5)).toBe(true);
    expect(validationReviews.every((review) => review.provenance.promptVersion.length > 5)).toBe(true);
    expect(validationReviews.every((review) => !Number.isNaN(Date.parse(review.provenance.generatedAt)))).toBe(true);
    expect(validationReviews.every((review) => review.provenance.outputLogRef.startsWith("trace://"))).toBe(true);
    expect(new Set(validationReviews.map((review) => review.provenance.outputLogRef)).size).toBe(validationReviews.length);
  });

  it("keeps incomplete evidence packets from being approved for the next step", () => {
    const readyReviews = validationReviews.filter((review) => review.status === "ready");
    const incompleteReviews = validationReviews.filter((review) => review.citationVerification !== "verified");

    expect(readyReviews.length).toBeGreaterThan(0);
    expect(incompleteReviews.length).toBeGreaterThan(0);
    expect(readyReviews.every((review) => review.reviewDecision === "approved-for-next-step")).toBe(true);
    expect(incompleteReviews.every((review) => review.reviewDecision !== "approved-for-next-step")).toBe(true);
  });
});

describe("workspace access reviews", () => {
  it("documents what Claude can see and draft for known clients", () => {
    const clientIds = new Set(clients.map((client) => client.id));

    expect(workspaceAccessReviews.length).toBeGreaterThanOrEqual(3);
    expect(workspaceAccessReviews.every((review) => clientIds.has(review.clientId))).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.dataScope.length >= 2)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.allowedActions.length > 0)).toBe(true);
  });

  it("keeps high-impact Claude actions blocked behind named owners", () => {
    const highImpactTerms = ["publish", "send", "payment", "bill", "client", "schedule"];

    expect(workspaceAccessReviews.every((review) => review.owner.length > 3)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.reviewedHoursAgo <= 24)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.blockedActions.length >= 2)).toBe(true);
    expect(
      workspaceAccessReviews.every((review) =>
        review.blockedActions.some((action) => highImpactTerms.some((term) => action.toLowerCase().includes(term)))
      )
    ).toBe(true);
  });

  it("time-boxes Claude tool access with least-privilege rationale", () => {
    const highRiskReviews = workspaceAccessReviews.filter((review) => review.risk === "high");

    expect(workspaceAccessReviews.every((review) => review.accessExpiresInHours > 0 && review.accessExpiresInHours <= 24)).toBe(true);
    expect(highRiskReviews.every((review) => review.accessExpiresInHours <= 8)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.leastPrivilegeRationale.toLowerCase().includes("read-only"))).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.leastPrivilegeRationale.toLowerCase().includes("approval"))).toBe(true);
  });

  it("records named trust checks for MCP connector tool output", () => {
    expect(workspaceAccessReviews.every((review) => review.connectorTrust.reviewedBy === review.owner)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.connectorTrust.connector.length > 3)).toBe(true);
    expect(
      workspaceAccessReviews.every((review) => {
        const control = review.connectorTrust.toolOutputControl.toLowerCase();
        return control.includes("untrusted") && control.includes("instructions");
      })
    ).toBe(true);
  });

  it("records an approved tool-description baseline for every connector", () => {
    expect(workspaceAccessReviews.every((review) => review.connectorTrust.approvedToolDescriptionVersion.length > 12)).toBe(true);
    expect(
      workspaceAccessReviews
        .filter((review) => !review.connectorTrust.metadataChangedSinceReview)
        .every((review) => review.connectorTrust.metadataChangeResponse === "continue-monitoring")
    ).toBe(true);
  });

  it("blocks connectors whose tool metadata changed after approval", () => {
    const driftedReviews = workspaceAccessReviews.filter((review) => review.connectorTrust.metadataChangedSinceReview);

    expect(driftedReviews.length).toBeGreaterThan(0);
    expect(driftedReviews.every((review) => review.connectorTrust.status !== "verified")).toBe(true);
    expect(driftedReviews.every((review) => review.connectorTrust.metadataChangeResponse === "block-until-reapproved")).toBe(true);
    expect(driftedReviews.every((review) => review.connectorTrust.untrustedContentAction === "block-connector")).toBe(true);
  });

  it("shows exact tool inputs before MCP invocation decisions", () => {
    expect(workspaceAccessReviews.every((review) => review.connectorTrust.invocationPreflight.requestedOperation.length > 10)).toBe(true);
    expect(workspaceAccessReviews.every((review) => review.connectorTrust.invocationPreflight.displayedInputs.length >= 2)).toBe(true);
    expect(
      workspaceAccessReviews.every((review) =>
        review.connectorTrust.invocationPreflight.displayedInputs.every((input) => input.includes("="))
      )
    ).toBe(true);
  });

  it("keeps unconfirmed and drifted MCP invocations blocked", () => {
    const unconfirmed = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.consentStatus !== "confirmed"
    );
    const confirmed = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.consentStatus === "confirmed"
    );
    const drifted = workspaceAccessReviews.filter((review) => review.connectorTrust.metadataChangedSinceReview);

    expect(unconfirmed.length).toBeGreaterThan(0);
    expect(confirmed.length).toBeGreaterThan(0);
    expect(unconfirmed.every((review) => review.connectorTrust.invocationPreflight.consentTicket === null)).toBe(true);
    expect(confirmed.every((review) => (review.connectorTrust.invocationPreflight.consentTicket?.length ?? 0) >= 8)).toBe(true);
    expect(drifted.every((review) => review.connectorTrust.invocationPreflight.consentStatus === "blocked")).toBe(true);
  });

  it("requires a minimized egress plan before MCP tool calls", () => {
    for (const review of workspaceAccessReviews) {
      const preflight = review.connectorTrust.invocationPreflight;
      const displayedFields = preflight.displayedInputs.map((input) => input.split("=")[0]).sort();

      expect(preflight.egressReview.destination.length).toBeGreaterThan(12);
      expect(preflight.egressReview.approvedFields.slice().sort()).toEqual(displayedFields);
      expect(preflight.egressReview.redactedFields.length).toBeGreaterThan(0);
    }
  });

  it("requires named, verified destinations before minimized egress approval", () => {
    const approved = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.egressReview.decision === "approved-minimized"
    );
    const unresolvedDestinations = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.egressReview.destinationVerification !== "verified"
    );

    expect(approved.length).toBeGreaterThan(0);
    expect(unresolvedDestinations.length).toBeGreaterThan(0);
    expect(
      workspaceAccessReviews.every((review) => {
        const egress = review.connectorTrust.invocationPreflight.egressReview;
        return egress.destinationOwner.length > 8 && egress.approvedEndpoint.includes(".");
      })
    ).toBe(true);
    expect(approved.every((review) => review.connectorTrust.invocationPreflight.egressReview.destinationVerification === "verified")).toBe(true);
    expect(unresolvedDestinations.every((review) => review.connectorTrust.invocationPreflight.egressReview.decision !== "approved-minimized")).toBe(true);
  });

  it("blocks sensitive or unconfirmed egress from being treated as approved", () => {
    const approved = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.egressReview.decision === "approved-minimized"
    );
    const unconfirmed = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.consentStatus !== "confirmed"
    );
    const financial = workspaceAccessReviews.filter(
      (review) => review.connectorTrust.invocationPreflight.egressReview.dataClassification === "financial"
    );

    expect(approved.length).toBeGreaterThan(0);
    expect(unconfirmed.length).toBeGreaterThan(0);
    expect(financial.length).toBeGreaterThan(0);
    expect(
      approved.every(
        (review) =>
          review.connectorTrust.status === "verified" &&
          !review.connectorTrust.metadataChangedSinceReview &&
          review.connectorTrust.invocationPreflight.consentStatus === "confirmed"
      )
    ).toBe(true);
    expect(unconfirmed.every((review) => review.connectorTrust.invocationPreflight.egressReview.decision !== "approved-minimized")).toBe(true);
    expect(financial.every((review) => review.connectorTrust.invocationPreflight.egressReview.decision === "blocked")).toBe(true);
  });

  it("keeps durable audit evidence for every MCP invocation decision", () => {
    const auditEvents = workspaceAccessReviews.map(
      (review) => review.connectorTrust.invocationPreflight.auditEvidence
    );

    expect(new Set(auditEvents.map((event) => event.requestId)).size).toBe(auditEvents.length);
    expect(auditEvents.every((event) => event.actor.length > 3)).toBe(true);
    expect(auditEvents.every((event) => !Number.isNaN(Date.parse(event.loggedAt)))).toBe(true);
    expect(auditEvents.every((event) => event.evidenceReference.includes(event.requestId))).toBe(true);
  });

  it("records denied or held outcomes when consent or egress is unresolved", () => {
    const unresolved = workspaceAccessReviews.filter((review) => {
      const preflight = review.connectorTrust.invocationPreflight;
      return preflight.consentStatus !== "confirmed" || preflight.egressReview.decision !== "approved-minimized";
    });

    expect(unresolved.length).toBeGreaterThan(0);
    expect(unresolved.every((review) => review.connectorTrust.invocationPreflight.auditEvidence.outcome !== "completed")).toBe(true);
  });

  it("blocks or quarantines unresolved connector content before tool use", () => {
    const unresolvedReviews = workspaceAccessReviews.filter((review) => review.connectorTrust.status !== "verified");

    expect(unresolvedReviews.length).toBeGreaterThan(0);
    expect(unresolvedReviews.every((review) => review.connectorTrust.untrustedContentAction === "block-connector")).toBe(true);
    expect(unresolvedReviews.every((review) => review.blockedActions.length >= 2)).toBe(true);
  });

  it("does not mix approved drafting work with blocked execution actions", () => {
    expect(
      workspaceAccessReviews.every((review) =>
        review.allowedActions.every((allowedAction) => !review.blockedActions.includes(allowedAction))
      )
    ).toBe(true);
  });

  it("requires a named second reviewer for every MCP invocation audit", () => {
    const auditEvents = workspaceAccessReviews.map(
      (review) => review.connectorTrust.invocationPreflight.auditEvidence
    );

    expect(auditEvents.every((event) => event.auditReview.reviewer.length > 3)).toBe(true);
    expect(auditEvents.every((event) => event.auditReview.reviewer !== event.actor)).toBe(true);
    expect(auditEvents.every((event) => event.auditReview.reviewedHoursAgo <= 72)).toBe(true);
  });

  it("escalates denied or held invocation outcomes instead of closing the log", () => {
    const auditEvents = workspaceAccessReviews.map(
      (review) => review.connectorTrust.invocationPreflight.auditEvidence
    );
    const unresolved = auditEvents.filter((event) => event.outcome !== "completed");
    const completed = auditEvents.filter((event) => event.outcome === "completed");

    expect(unresolved.length).toBeGreaterThan(0);
    expect(completed.length).toBeGreaterThan(0);
    expect(unresolved.every((event) => event.auditReview.followUp !== "none-required")).toBe(true);
    expect(completed.every((event) => event.auditReview.followUp === "none-required")).toBe(true);
    expect(auditEvents.every((event) => event.auditReview.note.length > 20)).toBe(true);
  });

  it("makes Cowork telemetry gaps visible instead of implying complete central audit coverage", () => {
    const incompleteCoverage = workspaceAccessReviews.filter((review) => review.auditCoverage !== "complete");

    expect(workspaceAccessReviews.some((review) => review.auditCoverage === "complete")).toBe(true);
    expect(incompleteCoverage.some((review) => review.auditCoverage === "partial")).toBe(true);
    expect(incompleteCoverage.some((review) => review.auditCoverage === "unavailable")).toBe(true);
    expect(incompleteCoverage.every((review) => /telemetry|compliance|coverage/i.test(review.auditCoverageNote))).toBe(true);
    expect(incompleteCoverage.every((review) => review.connectorTrust.invocationPreflight.auditEvidence.outcome !== "completed")).toBe(true);
  });
});

describe("access grant expiry enforcement", () => {
  it("computes access window status from review age and expiry window", () => {
    expect(accessWindowStatus({ reviewedHoursAgo: 2, accessExpiresInHours: 4 })).toBe("active");
    expect(accessWindowStatus({ reviewedHoursAgo: 6, accessExpiresInHours: 6 })).toBe("active");
    expect(accessWindowStatus({ reviewedHoursAgo: 18, accessExpiresInHours: 12 })).toBe("expired");
    expect(accessWindowHoursRemaining({ reviewedHoursAgo: 18, accessExpiresInHours: 12 })).toBe(-6);
  });

  it("surfaces expired grants alongside active ones", () => {
    const expired = workspaceAccessReviews.filter((review) => accessWindowStatus(review) === "expired");
    const active = workspaceAccessReviews.filter((review) => accessWindowStatus(review) === "active");

    expect(expired.length).toBeGreaterThan(0);
    expect(active.length).toBeGreaterThan(0);
    expect(expired.length + active.length).toBe(workspaceAccessReviews.length);
  });

  it("prevents expired grants from reusing confirmed consent or approved egress", () => {
    const expired = workspaceAccessReviews.filter((review) => accessWindowStatus(review) === "expired");

    expect(expired.every((review) => review.connectorTrust.invocationPreflight.consentStatus !== "confirmed")).toBe(true);
    expect(expired.every((review) => review.connectorTrust.invocationPreflight.consentTicket === null)).toBe(true);
    expect(expired.every((review) => review.connectorTrust.invocationPreflight.egressReview.decision !== "approved-minimized")).toBe(true);
    expect(expired.every((review) => review.connectorTrust.invocationPreflight.auditEvidence.outcome !== "completed")).toBe(true);
  });

  it("keeps active grants inside their access windows with fresh consent evidence", () => {
    const active = workspaceAccessReviews.filter((review) => accessWindowStatus(review) === "active");

    expect(active.every((review) => accessWindowHoursRemaining(review) >= 0)).toBe(true);
    expect(active.some((review) => review.connectorTrust.invocationPreflight.consentStatus === "confirmed")).toBe(true);
  });
});

describe("connector credential boundaries", () => {
  it("records a credential boundary review for every workspace connector", () => {
    for (const review of workspaceAccessReviews) {
      const credential = review.credentialReview;
      expect(credential.issuedFor.length).toBeGreaterThan(6);
      expect(credential.presentedTo.length).toBeGreaterThan(6);
      expect(credential.reviewedBy.length).toBeGreaterThan(3);
      expect(credential.note.length).toBeGreaterThan(20);
    }
  });

  it("blocks connectors that pass through downstream SaaS credentials", () => {
    const passThrough = workspaceAccessReviews.filter((review) => review.credentialReview.passesThroughDownstreamCredentials);

    expect(passThrough.length).toBeGreaterThan(0);
    expect(passThrough.every((review) => review.credentialReview.audienceVerification === "blocked")).toBe(true);
    expect(passThrough.every((review) => review.connectorTrust.status !== "verified")).toBe(true);
    expect(passThrough.every((review) => review.connectorTrust.invocationPreflight.egressReview.decision === "blocked")).toBe(true);
  });

  it("keeps audience-verified connectors on connector-scoped tokens only", () => {
    const verified = workspaceAccessReviews.filter((review) => review.credentialReview.audienceVerification === "verified");

    expect(verified.length).toBeGreaterThan(0);
    expect(verified.every((review) => !review.credentialReview.passesThroughDownstreamCredentials)).toBe(true);
    expect(verified.every((review) => review.credentialReview.issuedFor === review.credentialReview.presentedTo)).toBe(true);
  });

  it("keeps unresolved audience checks from being treated as verified", () => {
    const unresolved = workspaceAccessReviews.filter((review) => review.credentialReview.audienceVerification === "needs-review");

    expect(unresolved.length).toBeGreaterThan(0);
    expect(unresolved.every((review) => review.connectorTrust.invocationPreflight.consentStatus !== "confirmed")).toBe(true);
  });
});

describe("readiness gates", () => {
  it("assigns six readiness categories per client", () => {
    const clientIds = new Set(clients.map((c) => c.id));
    const categories = new Set(readinessGates.map((g) => g.category));
    expect(categories.size).toBe(6);
    for (const clientId of clientIds) {
      expect(readinessGates.filter((g) => g.clientId === clientId)).toHaveLength(6);
    }
  });

  it("references only known clients", () => {
    const clientIds = new Set(clients.map((c) => c.id));
    expect(readinessGates.every((g) => clientIds.has(g.clientId))).toBe(true);
  });

  it("has unique gate ids", () => {
    expect(new Set(readinessGates.map((g) => g.id)).size).toBe(readinessGates.length);
  });

  it("has all gates passed for healthy clients", () => {
    const healthyClientIds = clients
      .filter((c) => c.status === "healthy")
      .map((c) => c.id);
    for (const clientId of healthyClientIds) {
      const gates = readinessGates.filter((g) => g.clientId === clientId);
      expect(gates.every((g) => g.status === "passed")).toBe(true);
    }
  });

  it("includes blocked gates for the blocked client", () => {
    const blockedClientIds = clients
      .filter((c) => c.status === "blocked")
      .map((c) => c.id);
    expect(blockedClientIds.length).toBeGreaterThan(0);
    for (const clientId of blockedClientIds) {
      const gates = readinessGates.filter((g) => g.clientId === clientId);
      expect(gates.some((g) => g.status === "blocked")).toBe(true);
    }
  });

  it("explains why every blocked gate is stuck", () => {
    const blockedGates = readinessGates.filter((g) => g.status === "blocked");
    expect(blockedGates.length).toBeGreaterThan(0);
    expect(blockedGates.every((g) => g.blockedBy && g.blockedBy.length > 0)).toBe(true);
  });

  it("uses valid status and category values", () => {
    const validStatuses = ["passed", "in_progress", "blocked", "not_started"];
    const validCategories = ["data_quality", "security", "integration", "governance", "team_training", "scope_discipline"];
    expect(readinessGates.every((g) => validStatuses.includes(g.status))).toBe(true);
    expect(readinessGates.every((g) => validCategories.includes(g.category))).toBe(true);
  });
});

describe("audit evidence and governance readiness", () => {
  it("requires complete audit logs before high-risk MCP actions", () => {
    const highRiskReviews = workspaceAccessReviews.filter((review) => review.risk === "high");

    for (const review of highRiskReviews) {
      const auditEvidence = review.connectorTrust.invocationPreflight.auditEvidence;
      expect(auditEvidence.requestId.length).toBeGreaterThan(8);
      expect(auditEvidence.actor.length).toBeGreaterThan(3);
      expect(auditEvidence.auditReview.reviewer).not.toBe(auditEvidence.actor);
      expect(auditEvidence.auditReview.note.length).toBeGreaterThan(20);
    }
  });

  it("tracks governance readiness for high-risk Claude workspace actions", () => {
    const highRiskWorkspaceReviews = workspaceAccessReviews.filter((review) => review.risk === "high");

    for (const review of highRiskWorkspaceReviews) {
      const governanceGates = readinessGates.filter(
        (g) => g.clientId === review.clientId && g.category === "governance"
      );
      expect(governanceGates.length).toBeGreaterThan(0);
      const gateStatus = governanceGates[0].status;
      expect(["passed", "in_progress", "blocked"]).toContain(gateStatus);
      if (gateStatus !== "passed") {
        expect(review.accessExpiresInHours).toBeLessThanOrEqual(8);
      }
    }
  });

  it("blocks unreviewed audit outcomes from completing without escalation", () => {
    const auditEvents = workspaceAccessReviews.map(
      (review) => review.connectorTrust.invocationPreflight.auditEvidence
    );
    const unreviewedEvents = auditEvents.filter((event) => event.auditReview.reviewedHoursAgo > 72);

    expect(unreviewedEvents.length).toBeGreaterThanOrEqual(0);
    unreviewedEvents.forEach((event) => {
      expect(event.outcome).not.toBe("completed");
      expect(event.auditReview.followUp).not.toBe("none-required");
    });
  });
});

describe("pre-model policy checks", () => {
  it("ties every inference inspection to a known client and policy record", () => {
    const clientIds = new Set(clients.map((client) => client.id));

    expect(inferenceHookReviews).toHaveLength(3);
    expect(inferenceHookReviews.every((review) => clientIds.has(review.clientId))).toBe(true);
    expect(inferenceHookReviews.every((review) => review.policyVersion.length > 8)).toBe(true);
    expect(inferenceHookReviews.every((review) => review.reviewedBy.length > 3)).toBe(true);
    expect(inferenceHookReviews.every((review) => !Number.isNaN(Date.parse(review.loggedAt)))).toBe(true);
    expect(inferenceHookReviews.every((review) => review.note.length > 30)).toBe(true);
  });

  it("keeps allowed, review-required, and blocked model-boundary outcomes visible", () => {
    expect(inferenceHookReviews.some((review) => review.decision === "allowed")).toBe(true);
    expect(inferenceHookReviews.some((review) => review.decision === "review-required")).toBe(true);
    expect(inferenceHookReviews.some((review) => review.decision === "blocked")).toBe(true);
    expect(inferenceHookReviews.filter((review) => review.decision !== "allowed").every((review) => review.matchedSignals.length > 0)).toBe(true);
    expect(inferenceHookReviews.find((review) => review.decision === "allowed")?.matchedSignals).toHaveLength(0);
  });

  it("uses the inspection decision as a functional model-access gate", () => {
    expect(inferenceHookAllowsModelAccess({ decision: "allowed" })).toBe(true);
    expect(inferenceHookAllowsModelAccess({ decision: "review-required" })).toBe(false);
    expect(inferenceHookAllowsModelAccess({ decision: "blocked" })).toBe(false);

    const heldReviews = inferenceHookReviews.filter((review) => review.decision !== "allowed");
    expect(heldReviews.every((review) => !inferenceHookAllowsModelAccess(review))).toBe(true);
  });

  it("keeps sensitive payloads out of model context until findings are resolved", () => {
    const sensitiveReviews = inferenceHookReviews.filter((review) => review.dataClassification !== "operational");

    expect(sensitiveReviews.length).toBeGreaterThan(0);
    expect(sensitiveReviews.every((review) => review.decision !== "allowed")).toBe(true);
    expect(sensitiveReviews.every((review) => review.note.toLowerCase().includes("before") || review.note.toLowerCase().includes("denied"))).toBe(true);
  });
});

describe("external release gates", () => {
  it("keeps validation completion separate from external release authorization", () => {
    const highRiskReviews = validationReviews.filter((review) => review.risk === "high");

    expect(highRiskReviews.length).toBeGreaterThan(0);
    expect(highRiskReviews.every((review) => review.externalReleaseGate.owner === review.reviewer)).toBe(true);
    expect(highRiskReviews.every((review) => review.externalReleaseGate.status === "blocked-pending-release-approval")).toBe(true);
    expect(highRiskReviews.every((review) => !canReleaseExternally(review))).toBe(true);
  });

  it("requires explicit release readiness in addition to a captured approval trail", () => {
    const releaseGate = {
      owner: "Jordan Hale",
      status: "ready-for-external-action" as const,
      action: "Release owner approved the final client-facing send."
    };

    expect(
      canReleaseExternally({
        status: "ready",
        externalReleaseGate: releaseGate,
        approvalTrail: { status: "captured" }
      })
    ).toBe(true);
    expect(
      canReleaseExternally({
        status: "ready",
        externalReleaseGate: releaseGate,
        approvalTrail: { status: "pending-review" }
      })
    ).toBe(false);
  });
});
