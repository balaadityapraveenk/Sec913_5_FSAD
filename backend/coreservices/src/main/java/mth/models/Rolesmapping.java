package mth.models;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import java.io.Serializable;
import java.util.Objects;

class RolesmappingId implements Serializable {
    private Long role;
    private Long menu;
    
    public RolesmappingId() {}
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        RolesmappingId that = (RolesmappingId) o;
        return Objects.equals(role, that.role) && Objects.equals(menu, that.menu);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(role, menu);
    }
}

@Entity
@Table(name = "rolesmapping")
@IdClass(RolesmappingId.class)
public class Rolesmapping {

	@Id
	@ManyToOne
	@JoinColumn(name = "role")
	private Roles role;
	
	@Id
	@ManyToOne
	@JoinColumn(name = "mid")
	private Menus menu;

	public Roles getRole() {
		return role;
	}

	public void setRole(Roles role) {
		this.role = role;
	}

	public Menus getMenu() {
		return menu;
	}

	public void setMenu(Menus menu) {
		this.menu = menu;
	}
}
