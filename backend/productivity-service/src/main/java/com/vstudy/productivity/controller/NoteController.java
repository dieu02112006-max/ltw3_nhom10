package com.vstudy.productivity.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.productivity.entity.Note;
import com.vstudy.productivity.repository.NoteRepository;
import com.vstudy.productivity.service.UserIdentity;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notes")
public class NoteController {
    private final NoteRepository notes;private final UserIdentity identity;
    public NoteController(NoteRepository notes,UserIdentity identity){this.notes=notes;this.identity=identity;}
    @GetMapping public ApiResponse<List<Note>> list(@RequestHeader(value="Authorization",required=false) String auth){return ApiResponse.ok(notes.findAllByUserIdOrderByUpdatedAtDesc(identity.requireUserId(auth)));}
    @PostMapping public ResponseEntity<ApiResponse<?>> create(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody NoteRequest request){Long uid=identity.requireUserId(auth);String title=request.title()==null?"":request.title().trim();if(title.isBlank()||title.length()>200||request.content()==null)return bad("Tiêu đề và nội dung ghi chú là bắt buộc.");return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(notes.save(new Note(uid,title,request.content()))));}
    @PatchMapping("/{id}") public ResponseEntity<ApiResponse<?>> update(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id,@RequestBody NoteRequest request){Long uid=identity.requireUserId(auth);Note note=notes.findByIdAndUserId(id,uid).orElse(null);if(note==null)return notFound();String title=request.title()==null?note.getTitle():request.title().trim();String content=request.content()==null?note.getContent():request.content();if(title.isBlank()||title.length()>200)return bad("Tiêu đề ghi chú cần có từ 1 đến 200 ký tự.");note.update(title,content);return ResponseEntity.ok(ApiResponse.ok(notes.save(note)));}
    @DeleteMapping("/{id}") public ResponseEntity<ApiResponse<?>> delete(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id){Long uid=identity.requireUserId(auth);Note note=notes.findByIdAndUserId(id,uid).orElse(null);if(note==null)return notFound();notes.delete(note);return ResponseEntity.ok(ApiResponse.ok(null));}
    private ResponseEntity<ApiResponse<?>> bad(String message){return ResponseEntity.badRequest().body(ApiResponse.error(message));}
    private ResponseEntity<ApiResponse<?>> notFound(){return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy ghi chú."));}
    public record NoteRequest(String title,String content){}
}
