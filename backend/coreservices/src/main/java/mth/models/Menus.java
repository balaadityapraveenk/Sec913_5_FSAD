package mth.models;

import jakarta.persistence.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "menus")
public class Menus {

    @Id
    @Column(name = "mid")
    private Long mid;

    @Column(name = "menu", nullable = false)
    private String menu;

    @Column(name = "icon")
    private String icon;

    // Relationship with Rolesmapping
    @JsonIgnore
    @OneToMany(mappedBy = "menu", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Rolesmapping> rolesMappings;

    // Getters and Setters
    public Long getMid() {
        return mid;
    }

    public void setMid(Long mid) {
        this.mid = mid;
    }

    public String getMenu() {
        return menu;
    }

    public void setMenu(String menu) {
        this.menu = menu;
    }

    public String getIcon() {
        return icon;
    }

    public void setIcon(String icon) {
        this.icon = icon;
    }

    public List<Rolesmapping> getRolesMappings() {
        return rolesMappings;
    }

    public void setRolesMappings(List<Rolesmapping> rolesMappings) {
        this.rolesMappings = rolesMappings;
    }
}