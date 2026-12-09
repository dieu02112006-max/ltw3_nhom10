package com.vstudy.realtime.signaling;

import com.fasterxml.jackson.databind.JsonNode;

public record SignalRequest(Long targetUserId, String type, JsonNode payload) {
}
