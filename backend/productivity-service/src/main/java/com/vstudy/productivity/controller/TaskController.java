package com.vstudy.productivity.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.productivity.entity.Task;
import com.vstudy.productivity.repository.TaskRepository;
import com.vstudy.productivity.service.UserIdentity;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private final TaskRepository tasks; private final UserIdentity identity;
    public TaskController(TaskRepository tasks,UserIdentity identity){this.tasks=tasks;this.identity=identity;}
    @GetMapping public ApiResponse<List<Task>> list(@RequestHeader(value="Authorization",required=false) String auth){return ApiResponse.ok(tasks.findAllByUserIdOrderByCreatedAtDesc(identity.requireUserId(auth)));}
    @PostMapping public ResponseEntity<ApiResponse<?>> create(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody TaskRequest request){
        Long userId=identity.requireUserId(auth); if(request.title()==null||request.title().isBlank()||request.title().trim().length()>200)return bad("Tiêu đề cần có từ 1 đến 200 ký tự.");
        Task task=tasks.save(new Task(userId,request.title().trim(),request.description(),request.dueDate()));return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(task));
    }
    @PatchMapping("/{id}") public ResponseEntity<ApiResponse<?>> update(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id,@RequestBody TaskRequest request){
        Long userId=identity.requireUserId(auth); Task task=tasks.findByIdAndUserId(id,userId).orElse(null);if(task==null)return notFound();
        String title=request.title()==null?task.getTitle():request.title().trim();if(title.isBlank()||title.length()>200)return bad("Tiêu đề cần có từ 1 đến 200 ký tự.");
        LocalDateTime dueDate=Boolean.TRUE.equals(request.clearDueDate())?null:request.dueDate()==null?task.getDueDate():request.dueDate();
        task.update(title,request.description()==null?task.getDescription():request.description(),dueDate,request.status()==null?task.getStatus():request.status());return ResponseEntity.ok(ApiResponse.ok(tasks.save(task)));
    }
    @DeleteMapping("/{id}") public ResponseEntity<ApiResponse<?>> delete(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id){Long userId=identity.requireUserId(auth);Task task=tasks.findByIdAndUserId(id,userId).orElse(null);if(task==null)return notFound();tasks.delete(task);return ResponseEntity.ok(ApiResponse.ok(null));}
    private ResponseEntity<ApiResponse<?>> bad(String message){return ResponseEntity.badRequest().body(ApiResponse.error(message));}
    private ResponseEntity<ApiResponse<?>> notFound(){return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy công việc."));}
    public record TaskRequest(String title,String description,LocalDateTime dueDate,Task.Status status,Boolean clearDueDate){}
}
