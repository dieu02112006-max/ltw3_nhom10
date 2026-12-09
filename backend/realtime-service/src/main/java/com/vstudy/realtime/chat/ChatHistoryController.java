package com.vstudy.realtime.chat;

import com.vstudy.common.dto.ApiResponse;
import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rooms/{roomId}/chat")
public class ChatHistoryController {
    private final ChatService chatService;

    public ChatHistoryController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping
    public ApiResponse<List<ChatMessageResponse>> history(
            @PathVariable Long roomId,
            @RequestParam(defaultValue = "50") int limit,
            Principal principal) {
        return ApiResponse.ok(chatService.history(roomId, Long.valueOf(principal.getName()), limit));
    }
}
