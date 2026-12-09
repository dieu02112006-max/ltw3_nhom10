package com.vstudy.productivity.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.productivity.entity.StudyStat;
import com.vstudy.productivity.repository.StudyStatRepository;
import com.vstudy.productivity.service.UserIdentity;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/stats")
public class StatsController {
    private final StudyStatRepository stats;private final UserIdentity identity;
    public StatsController(StudyStatRepository stats,UserIdentity identity){this.stats=stats;this.identity=identity;}
    @GetMapping public ApiResponse<StatsSummary> summary(@RequestHeader(value="Authorization",required=false) String auth,@RequestParam(name="from",required=false) LocalDate from,@RequestParam(name="to",required=false) LocalDate to){Long uid=identity.requireUserId(auth);LocalDate end=to==null?LocalDate.now():to;LocalDate start=from==null?end.minusDays(6):from;if(start.isAfter(end))throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST,"Khoảng ngày không hợp lệ.");List<StudyStat> days=stats.findAllByUserIdAndStatDateBetweenOrderByStatDate(uid,start,end);int minutes=days.stream().mapToInt(StudyStat::getTotalFocusMinutes).sum();int count=days.stream().mapToInt(StudyStat::getCompletedSessions).sum();return ApiResponse.ok(new StatsSummary(minutes,count,days.stream().map(d->new DayStat(d.getStatDate(),d.getTotalFocusMinutes(),d.getCompletedSessions())).toList()));}
    public record StatsSummary(int totalFocusMinutes,int completedSessions,List<DayStat> days){}
    public record DayStat(LocalDate date,int totalFocusMinutes,int completedSessions){}
}
