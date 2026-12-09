package com.vstudy.productivity.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.productivity.entity.FocusSession;
import com.vstudy.productivity.entity.PomodoroSettings;
import com.vstudy.productivity.repository.FocusSessionRepository;
import com.vstudy.productivity.repository.PomodoroSettingsRepository;
import com.vstudy.productivity.repository.StudyStatRepository;
import com.vstudy.productivity.entity.StudyStat;
import com.vstudy.productivity.entity.StudyStatId;
import com.vstudy.productivity.service.UserIdentity;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/pomodoro")
public class PomodoroController {
    private final FocusSessionRepository sessions;private final PomodoroSettingsRepository settings;private final StudyStatRepository stats;private final UserIdentity identity;
    public PomodoroController(FocusSessionRepository sessions,PomodoroSettingsRepository settings,StudyStatRepository stats,UserIdentity identity){this.sessions=sessions;this.settings=settings;this.stats=stats;this.identity=identity;}

    @GetMapping("/settings") public ApiResponse<PomodoroSettingsView> getSettings(@RequestHeader(value="Authorization",required=false) String auth){Long uid=identity.requireUserId(auth);return ApiResponse.ok(settings.findById(uid).map(s->new PomodoroSettingsView(s.getFocusMinutes(),s.getBreakMinutes())).orElse(new PomodoroSettingsView(25,5)));}
    @PutMapping("/settings") public ResponseEntity<ApiResponse<?>> saveSettings(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody PomodoroSettingsRequest request){Long uid=identity.requireUserId(auth);if(request.focusMinutes()==null||request.breakMinutes()==null||request.focusMinutes()<1||request.focusMinutes()>120||request.breakMinutes()<1||request.breakMinutes()>60)return ResponseEntity.badRequest().body(ApiResponse.error("Thời gian tập trung cần từ 1–120 phút, nghỉ từ 1–60 phút."));return ResponseEntity.ok(ApiResponse.ok(settings.save(new PomodoroSettings(uid,request.focusMinutes(),request.breakMinutes()))));}

    @PostMapping("/sessions") public ResponseEntity<ApiResponse<?>> start(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody(required=false) StartSessionRequest request){Long uid=identity.requireUserId(auth);PomodoroSettings saved=settings.findById(uid).orElse(new PomodoroSettings(uid,25,5));Integer focus=request==null||request.focusMinutes()==null?saved.getFocusMinutes():request.focusMinutes();Integer rest=request==null||request.breakMinutes()==null?saved.getBreakMinutes():request.breakMinutes();if(focus<1||focus>120||rest<1||rest>60)return ResponseEntity.badRequest().body(ApiResponse.error("Thời lượng phiên không hợp lệ."));Long roomId=request==null?null:request.roomId();return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(sessions.save(new FocusSession(uid,roomId,focus,rest))));}
    @GetMapping("/sessions") public ApiResponse<List<FocusSession>> sessions(@RequestHeader(value="Authorization",required=false) String auth,@RequestParam(name="from",required=false) LocalDate from,@RequestParam(name="to",required=false) LocalDate to){Long uid=identity.requireUserId(auth);LocalDate end=to==null?LocalDate.now():to;LocalDate start=from==null?end.minusDays(6):from;if(start.isAfter(end))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Khoảng ngày không hợp lệ.");return ApiResponse.ok(sessions.findAllByUserIdAndCompletedTrueAndStartedAtGreaterThanEqualAndStartedAtLessThanOrderByStartedAt(uid,start.atStartOfDay(),end.plusDays(1).atStartOfDay()));}
    @PatchMapping("/sessions/{id}/complete") @Transactional public ResponseEntity<ApiResponse<?>> complete(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id){Long uid=identity.requireUserId(auth);FocusSession session=sessions.findByIdAndUserId(id,uid).orElse(null);if(session==null)return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy phiên học."));if(!session.isCompleted()){session.complete();sessions.save(session);StudyStatId statId=new StudyStatId(uid,session.getStartedAt().toLocalDate());StudyStat stat=stats.findById(statId).orElseGet(()->new StudyStat(uid,statIdDate(session)));stat.addSession(session.getFocusMinutes());stats.save(stat);}return ResponseEntity.ok(ApiResponse.ok(session));}
    private LocalDate statIdDate(FocusSession session){return session.getStartedAt().toLocalDate();}
    public record PomodoroSettingsView(Integer focusMinutes,Integer breakMinutes){}
    public record PomodoroSettingsRequest(Integer focusMinutes,Integer breakMinutes){}
    public record StartSessionRequest(Integer focusMinutes,Integer breakMinutes,Long roomId){}
}
