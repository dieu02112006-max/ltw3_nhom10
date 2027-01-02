package com.vstudy.productivity.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.vstudy.productivity.entity.Task;
import com.vstudy.productivity.repository.TaskRepository;
import com.vstudy.productivity.service.UserIdentity;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class TaskControllerTest {
    private TaskRepository tasks;
    private UserIdentity identity;
    private TaskController controller;

    @BeforeEach
    void setUp() {
        tasks = org.mockito.Mockito.mock(TaskRepository.class);
        identity = org.mockito.Mockito.mock(UserIdentity.class);
        controller = new TaskController(tasks, identity);
        when(identity.requireUserId("Bearer test")).thenReturn(7L);
        when(tasks.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void updateCanClearExistingDueDate() {
        Task task = new Task(7L, "Review", "Read notes", LocalDateTime.of(2027, 1, 3, 9, 0));
        when(tasks.findByIdAndUserId(12L, 7L)).thenReturn(Optional.of(task));

        var response = controller.update("Bearer test", 12L,
                new TaskController.TaskRequest("Review", "Read notes", null, Task.Status.TODO, true));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNull(task.getDueDate());
    }

    @Test
    void updateWithoutDueDateChangePreservesExistingDeadline() {
        LocalDateTime dueDate = LocalDateTime.of(2027, 1, 3, 9, 0);
        Task task = new Task(7L, "Review", "Read notes", dueDate);
        when(tasks.findByIdAndUserId(12L, 7L)).thenReturn(Optional.of(task));

        controller.update("Bearer test", 12L,
                new TaskController.TaskRequest("Review", "Read notes", null, Task.Status.TODO, null));

        assertEquals(dueDate, task.getDueDate());
    }
}
