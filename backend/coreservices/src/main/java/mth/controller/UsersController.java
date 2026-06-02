package mth.controller;

import java.util.Map;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import mth.models.Users;
import mth.models.Roles;
import mth.services.UsersService;
@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/authservice")
public class UsersController {

	@Autowired
	UsersService US;

	@Autowired
	mth.services.JwtService jwtService;
	
	@CrossOrigin(origins = "*")
	
	@PostMapping("/signup")
	public Object signup(@RequestBody Users U)
	{
		return US.signup(U);
	}
	
	@PostMapping("/signin")
	public Object signin(@RequestBody Map<String, Object> data)
	{
		return US.signin(data);
	}
	
	@GetMapping("/uinfo")
	public Object uinfo(@RequestHeader("Token") String token)
	{
		return US.uinfo(token);
	}
	
	@GetMapping("/roles")
	public Object roles()
	{
		return US.getRoles();
	}
	
	@PostMapping("/addRole")
	public Object addRole(@RequestBody Roles role)
	{
		return US.addRole(role);
	}

	@PostMapping("/updateRole")
	public Object updateRole(@RequestBody Roles role)
	{
		return US.updateRole(role);
	}

	@PostMapping("/deleteRole")
	public Object deleteRole(@RequestBody Map<String, Object> data)
	{
		Long roleId = Long.valueOf(data.get("roleId").toString());
		return US.deleteRole(roleId);
	}

	@GetMapping("/menus")
	public Object menus()
	{
		return US.getMenus();
	}

	@GetMapping("/roleMenus")
	public Object roleMenus(@RequestParam Long roleId)
	{
		return US.getRoleMenus(roleId);
	}

	@PostMapping("/updateRoleMenus")
	public Object updateRoleMenus(@RequestBody Map<String, Object> data)
	{
		Long roleId = Long.valueOf(data.get("roleId").toString());
		List<Number> menuIdsNum = (List<Number>) data.get("menuIds");
		List<Long> menuIds = menuIdsNum.stream().map(Number::longValue).toList();
		return US.updateRoleMenus(roleId, menuIds);
	}
	
	@PostMapping("/addMenu")
	public Object addMenu(@RequestBody mth.models.Menus menu)
	{
		return US.addMenu(menu);
	}

	@GetMapping("/test")
	public String testMethod()
	{
		return "Welcome I'm fine";
	}

	@GetMapping("/listusers")
	public Object listusers()
	{
		return US.listUsers();
	}

	@PostMapping("/generateCustomToken")
	public Object generateCustomToken(@RequestBody Map<String, String> data)
	{
		java.util.Map<String, Object> response = new java.util.HashMap<>();
		try {
			String val1 = data.getOrDefault("val1", "");
			String val2 = data.getOrDefault("val2", "");
			String val3 = data.getOrDefault("val3", "");
			
			Object token = jwtService.generateCustomJWT(val1, val2, val3);
			response.put("code", 200);
			response.put("token", token);
		} catch (Exception e) {
			response.put("code", 500);
			response.put("message", e.getMessage());
		}
		return response;
	}
	
	@PostMapping("/decodeCustomToken")
	public Object decodeCustomToken(@RequestBody Map<String, String> data)
	{
		java.util.Map<String, Object> response = new java.util.HashMap<>();
		try {
			String token = data.getOrDefault("token", "");
			if (token == null || token.isEmpty()) {
				response.put("code", 400);
				response.put("message", "Token is empty or null");
				return response;
			}
			java.util.Map<String, Object> payload = jwtService.validateCustomJWT(token);
			response.put("code", 200);
			response.put("data", payload);
		} catch (Exception e) {
			response.put("code", 400);
			response.put("message", e.getMessage());
		}
		return response;
	}
}

