package mth.models;

import jakarta.persistence.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "roles")
public class Roles {

    @Id
    @Column(name = "role")
    private Long role;

    @Column(name = "rolename", nullable = false)
    private String rolename;

    // Relationship with Rolesmapping
    @JsonIgnore
    @OneToMany(mappedBy = "role", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Rolesmapping> rolesMappings;

    // Getters and Setters
    public Long getRole() {
        return role;
    }

    public void setRole(Long role) {
        this.role = role;
    }

    public String getRolename() {
        return rolename;
    }

    public void setRolename(String rolename) {
        this.rolename = rolename;
    }

    public List<Rolesmapping> getRolesMappings() {
        return rolesMappings;
    }

    public void setRolesMappings(List<Rolesmapping> rolesMappings) {
        this.rolesMappings = rolesMappings;
    }
}