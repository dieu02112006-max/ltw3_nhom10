package com.vstudy.realtime.presence;

import java.time.Instant;
import java.util.List;

public record PresenceSnapshot(Long roomId, List<PresenceEntry> users, Instant updatedAt) {
}
