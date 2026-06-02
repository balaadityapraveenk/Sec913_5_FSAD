package mth.services;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Tasks;
import mth.repository.TasksRepository;

@Service
public class TasksService {

    @Autowired
    TasksRepository tasksRepository;

    @Autowired
    JwtService jwtService;

    public Tasks addTask(Tasks task) {
        return tasksRepository.save(task);
    }

    public Tasks addMyTask(Tasks task, String token) throws Exception {
        task.setOwnerEmail(getEmailFromToken(token));
        return tasksRepository.save(task);
    }

    public List<Tasks> listMyTasks(String token) throws Exception {
        return tasksRepository.findByOwnerEmail(getEmailFromToken(token));
    }

    public List<Tasks> listTasks() {
        return tasksRepository.findAll();
    }

    public List<Tasks> listTasksByRole(Long role) {
        return tasksRepository.findByAssignedRole(role);
    }

    public void deleteTask(Long id) {
        tasksRepository.deleteById(id);
    }

    public List<Tasks> listUnassignedTasks() {
        return tasksRepository.findByAssignedRoleIsNull();
    }

    private String getEmailFromToken(String token) throws Exception {
        Map<String, Object> payload = jwtService.validateJWT(token);
        return payload.get("username").toString();
    }
}
