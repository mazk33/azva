export const analyticsEvents = {
  assessmentCreated: "assessment_created",
  wizardStepCompleted: "wizard_step_completed",
  scenarioChanged: "scenario_changed",
  assessmentPublished: "assessment_published",
  exportCreated: "export_created",
} as const;

// Send opaque IDs and enums only. Never send company names, evidence,
// financial inputs, process descriptions, or free-form notes to analytics.
