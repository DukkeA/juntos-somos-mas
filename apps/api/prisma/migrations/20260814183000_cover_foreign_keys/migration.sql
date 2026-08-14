SET search_path TO app, extensions;

CREATE INDEX "publications_canonicalPublicationId_idx"
ON "publications"("canonicalPublicationId");

CREATE INDEX "community_signals_userId_idx"
ON "community_signals"("userId");

CREATE INDEX "abuse_reports_reporterId_idx"
ON "abuse_reports"("reporterId");

CREATE INDEX "moderation_actions_actorId_idx"
ON "moderation_actions"("actorId");
