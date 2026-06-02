package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Tasks;
import mth.services.TasksService;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/tasks")
public class TasksController {

    @Autowired
    TasksService tasksService;

    @PostMapping("/add")
    public Object addTask(@RequestBody Tasks task) {
        Tasks savedTask = tasksService.addTask(task);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("code", 200);
        response.put("message", "Task added successfully");
        response.put("data", savedTask);
        return response;
    }

    @PostMapping("/my/add")
    public Object addMyTask(@RequestBody Tasks task, @RequestHeader("Token") String token) {
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        try {
            Tasks savedTask = tasksService.addMyTask(task, token);
            response.put("code", 200);
            response.put("message", "Task saved successfully");
            response.put("data", savedTask);
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    @GetMapping("/my")
    public Object listMyTasks(@RequestHeader("Token") String token) {
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        try {
            response.put("code", 200);
            response.put("data", tasksService.listMyTasks(token));
        } catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }
        return response;
    }

    @GetMapping("/list")
    public Object listTasks(@org.springframework.web.bind.annotation.RequestParam(required = false) Long role) {
        java.util.List<Tasks> tasks;
        if (role != null) {
            tasks = tasksService.listTasksByRole(role);
        } else {
            tasks = tasksService.listTasks();
        }
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("code", 200);
        response.put("data", tasks);
        return response;
    }

    @DeleteMapping("/delete/{id}")
    public Object deleteTask(@PathVariable Long id) {
        tasksService.deleteTask(id);
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("message", "Task deleted successfully");
        response.put("code", 200);
        return response;
    }

    @GetMapping("/unassigned")
    public Object listUnassignedTasks() {
        java.util.List<Tasks> tasks = tasksService.listUnassignedTasks();
        java.util.Map<String, Object> response = new java.util.HashMap<>();
        response.put("code", 200);
        response.put("data", tasks);
        return response;
    }
}
